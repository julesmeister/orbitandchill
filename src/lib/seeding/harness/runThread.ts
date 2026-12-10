/* eslint-disable @typescript-eslint/no-unused-vars */
import { critique } from "./critic";
import { humanize } from "./humanize";
import type { LlmClient, TraceSink } from "./llm";
import { lengthTarget, type PersonaCard } from "./personas";
import { planThread } from "./planner";
import { createRng, scheduleReply, voteCounts } from "./schedule";
import { writeReply } from "./writer";
import {
  HARNESS_PROMPT_VERSION,
  type HarnessEvent,
  type HarnessReply,
  type HarnessSummary,
  type LlmCallTrace,
  type Mood,
  type PlannedReply,
  type ThreadContext,
  type ThreadReply,
} from "./types";

/** Push/pull queue that turns callback-driven work into an async iterator. */
class EventQueue<T> implements AsyncIterable<T> {
  private items: T[] = [];
  private waiters: Array<(r: IteratorResult<T>) => void> = [];
  private closed = false;
  push(item: T) {
    if (this.closed) return;
    const waiter = this.waiters.shift();
    if (waiter) waiter({ value: item, done: false });
    else this.items.push(item);
  }
  close() {
    this.closed = true;
    for (const waiter of this.waiters.splice(0)) waiter({ value: undefined as never, done: true });
  }
  [Symbol.asyncIterator](): AsyncIterator<T> {
    return {
      next: () => {
        if (this.items.length) return Promise.resolve({ value: this.items.shift()!, done: false });
        if (this.closed) return Promise.resolve({ value: undefined as never, done: true });
        return new Promise((resolve) => this.waiters.push(resolve));
      },
    };
  }
}

const FATAL_ISSUES = new Set(["mentions being an AI", "breaks character", "mentions its own username"]);

export interface RunThreadOptions {
  context: ThreadContext;
  personas: PersonaCard[];
  count: number;
  createClient: (onTrace: TraceSink) => LlmClient;
  maxDepth?: number;
  moodBias?: Mood;
  /** Overrides every planned reply's mood (legacy "selected mood" button). */
  forceMood?: Mood;
  targetRef?: string | null;
  /** Skip planning (used to regenerate a single known reply). */
  plan?: PlannedReply[];
  concurrency?: number;
  maxRegenerations?: number;
  temperature?: number;
  seed?: string;
  signal?: AbortSignal;
}

export async function* runThread(options: RunThreadOptions): AsyncGenerator<HarnessEvent> {
  const queue = new EventQueue<HarnessEvent>();
  const started = Date.now();
  const traces: LlmCallTrace[] = [];
  // Run-owned abort: a fatal error or the consumer walking away stops every in-flight call.
  const runAbort = new AbortController();
  const signal = options.signal ? AbortSignal.any([options.signal, runAbort.signal]) : runAbort.signal;
  const onTrace: TraceSink = (trace) => {
    traces.push(trace);
    queue.push({ type: "trace", trace });
  };

  const run = async () => {
    const {
      context,
      personas,
      count,
      maxDepth = 3,
      concurrency = 3,
      maxRegenerations = 2,
    } = options;
    if (!personas.length) throw new Error("No personas available. Initialize seed users first.");

    const client = options.createClient(onTrace);
    const rng = createRng(options.seed ?? `${context.title}:${Date.now()}`);
    const byId = new Map(personas.map((p) => [p.userId, p]));

    // A wider roster than needed gives the planner real casting choices.
    const roster = [...personas]
      .map((p) => ({ p, w: rng.next() * (0.4 + p.replyProbability) }))
      .sort((a, b) => b.w - a.w)
      .slice(0, Math.min(personas.length, count + 6))
      .map(({ p }) => p);

    const planned =
      options.plan ??
      (await planThread({ context, roster, count, maxDepth, moodBias: options.forceMood ?? options.moodBias, targetRef: options.targetRef, client, rng, signal })).plan;
    const plan = options.forceMood ? planned.map((p) => ({ ...p, mood: options.forceMood! })) : planned;
    queue.push({ type: "plan", plan });

    const existing = new Map(context.replies.map((r) => [r.ref, r]));
    const written = new Map<string, HarnessReply>();
    const failed = new Set<string>();
    const pending = [...plan];
    let regenerated = 0;
    let order = context.replies.length;

    const resolveParent = (ref: string | null): ThreadReply | null => {
      let cursor = ref;
      while (cursor) {
        const found = existing.get(cursor) ?? written.get(cursor);
        if (found) return found;
        // Parent failed to generate: attach to the closest surviving ancestor.
        const planned = plan.find((p) => p.ref === cursor);
        cursor = planned ? planned.parentRef : null;
      }
      return null;
    };

    const processItem = async (item: PlannedReply) => {
      const card: PersonaCard | undefined = byId.get(item.personaId);
      if (!card) {
        failed.add(item.ref);
        queue.push({ type: "reply_failed", ref: item.ref, error: `Unknown persona ${item.personaId}` });
        return;
      }
      const parent = resolveParent(item.parentRef);
      const words = lengthTarget(card, item.length);
      let rejected: { content: string; issues: string[] } | undefined;

      for (let attempt = 1; attempt <= 1 + maxRegenerations; attempt++) {
        if (signal?.aborted) throw new Error("Aborted");
        const { content: raw, model } = await writeReply({
          context,
          written: [...written.values()],
          item,
          card,
          parent,
          rejected,
          client,
          rng,
          temperature: options.temperature,
          signal,
        });
        const content = humanize(raw, card, rng);
        const others = [...context.replies, ...written.values()].map((r) => r.content);
        const issues = critique({ content, card, words, others, postBody: context.body });
        const fatal = issues.some((i) => FATAL_ISSUES.has(i));
        const lastAttempt = attempt === 1 + maxRegenerations;

        if (issues.length && !lastAttempt) {
          rejected = { content, issues };
          regenerated++;
          queue.push({ type: "retry", ref: item.ref, issues, attempt });
          continue;
        }
        if (fatal) {
          failed.add(item.ref);
          queue.push({ type: "reply_failed", ref: item.ref, error: `Rejected: ${issues.join(", ")}` });
          return;
        }

        const timing = scheduleReply(rng, context.createdAt, parent?.createdAt ?? null, order++);
        const votes = voteCounts(rng, card.voice.knowledge, item.stance);
        const reply: HarnessReply = {
          ref: item.ref,
          authorId: card.userId,
          authorName: card.username,
          content,
          parentRef: parent?.ref ?? null,
          createdAt: timing.createdAt,
          plan: item,
          avatar: card.avatar,
          writingStyle: card.writingStyle,
          expertise: card.expertise,
          model,
          attempts: attempt,
          qualityIssues: issues,
          scheduledDelayMinutes: timing.delayMinutes,
          ...votes,
        };
        written.set(item.ref, reply);
        queue.push({ type: "reply", reply });
        return;
      }
    };

    // Dependency-aware pool: a nested reply starts once its parent exists.
    await new Promise<void>((resolve, reject) => {
      let active = 0;
      let settled = false;
      let fatalError: Error | null = null;
      const isReady = (p: PlannedReply) =>
        !p.parentRef || existing.has(p.parentRef) || written.has(p.parentRef) || failed.has(p.parentRef) || !plan.some((q) => q.ref === p.parentRef);
      const pump = () => {
        if (settled || fatalError) return;
        while (active < concurrency) {
          const index = pending.findIndex(isReady);
          if (index === -1) break;
          const [item] = pending.splice(index, 1);
          active++;
          processItem(item)
            .catch((error) => {
              if (fatalError || signal.aborted || /All models failed|401|Aborted|Time budget/.test((error as Error).message)) {
                if (!fatalError) {
                  fatalError = error as Error;
                  runAbort.abort();
                }
                return;
              }
              failed.add(item.ref);
              queue.push({ type: "reply_failed", ref: item.ref, error: (error as Error).message });
            })
            .finally(() => {
              active--;
              // Settle only after every worker has stopped, so nothing runs (or bills) after the result.
              if (fatalError) {
                if (active === 0 && !settled) {
                  settled = true;
                  reject(fatalError);
                }
                return;
              }
              pump();
            });
        }
        if (active === 0 && !settled) {
          settled = true;
          resolve();
        }
      };
      pump();
    });

    const summary: HarnessSummary = {
      requested: plan.length,
      generated: written.size,
      failed: failed.size,
      regenerated,
      llmCalls: traces.length,
      promptTokens: traces.reduce((s, t) => s + (t.promptTokens ?? 0), 0),
      completionTokens: traces.reduce((s, t) => s + (t.completionTokens ?? 0), 0),
      costUsd: Number(traces.reduce((s, t) => s + (t.costUsd ?? 0), 0).toFixed(6)),
      durationMs: Date.now() - started,
      models: [...new Set(traces.filter((t) => t.ok).map((t) => t.model))],
      promptVersion: HARNESS_PROMPT_VERSION,
    };
    queue.push({ type: "done", summary });
  };

  run()
    .catch((error) => queue.push({ type: "error", error: (error as Error).message }))
    .finally(() => queue.close());

  try {
    for await (const event of queue) yield event;
  } finally {
    runAbort.abort();
  }
}

/** Runs a thread to completion and returns the collected result (non-streaming callers). */
export async function collectThread(options: RunThreadOptions) {
  const replies: HarnessReply[] = [];
  let plan: PlannedReply[] = [];
  let summary: HarnessSummary | null = null;
  const failures: Array<{ ref: string; error: string }> = [];
  let error: string | null = null;
  for await (const event of runThread(options)) {
    if (event.type === "plan") plan = event.plan;
    else if (event.type === "reply") replies.push(event.reply);
    else if (event.type === "reply_failed") failures.push({ ref: event.ref, error: event.error });
    else if (event.type === "done") summary = event.summary;
    else if (event.type === "error") error = event.error;
  }
  return { plan, replies, failures, summary, error };
}
