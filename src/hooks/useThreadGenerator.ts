/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { streamNdjson } from "@/lib/seeding/client";
import type { PreviewDiscussion, PreviewReply } from "@/lib/seeding/harness/adapters";
import type { HarnessSummary, PlannedReply } from "@/lib/seeding/harness/types";

export type PlanItemState = "pending" | "retrying" | "done" | "failed";

export interface PlanItemView extends PlannedReply {
  personaName: string;
  state: PlanItemState;
  issues?: string[];
  error?: string;
  replyId?: string;
}

export interface ThreadRun {
  status: "starting" | "planning" | "writing" | "done" | "error" | "cancelled";
  requested: number;
  plan: PlanItemView[];
  generated: number;
  failed: number;
  regenerations: number;
  mode?: string;
  chain?: string[];
  summary?: HarnessSummary;
  error?: string;
  /** Replies kept here for runs that are not tied to the preview list (management tab). */
  drafts: PreviewReply[];
  published?: { created: number; errors: string[] };
}

export interface AIConfigInput {
  provider: string;
  model: string;
  apiKey: string;
  temperature: number;
}

interface Options {
  aiConfig: AIConfigInput;
  activePersonas: string[];
  maxDepth?: number;
  repliesPerDiscussion?: { min: number; max: number };
  /** Called for every accepted reply of a preview run, so it can be appended to previewContent. */
  onPreviewReply?: (discussionIndex: number, reply: PreviewReply) => void;
}

type ServerEvent = { type: string; key?: string; [k: string]: any };

const emptyRun = (requested: number): ThreadRun => ({
  status: "starting",
  requested,
  plan: [],
  generated: 0,
  failed: 0,
  regenerations: 0,
  drafts: [],
});

export const previewRunKey = (index: number) => `preview:${index}`;
export const discussionRunKey = (id: string) => `db:${id}`;

export function useThreadGenerator({ aiConfig, activePersonas, maxDepth, repliesPerDiscussion, onPreviewReply }: Options) {
  const [runs, setRuns] = useState<Record<string, ThreadRun>>({});
  const [bulk, setBulk] = useState<{ running: boolean; total: number; done: number; totals?: any; error?: string } | null>(null);
  const controllers = useRef(new Map<string, AbortController>());
  // Ownership tokens: only the newest run for a key may change that key's state.
  const owners = useRef(new Map<string, number>());
  const seq = useRef(0);
  const onPreviewReplyRef = useRef(onPreviewReply);
  onPreviewReplyRef.current = onPreviewReply;

  useEffect(() => {
    const active = controllers.current;
    return () => active.forEach((c) => c.abort());
  }, []);

  const patch = useCallback((key: string, update: (run: ThreadRun) => ThreadRun) => {
    setRuns((prev) => (prev[key] ? { ...prev, [key]: update(prev[key]) } : prev));
  }, []);

  /** Applies one harness event to the run identified by `key`. */
  const apply = useCallback(
    (key: string, event: ServerEvent, previewIndex: number | null, token: number) => {
      if (owners.current.get(key) !== token) return;
      switch (event.type) {
        case "start":
        case "item_start":
          patch(key, (r) => ({ ...r, status: "planning", mode: event.mode ?? r.mode, chain: event.chain ?? r.chain, requested: event.count ?? r.requested }));
          break;
        case "plan":
          patch(key, (r) => ({ ...r, status: "writing", plan: (event.plan as PlanItemView[]).map((p) => ({ ...p, state: "pending" })) }));
          break;
        case "retry":
          patch(key, (r) => ({
            ...r,
            regenerations: r.regenerations + 1,
            plan: r.plan.map((p) => (p.ref === event.ref ? { ...p, state: "retrying", issues: event.issues } : p)),
          }));
          break;
        case "reply": {
          const reply = event.reply as PreviewReply;
          patch(key, (r) => ({
            ...r,
            generated: r.generated + 1,
            drafts: previewIndex === null ? [...r.drafts, reply] : r.drafts,
            plan: r.plan.map((p) => (p.ref === event.ref ? { ...p, state: "done", replyId: reply.id, issues: reply.harness?.qualityIssues } : p)),
          }));
          if (previewIndex !== null) onPreviewReplyRef.current?.(previewIndex, reply);
          break;
        }
        case "reply_failed":
          patch(key, (r) => ({
            ...r,
            failed: r.failed + 1,
            plan: r.plan.map((p) => (p.ref === event.ref ? { ...p, state: "failed", error: event.error } : p)),
          }));
          break;
        case "done":
          patch(key, (r) => ({ ...r, summary: event.summary }));
          break;
        case "item_done":
          patch(key, (r) => ({ ...r, status: r.status === "error" ? r.status : "done" }));
          break;
        case "published":
          patch(key, (r) => ({ ...r, published: { created: event.created, errors: event.errors ?? [] } }));
          break;
        case "error":
        case "item_error":
          patch(key, (r) => ({ ...r, status: "error", error: event.error }));
          break;
      }
    },
    [patch],
  );

  const baseBody = useCallback(
    () => ({
      aiConfig,
      activePersonas,
      maxDepth,
      temperature: aiConfig.temperature,
    }),
    [aiConfig, activePersonas, maxDepth],
  );

  const runSingle = useCallback(
    async (key: string, body: Record<string, unknown>, previewIndex: number | null, count: number) => {
      controllers.current.get(key)?.abort();
      const controller = new AbortController();
      const token = ++seq.current;
      controllers.current.set(key, controller);
      owners.current.set(key, token);
      const owned = () => owners.current.get(key) === token;
      setRuns((prev) => ({ ...prev, [key]: emptyRun(count) }));
      try {
        await streamNdjson<ServerEvent>("/api/admin/seeding/thread", { ...baseBody(), ...body, count }, (e) => apply(key, e, previewIndex, token), controller.signal);
        if (owned()) patch(key, (r) => (r.status === "error" ? r : { ...r, status: "done" }));
      } catch (error) {
        const aborted = controller.signal.aborted;
        if (owned()) patch(key, (r) => ({ ...r, status: aborted ? "cancelled" : "error", error: aborted ? undefined : (error as Error).message }));
      } finally {
        if (controllers.current.get(key) === controller) controllers.current.delete(key);
      }
    },
    [apply, baseBody, patch],
  );
  /** Plans and writes `count` replies for a preview discussion; replies stream into previewContent. */
  const generateForPreview = useCallback(
    (index: number, item: PreviewDiscussion, opts: { count: number; moodBias?: string; targetReplyId?: string | null }) =>
      runSingle(previewRunKey(index), { preview: item, moodBias: opts.moodBias, targetReplyId: opts.targetReplyId }, index, opts.count),
    [runSingle],
  );

  /** Generates replies for an existing published discussion; `publish` writes them straight to the database. */
  const generateForDiscussion = useCallback(
    (discussionId: string, opts: { count: number; moodBias?: string; publish?: boolean; targetReplyId?: string | null }) =>
      runSingle(discussionRunKey(discussionId), { discussionId, moodBias: opts.moodBias, publish: opts.publish, targetReplyId: opts.targetReplyId }, null, opts.count),
    [runSingle],
  );

  /** One server-side run over many discussions (preview items and/or DB discussions). */
  const generateBulk = useCallback(
    async (items: Array<{ key: string; previewIndex?: number; preview?: PreviewDiscussion; discussionId?: string; count?: number }>, opts: { publish?: boolean; moodBias?: string; batchId?: string } = {}) => {
      const key = "bulk";
      controllers.current.get(key)?.abort();
      const controller = new AbortController();
      const token = ++seq.current;
      controllers.current.set(key, controller);
      owners.current.set(key, token);
      for (const item of items) {
        // Bulk takes over these keys; stop any single run still writing to them.
        controllers.current.get(item.key)?.abort();
        owners.current.set(item.key, token);
      }
      const ownsBulk = () => owners.current.get(key) === token;
      const indexByKey = new Map(items.map((i) => [i.key, i.previewIndex ?? null]));
      setRuns((prev) => {
        const next = { ...prev };
        for (const item of items) next[item.key] = emptyRun(item.count ?? 0);
        return next;
      });
      setBulk({ running: true, total: items.length, done: 0 });

      // Anything still "running" when the stream ends never got a terminal event.
      const reconcile = (status: ThreadRun["status"], error?: string) =>
        setRuns((prev) => {
          const next = { ...prev };
          for (const item of items) {
            const run = next[item.key];
            if (owners.current.get(item.key) !== token || !run) continue;
            if (run.status === "starting" || run.status === "planning" || run.status === "writing") next[item.key] = { ...run, status, error };
          }
          return next;
        });

      try {
        await streamNdjson<ServerEvent>(
          "/api/admin/seeding/bulk",
          {
            ...baseBody(),
            items: items.map(({ previewIndex, ...rest }) => rest),
            repliesPerDiscussion,
            publish: opts.publish,
            moodBias: opts.moodBias,
            batchId: opts.batchId,
          },
          (event) => {
            if (!ownsBulk()) return;
            if (event.type === "bulk_done") {
              setBulk((b) => (b ? { ...b, running: false, totals: event.totals } : b));
              return;
            }
            if (event.type === "item_done" || event.type === "item_error") setBulk((b) => (b ? { ...b, done: b.done + 1 } : b));
            if (event.key) apply(event.key, event, indexByKey.get(event.key) ?? null, token);
          },
          controller.signal,
        );
        if (ownsBulk()) reconcile("error", "No result received for this discussion");
      } catch (error) {
        const aborted = controller.signal.aborted;
        if (ownsBulk()) {
          setBulk((b) => (b ? { ...b, running: false, error: aborted ? "Cancelled" : (error as Error).message } : b));
          reconcile(aborted ? "cancelled" : "error", aborted ? undefined : (error as Error).message);
        }
      } finally {
        if (ownsBulk()) setBulk((b) => (b && b.running ? { ...b, running: false } : b));
        if (controllers.current.get(key) === controller) controllers.current.delete(key);
      }
    },
    [apply, baseBody, repliesPerDiscussion],
  );
  const cancel = useCallback((key: string) => controllers.current.get(key)?.abort(), []);
  const cancelAll = useCallback(() => controllers.current.forEach((c) => c.abort()), []);
  const clearRun = useCallback((key: string) => {
    owners.current.delete(key);
    setRuns(({ [key]: _removed, ...rest }) => rest);
  }, []);
  const isRunning = useCallback(
    (key: string) => {
      const status = runs[key]?.status;
      return status === "starting" || status === "planning" || status === "writing";
    },
    [runs],
  );

  return { runs, bulk, generateForPreview, generateForDiscussion, generateBulk, cancel, cancelAll, clearRun, isRunning };
}
