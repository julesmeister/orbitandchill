/* eslint-disable @typescript-eslint/no-unused-vars */
import { getAllSeedUserConfigs } from "@/db/services/seedUserService";
import { MockLlmClient, OpenRouterClient, resolveModelChain, type LlmClient, type TraceSink } from "./llm";
import { buildPersonaCard, type PersonaCard } from "./personas";
import type { HarnessAIConfig } from "./types";

async function storedApiKey(): Promise<string | null> {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) return null;
  try {
    const { createClient } = await import("@libsql/client/http");
    const client = createClient({ url, authToken });
    const result = await client.execute({
      sql: "SELECT api_key FROM ai_configurations WHERE is_default = 1 ORDER BY created_at DESC LIMIT 1",
      args: [],
    });
    return (result.rows?.[0]?.api_key as string | undefined) || null;
  } catch {
    return null;
  }
}

export interface ClientFactory {
  createClient: (onTrace: TraceSink) => LlmClient;
  mode: "openrouter" | "mock";
  chain: string[];
}

/**
 * Key precedence: request → OPENROUTER_API_KEY → stored default config.
 * Server-side keys are only used when `allowServerKey` is set, i.e. behind admin auth.
 * Provider "mock" uses the deterministic offline client.
 */
export async function resolveClientFactory(config: HarnessAIConfig = {}, options: { allowServerKey?: boolean; deadline?: number } = {}): Promise<ClientFactory> {
  if (config.provider === "mock") {
    return { createClient: (onTrace) => new MockLlmClient(onTrace), mode: "mock", chain: ["mock"] };
  }
  const apiKey = config.apiKey?.trim() || (options.allowServerKey ? process.env.OPENROUTER_API_KEY || (await storedApiKey()) : null);
  if (!apiKey) {
    throw new Error("No OpenRouter API key. Add one in AI configuration or set OPENROUTER_API_KEY.");
  }
  const { chain, catalog } = await resolveModelChain(config.model);
  if (!chain.length) throw new Error("No usable models found on OpenRouter.");
  return {
    mode: "openrouter",
    chain,
    createClient: (onTrace) => new OpenRouterClient({ apiKey, chain, catalog, temperature: config.temperature, onTrace, deadline: options.deadline }),
  };
}

export async function loadPersonaCards(activePersonas: string[] = []): Promise<PersonaCard[]> {
  const configs = (await getAllSeedUserConfigs()) as Array<Record<string, any>>;
  const usable = configs.filter((c) => c.userId && c.username);
  const filtered = activePersonas.length ? usable.filter((c) => activePersonas.includes(c.userId)) : usable;
  if (activePersonas.length && !filtered.length) {
    throw new Error("None of the selected personas are available. Initialize seed users or change the selection.");
  }
  return filtered.map((c) => buildPersonaCard(c as never));
}
