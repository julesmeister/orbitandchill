/* eslint-disable @typescript-eslint/no-unused-vars */

/** Bumped whenever prompts change, so traces and evals can be compared across versions. */
export const HARNESS_PROMPT_VERSION = "seeding-harness/2026-12-10.1";

export type Mood = "supportive" | "questioning" | "excited" | "wise" | "concerned" | "empathetic";
export const MOODS: Mood[] = ["supportive", "questioning", "excited", "wise", "concerned", "empathetic"];

export type Stance = "agree" | "build_on" | "disagree" | "question" | "personal_story" | "correct" | "joke";
export const STANCES: Stance[] = ["agree", "build_on", "disagree", "question", "personal_story", "correct", "joke"];

export interface ThreadReply {
  /** Stable id inside the thread; existing replies keep their own id. */
  ref: string;
  authorId: string;
  authorName: string;
  content: string;
  parentRef: string | null;
  createdAt?: string;
}

export interface ThreadContext {
  title: string;
  body: string;
  category?: string;
  tags?: string[];
  authorName?: string;
  createdAt: string;
  replies: ThreadReply[];
}

export interface PlannedReply {
  ref: string;
  personaId: string;
  parentRef: string | null;
  stance: Stance;
  mood: Mood;
  point: string;
  length: "short" | "medium" | "long";
}

export interface HarnessReply extends ThreadReply {
  plan: PlannedReply;
  avatar: string;
  writingStyle: string;
  expertise: string[];
  model: string;
  attempts: number;
  qualityIssues: string[];
  upvotes: number;
  downvotes: number;
  scheduledDelayMinutes: number;
}

export interface LlmCallTrace {
  stage: string;
  model: string;
  ok: boolean;
  attempt: number;
  latencyMs: number;
  promptTokens?: number;
  completionTokens?: number;
  costUsd?: number;
  error?: string;
}

export type HarnessEvent =
  | { type: "plan"; plan: PlannedReply[] }
  | { type: "reply"; reply: HarnessReply }
  | { type: "retry"; ref: string; issues: string[]; attempt: number }
  | { type: "reply_failed"; ref: string; error: string }
  | { type: "trace"; trace: LlmCallTrace }
  | { type: "done"; summary: HarnessSummary }
  | { type: "error"; error: string };

export interface HarnessSummary {
  requested: number;
  generated: number;
  failed: number;
  regenerated: number;
  llmCalls: number;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  durationMs: number;
  models: string[];
  promptVersion: string;
}

export interface HarnessAIConfig {
  provider?: string;
  apiKey?: string;
  model?: string;
  temperature?: number;
}
