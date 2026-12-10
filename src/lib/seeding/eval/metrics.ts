/* eslint-disable @typescript-eslint/no-unused-vars */
import { AI_TELLS, similarity, wordCount } from "../harness/critic";
import type { HarnessReply, HarnessSummary, PlannedReply } from "../harness/types";

export interface ThreadMetrics {
  generated: number;
  failed: number;
  completion: number;
  distinctAuthorRatio: number;
  nestedShare: number;
  stanceDiversity: number;
  disagreementPresent: boolean;
  maxPairSimilarity: number;
  meanPairSimilarity: number;
  aiTellRate: number;
  flaggedRate: number;
  lengthCv: number;
  regenRate: number;
  durationMs: number;
  llmCalls: number;
  costUsd: number;
}

export interface Thresholds {
  minCompletion: number;
  minDistinctAuthorRatio: number;
  maxPairSimilarity: number;
  maxAiTellRate: number;
  minStanceDiversity: number;
  minLengthCv: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  minCompletion: 0.85,
  minDistinctAuthorRatio: 0.7,
  maxPairSimilarity: 0.35,
  maxAiTellRate: 0.05,
  minStanceDiversity: 0.4,
  minLengthCv: 0.2,
};

export function scoreThread(plan: PlannedReply[], replies: HarnessReply[], summary: HarnessSummary | null): ThreadMetrics {
  const n = replies.length;
  const sims: number[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) sims.push(similarity(replies[i].content, replies[j].content));
  const lengths = replies.map((r) => wordCount(r.content));
  const mean = lengths.reduce((s, x) => s + x, 0) / (n || 1);
  const sd = Math.sqrt(lengths.reduce((s, x) => s + (x - mean) ** 2, 0) / (n || 1));
  const stances = new Set(replies.map((r) => r.plan.stance));

  return {
    generated: n,
    failed: summary?.failed ?? plan.length - n,
    completion: plan.length ? n / plan.length : 0,
    distinctAuthorRatio: n ? new Set(replies.map((r) => r.authorId)).size / n : 0,
    nestedShare: n ? replies.filter((r) => r.parentRef).length / n : 0,
    stanceDiversity: n ? stances.size / Math.min(n, 7) : 0,
    disagreementPresent: replies.some((r) => ["disagree", "correct", "question"].includes(r.plan.stance)),
    maxPairSimilarity: sims.length ? Math.max(...sims) : 0,
    meanPairSimilarity: sims.length ? sims.reduce((s, x) => s + x, 0) / sims.length : 0,
    aiTellRate: n ? replies.filter((r) => AI_TELLS.some(([re]) => re.test(r.content))).length / n : 0,
    flaggedRate: n ? replies.filter((r) => r.qualityIssues.length).length / n : 0,
    lengthCv: mean ? sd / mean : 0,
    regenRate: n ? (summary?.regenerated ?? 0) / n : 0,
    durationMs: summary?.durationMs ?? 0,
    llmCalls: summary?.llmCalls ?? 0,
    costUsd: summary?.costUsd ?? 0,
  };
}

export function gate(m: ThreadMetrics, t: Thresholds = DEFAULT_THRESHOLDS, opts: { textQuality?: boolean } = {}): string[] {
  const failures: string[] = [];
  if (m.completion < t.minCompletion) failures.push(`completion ${m.completion.toFixed(2)} < ${t.minCompletion}`);
  if (m.distinctAuthorRatio < t.minDistinctAuthorRatio) failures.push(`distinct authors ${m.distinctAuthorRatio.toFixed(2)} < ${t.minDistinctAuthorRatio}`);
  // Mock output is placeholder text: only pipeline mechanics are meaningful there.
  if (opts.textQuality === false) return failures;
  if (m.maxPairSimilarity > t.maxPairSimilarity) failures.push(`max similarity ${m.maxPairSimilarity.toFixed(2)} > ${t.maxPairSimilarity}`);
  if (m.aiTellRate > t.maxAiTellRate) failures.push(`AI-tell rate ${m.aiTellRate.toFixed(2)} > ${t.maxAiTellRate}`);
  if (m.stanceDiversity < t.minStanceDiversity) failures.push(`stance diversity ${m.stanceDiversity.toFixed(2)} < ${t.minStanceDiversity}`);
  if (m.generated >= 4 && m.lengthCv < t.minLengthCv) failures.push(`length spread ${m.lengthCv.toFixed(2)} < ${t.minLengthCv}`);
  return failures;
}
