/* eslint-disable @typescript-eslint/no-unused-vars */
import type { z } from "zod";
import type { LlmCallTrace } from "./types";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface JsonCallOptions<T> {
  stage: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  /** Offline stand-in used by the mock client (evals, no API key). */
  mock: () => T;
}

export interface LlmClient {
  readonly label: string;
  json<T>(schema: z.ZodType<T>, messages: ChatMessage[], opts: JsonCallOptions<T>): Promise<{ data: T; model: string }>;
}

export type TraceSink = (trace: LlmCallTrace) => void;

/* ------------------------------------------------------------------ */
/* Model catalog + fallback chain                                      */
/* ------------------------------------------------------------------ */

interface CatalogEntry {
  id: string;
  free: boolean;
  responseFormat: boolean;
  contextLength: number;
  created: number;
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1";
const CATALOG_TTL_MS = 60 * 60 * 1000;
let catalogCache: { at: number; entries: Map<string, CatalogEntry> } | null = null;

const DEFAULT_PAID_FALLBACKS = ["deepseek/deepseek-v4.1-flash-1017", "mistralai/mistral-small-24b-instruct-2501"];
// Used only when the live catalog cannot be fetched.
const STATIC_FREE_FALLBACKS = ["google/gemma-4-31b-it:free", "nvidia/nemotron-3-ultra-550b-a55b:free", "meta/muse-ember-1.1:free"];

function envList(name: string): string[] | null {
  const raw = process.env[name];
  if (!raw) return null;
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  return list.length ? list : null;
}

export async function getModelCatalog(): Promise<Map<string, CatalogEntry> | null> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) return catalogCache.entries;
  try {
    const res = await fetch(`${OPENROUTER_URL}/models`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return catalogCache?.entries ?? null;
    const json = (await res.json()) as { data?: Array<Record<string, any>> };
    const entries = new Map<string, CatalogEntry>();
    for (const m of json.data ?? []) {
      const params: string[] = m.supported_parameters ?? [];
      entries.set(m.id, {
        id: m.id,
        free: String(m.id).endsWith(":free") || (Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0),
        responseFormat: params.includes("response_format") || params.includes("structured_outputs"),
        contextLength: Number(m.context_length) || 0,
        created: Number(m.created) || 0,
      });
    }
    catalogCache = { at: Date.now(), entries };
    return entries;
  } catch {
    return catalogCache?.entries ?? null;
  }
}

/** Parameter count parsed from ids like "foo-3-1.7b" or "bar-26b-a4b"; null when unknown. */
function paramBillions(id: string): number | null {
  const match = id.toLowerCase().match(/(\d+(?:\.\d+)?)b(?![a-z0-9])/);
  return match ? Number(match[1]) : null;
}

const UNSUITABLE_FREE = /(toolcall|reasoning|omni|guard|embed|vision|[-_]vl\b|-vl-|coder)/i;

export function pickFreeModels(catalog: Map<string, CatalogEntry>, limit = 3): string[] {
  return [...catalog.values()]
    .filter((m) => m.free && m.responseFormat && !m.id.startsWith("~") && !UNSUITABLE_FREE.test(m.id))
    .filter((m) => {
      const size = paramBillions(m.id);
      return size === null || size >= 12;
    })
    .sort((a, b) => b.created - a.created || b.contextLength - a.contextLength)
    .slice(0, limit)
    .map((m) => m.id);
}

/**
 * Free models first (the configured one leads when set), then cheap paid
 * models so a rate-limited free tier never stalls a run.
 */
export async function resolveModelChain(configuredModel?: string): Promise<{ chain: string[]; catalog: Map<string, CatalogEntry> | null }> {
  const catalog = await getModelCatalog();
  const exists = (id: string) => !catalog || catalog.has(id);

  const free = envList("SEEDING_FREE_MODELS") ?? (catalog ? pickFreeModels(catalog) : STATIC_FREE_FALLBACKS);
  const paid = (envList("SEEDING_PAID_FALLBACK_MODELS") ?? DEFAULT_PAID_FALLBACKS).filter(exists);

  const chain: string[] = [];
  const push = (id?: string) => {
    if (id && exists(id) && !chain.includes(id)) chain.push(id);
  };
  push(configuredModel);
  free.forEach(push);
  paid.forEach(push);
  return { chain: chain.slice(0, 6), catalog };
}

/* ------------------------------------------------------------------ */
/* JSON extraction                                                     */
/* ------------------------------------------------------------------ */

export function extractJson(text: string): unknown {
  let source = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const start = source.search(/[[{]/);
  if (start === -1) throw new Error("No JSON object in model output");
  source = source.slice(start);

  // Balanced scan so trailing commentary after the JSON is ignored.
  let depth = 0;
  let inString = false;
  let escaped = false;
  let end = -1;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  const candidate = end === -1 ? source : source.slice(0, end);
  try {
    return JSON.parse(candidate);
  } catch {
    return JSON.parse(candidate.replace(/,\s*([}\]])/g, "$1"));
  }
}

function describeZodError(error: z.ZodError): string {
  return error.issues
    .slice(0, 6)
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
}

/* ------------------------------------------------------------------ */
/* OpenRouter client                                                   */
/* ------------------------------------------------------------------ */

class CallError extends Error {
  constructor(
    message: string,
    readonly kind: "retry" | "skip_model" | "fatal",
    readonly retryAfterMs?: number,
    readonly status?: number,
  ) {
    super(message);
  }
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new Error("Aborted"));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("Aborted"));
    }, { once: true });
  });

interface OpenRouterClientOptions {
  apiKey: string;
  chain: string[];
  catalog: Map<string, CatalogEntry> | null;
  temperature?: number;
  onTrace?: TraceSink;
  /** Epoch ms after which no new call starts; attempt timeouts are capped to it. */
  deadline?: number;
}

export class OpenRouterClient implements LlmClient {
  readonly label = "openrouter";
  private readonly noResponseFormat = new Set<string>();
  /** Models that hard-failed (401/402/404) are skipped for the rest of the run. */
  private readonly dead = new Set<string>();

  constructor(private readonly options: OpenRouterClientOptions) {}

  get chain() {
    return this.options.chain;
  }

  private supportsResponseFormat(model: string) {
    if (this.noResponseFormat.has(model)) return false;
    const entry = this.options.catalog?.get(model);
    return entry ? entry.responseFormat : true;
  }

  private async callOnce(model: string, messages: ChatMessage[], opts: JsonCallOptions<unknown>) {
    const useResponseFormat = this.supportsResponseFormat(model);
    const timeout = AbortSignal.timeout(opts.timeoutMs ?? 45_000);
    const signal = opts.signal ? AbortSignal.any([timeout, opts.signal]) : timeout;

    let res: Response;
    try {
      res = await fetch(`${OPENROUTER_URL}/chat/completions`, {
        method: "POST",
        signal,
        headers: {
          Authorization: `Bearer ${this.options.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
          "X-Title": "Orbit and Chill Seeding Harness",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: opts.temperature ?? this.options.temperature ?? 0.8,
          max_tokens: opts.maxTokens ?? 800,
          reasoning: { effort: "low", exclude: true },
          usage: { include: true },
          ...(useResponseFormat ? { response_format: { type: "json_object" } } : {}),
        }),
      });
    } catch (error) {
      if (opts.signal?.aborted) throw new CallError("Aborted", "fatal");
      throw new CallError(`Network/timeout: ${(error as Error).message}`, "retry");
    }

    const text = await res.text();
    if (!res.ok) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const retryAfterMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : undefined;
      if (res.status === 400 && useResponseFormat && /response_format|json/i.test(text)) {
        this.noResponseFormat.add(model);
        throw new CallError("response_format unsupported", "retry", 0);
      }
      if (res.status === 401) throw new CallError("OpenRouter rejected the API key (401)", "fatal", undefined, 401);
      if (res.status === 429 || res.status === 408 || res.status >= 500) {
        throw new CallError(`HTTP ${res.status}: ${text.slice(0, 200)}`, "retry", retryAfterMs, res.status);
      }
      throw new CallError(`HTTP ${res.status}: ${text.slice(0, 200)}`, "skip_model", undefined, res.status);
    }

    let payload: any;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new CallError("Malformed provider response", "retry");
    }
    if (payload.error) {
      const code = Number(payload.error.code);
      throw new CallError(`Provider error ${code || ""}: ${payload.error.message ?? "unknown"}`, code === 429 || code >= 500 ? "retry" : "skip_model", undefined, code || undefined);
    }
    const choice = payload.choices?.[0];
    const content: string | undefined = choice?.message?.content;
    if (!content || !content.trim()) {
      throw new CallError(`Empty content (finish_reason=${choice?.finish_reason ?? "?"})`, "retry", 0);
    }
    return {
      content,
      usage: {
        promptTokens: payload.usage?.prompt_tokens as number | undefined,
        completionTokens: payload.usage?.completion_tokens as number | undefined,
        costUsd: payload.usage?.cost as number | undefined,
      },
    };
  }

  private remainingMs() {
    return this.options.deadline ? this.options.deadline - Date.now() : Number.POSITIVE_INFINITY;
  }

  private isFree(model: string) {
    return model.endsWith(":free") || !!this.options.catalog?.get(model)?.free;
  }

  async json<T>(schema: z.ZodType<T>, messages: ChatMessage[], opts: JsonCallOptions<T>): Promise<{ data: T; model: string }> {
    const errors: string[] = [];

    for (const model of this.options.chain) {
      if (this.dead.has(model)) continue;
      const free = this.isFree(model);
      // Transport retries and the single repair turn are budgeted separately.
      const maxTransportAttempts = free ? 2 : 3;
      let transportFailures = 0;
      let repairUsed = false;
      let convo = messages;
      let attempt = 0;

      while (transportFailures < maxTransportAttempts) {
        attempt++;
        const remaining = this.remainingMs();
        if (remaining < 4000) throw new Error(`Time budget exhausted during ${opts.stage}`);
        const callOpts = { ...opts, timeoutMs: Math.min(opts.timeoutMs ?? 45_000, remaining - 1000) } as JsonCallOptions<unknown>;
        const started = Date.now();

        let content: string;
        try {
          const response = await this.callOnce(model, convo, callOpts);
          content = response.content;
          let problem: string | null = null;
          let parsed: unknown;
          try {
            parsed = extractJson(content);
          } catch (error) {
            problem = `not valid JSON (${(error as Error).message})`;
          }
          const result = problem ? null : schema.safeParse(parsed);
          if (result && !result.success) problem = `does not match the required shape: ${describeZodError(result.error)}`;
          // Usage is recorded for every billed response, valid or not.
          this.options.onTrace?.({ stage: opts.stage, model, ok: !problem, attempt, latencyMs: Date.now() - started, ...response.usage, error: problem ?? undefined });
          if (result?.success) return { data: result.data, model };

          errors.push(`${model}: ${problem}`);
          if (repairUsed) break;
          repairUsed = true;
          convo = [
            ...messages,
            { role: "assistant", content },
            { role: "user", content: `That output ${problem}. Return only the corrected JSON object.` },
          ];
        } catch (error) {
          const callError = error instanceof CallError ? error : new CallError((error as Error).message, "retry");
          this.options.onTrace?.({ stage: opts.stage, model, ok: false, attempt, latencyMs: Date.now() - started, error: callError.message });
          errors.push(`${model}: ${callError.message}`);
          if (callError.kind === "fatal") throw new Error(callError.message);
          if (callError.kind === "skip_model") {
            this.dead.add(model);
            break;
          }
          transportFailures++;
          // Free tiers rate-limit hard: move to the next model rather than waiting.
          if (free && callError.status === 429) break;
          if (transportFailures < maxTransportAttempts) {
            const backoff = Math.min(callError.retryAfterMs ?? 600 * 2 ** (transportFailures - 1), 8000);
            if (backoff + 4000 > this.remainingMs()) break;
            await sleep(backoff + Math.random() * 250, opts.signal);
          }
        }
      }
    }

    throw new Error(`All models failed for ${opts.stage}. ${errors.slice(-4).join(" | ")}`);
  }
}

/** Deterministic offline client: lets the harness, UI and evals run without a key. */
export class MockLlmClient implements LlmClient {
  readonly label = "mock";
  constructor(private readonly onTrace?: TraceSink) {}

  async json<T>(schema: z.ZodType<T>, _messages: ChatMessage[], opts: JsonCallOptions<T>) {
    const started = Date.now();
    const data = schema.parse(opts.mock());
    this.onTrace?.({ stage: opts.stage, model: "mock", ok: true, attempt: 1, latencyMs: Date.now() - started });
    return { data, model: "mock" };
  }
}
