/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from "zod";
import { renderThread, depthOf } from "./context";
import type { LlmClient } from "./llm";
import type { PersonaCard } from "./personas";
import type { Rng } from "./schedule";
import { MOODS, STANCES, type Mood, type PlannedReply, type Stance, type ThreadContext } from "./types";

const PlanSchema = z.object({
  replies: z
    .array(
      z.object({
        persona: z.string().min(1),
        replyTo: z.string().nullable().optional(),
        stance: z.string(),
        mood: z.string(),
        point: z.string().min(4),
        length: z.string().optional(),
      }),
    )
    .min(1),
});

export interface PlanInput {
  context: ThreadContext;
  roster: PersonaCard[];
  count: number;
  maxDepth: number;
  moodBias?: Mood;
  /** Writes are planned against this ref when set (e.g. "reply to this comment"). */
  targetRef?: string | null;
  client: LlmClient;
  rng: Rng;
  signal?: AbortSignal;
}

const asStance = (value: string): Stance => (STANCES as string[]).includes(value) ? (value as Stance) : "build_on";
const asMood = (value: string): Mood => (MOODS as string[]).includes(value) ? (value as Mood) : "supportive";
const asLength = (value?: string): PlannedReply["length"] => (value === "short" || value === "long" ? value : "medium");

function rosterLine(card: PersonaCard) {
  return `- ${card.userId} | ${card.username} | ${card.bio} | knowledge: ${card.voice.knowledge} | ${card.voice.quirks}`;
}

function buildMessages(input: PlanInput) {
  const nestedShare = input.maxDepth > 1 ? "Roughly a third of the replies should answer another reply (replyTo a ref) to create back-and-forth." : "All replies answer the post directly (replyTo null).";
  const system = `You are the casting director for a lively astrology forum thread. You do not write replies; you plan them.
Pick which members reply, who they reply to, their stance and the ONE concrete point each reply makes.

Rules:
- Plan exactly ${input.count} replies, in posting order.
- Every point must engage something specific in the post or in the reply it answers (a placement, claim, example or question). No generic praise.
- No two replies may make the same point. Vary stance: include at least one disagreement, correction or pointed question when there are 4+ replies.
- Match each member to points their knowledge level can make: novices ask or relate, experts explain or correct.
- A member appears at most twice, and the second time only inside a sub-thread (answering someone who replied to them or continuing a debate).
- Members never reply to themselves.
- ${nestedShare} Maximum nesting depth is ${input.maxDepth}.
- replyTo is null for the original post, an existing ref like "r3", or a planned ref "p<n>" of an EARLIER planned reply.
${input.targetRef ? `- Every reply must sit under ${input.targetRef} (replyTo ${input.targetRef} or a planned reply beneath it).` : ""}
${input.moodBias ? `- Lean the overall tone toward "${input.moodBias}" but keep variety.` : ""}

stance ∈ ${STANCES.join(", ")}
mood ∈ ${MOODS.join(", ")}
length ∈ short, medium, long

Return only JSON: {"replies":[{"persona":"<member id>","replyTo":null|"<ref>","stance":"…","mood":"…","point":"…","length":"…"}]}`;

  const user = `${renderThread(input.context)}

MEMBERS AVAILABLE:
${input.roster.map(rosterLine).join("\n")}

Plan ${input.count} replies. Planned refs are p1, p2, … in the order you list them.`;
  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];
}

interface PlanEntry {
  personaId: string;
  replyTo: string | null;
  stance: Stance;
  mood: Mood;
  point: string;
  length: PlannedReply["length"];
}

/**
 * Single source of truth for plan invariants, applied to model output and to
 * the deterministic fallback alike:
 * - parents exist (existing reply or an earlier accepted planned reply)
 * - replies stay inside `targetRef`'s subtree when one is set
 * - nesting never exceeds maxDepth (except directly under an explicit target)
 * - nobody replies to themselves; a persona appears at most twice, the second time nested
 */
class PlanGraph {
  readonly plan: PlannedReply[] = [];
  private readonly nodes = new Map<string, { parentRef: string | null; authorId: string }>();
  /** Model-assigned ref → accepted ref, or the resolved parent when that entry was dropped. */
  private readonly alias = new Map<string, string | null>();
  private readonly uses = new Map<string, number>();

  constructor(private readonly input: PlanInput) {
    for (const r of input.context.replies) this.nodes.set(r.ref, { parentRef: r.parentRef, authorId: r.authorId });
  }

  usesOf(personaId: string) {
    return this.uses.get(personaId) ?? 0;
  }

  get full() {
    return this.plan.length >= this.input.count;
  }

  nodeRefs() {
    return [...this.nodes.entries()].map(([ref, n]) => ({ ref, authorId: n.authorId }));
  }

  private inTarget(ref: string | null): boolean {
    const target = this.input.targetRef;
    if (!target) return true;
    let cursor = ref;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      if (cursor === target) return true;
      seen.add(cursor);
      cursor = this.nodes.get(cursor)?.parentRef ?? null;
    }
    return false;
  }

  private normalizeParent(raw: string | null): string | null {
    let parent = raw && raw !== "post" ? raw.replace(/[[\]@\s]/g, "") : null;
    if (parent && this.alias.has(parent)) parent = this.alias.get(parent) ?? null;
    if (parent && !this.nodes.has(parent)) parent = null;
    const target = this.input.targetRef ?? null;
    if (target && !this.inTarget(parent)) parent = target;
    while (parent && parent !== target && depthOf(parent, this.nodes) >= this.input.maxDepth) {
      parent = this.nodes.get(parent)?.parentRef ?? null;
    }
    return parent;
  }

  /** Records where a rejected model entry's children should attach, without adding a node. */
  drop(replyTo: string | null, originalRef: string) {
    this.alias.set(originalRef, this.normalizeParent(replyTo));
  }

  tryAdd(entry: PlanEntry, originalRef?: string): boolean {
    const parentRef = this.normalizeParent(entry.replyTo);
    const reject = () => {
      if (originalRef) this.alias.set(originalRef, parentRef);
      return false;
    };
    if (this.full) return reject();
    if (parentRef && this.nodes.get(parentRef)?.authorId === entry.personaId) return reject();
    const used = this.usesOf(entry.personaId);
    if (used >= 2 || (used === 1 && parentRef === null)) return reject();

    const ref = `p${this.plan.length + 1}`;
    this.plan.push({ ref, personaId: entry.personaId, parentRef, stance: entry.stance, mood: entry.mood, point: entry.point, length: entry.length });
    this.nodes.set(ref, { parentRef, authorId: entry.personaId });
    this.uses.set(entry.personaId, used + 1);
    if (originalRef) this.alias.set(originalRef, ref);
    return true;
  }
}

const FALLBACK_STANCES: Stance[] = ["build_on", "question", "personal_story", "disagree", "agree", "correct", "joke"];

/** Deterministic top-up (and the offline plan). Stops early if no persona can legally reply. */
function fillWithFallback(graph: PlanGraph, input: PlanInput) {
  const pool = input.rng.shuffle(input.roster);
  while (!graph.full) {
    const index = graph.plan.length;
    const stance = FALLBACK_STANCES[index % FALLBACK_STANCES.length];
    const ordered = [...pool].sort((a, b) => graph.usesOf(a.userId) - graph.usesOf(b.userId));
    let added = false;
    for (const card of ordered) {
      const nestable = graph.nodeRefs().filter((n) => n.authorId !== card.userId);
      const preferNested = input.maxDepth > 1 && nestable.length > 0 && (graph.usesOf(card.userId) > 0 || input.rng.chance(0.3));
      const parents = [...(preferNested ? [input.rng.pick(nestable).ref] : []), input.targetRef ?? null, ...nestable.map((n) => n.ref)];
      for (const replyTo of parents) {
        added = graph.tryAdd({
          personaId: card.userId,
          replyTo,
          stance,
          mood: input.moodBias ?? input.rng.pick(MOODS),
          point: `${stance.replace("_", " ")} on "${input.context.title.slice(0, 60)}", drawing on personal experience`,
          length: card.voice.knowledge === "expert" ? "long" : card.voice.knowledge === "novice" ? "short" : "medium",
        });
        if (added) break;
      }
      if (added) break;
    }
    if (!added) break;
  }
}

export async function planThread(input: PlanInput): Promise<{ plan: PlannedReply[]; model: string }> {
  const { data, model } = await input.client.json(PlanSchema, buildMessages(input), {
    stage: "plan",
    temperature: 0.9,
    maxTokens: 300 + input.count * 140,
    timeoutMs: 60_000,
    signal: input.signal,
    mock: () => {
      const offline = new PlanGraph(input);
      fillWithFallback(offline, input);
      return {
        replies: offline.plan.map((p) => ({ persona: p.personaId, replyTo: p.parentRef, stance: p.stance, mood: p.mood, point: p.point, length: p.length })),
      };
    },
  });

  const byId = new Map(input.roster.map((c) => [c.userId, c]));
  const byName = new Map(input.roster.map((c) => [c.username.toLowerCase(), c]));
  const graph = new PlanGraph(input);

  data.replies.forEach((raw, index) => {
    // Model refs are positional ("p<n>" in listing order) even when earlier entries get dropped.
    const originalRef = `p${index + 1}`;
    const card = byId.get(raw.persona) ?? byName.get(raw.persona.toLowerCase().replace(/^@/, ""));
    if (!card) {
      graph.drop(raw.replyTo ?? null, originalRef);
      return;
    }
    graph.tryAdd(
      { personaId: card.userId, replyTo: raw.replyTo ?? null, stance: asStance(raw.stance), mood: asMood(raw.mood), point: raw.point.trim(), length: asLength(raw.length) },
      originalRef,
    );
  });

  if (!graph.full) fillWithFallback(graph, input);
  if (!graph.plan.length) throw new Error("No persona can reply under these constraints. Select more personas or another target.");
  return { plan: graph.plan, model };
}