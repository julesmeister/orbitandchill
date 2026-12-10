/* eslint-disable @typescript-eslint/no-unused-vars */

/** Small seeded PRNG (mulberry32) so a run is reproducible from its seed. */
export function createRng(seed: string | number) {
  let h = typeof seed === "number" ? seed : 0;
  if (typeof seed === "string") {
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 2654435761);
  }
  let state = h >>> 0 || 0x9e3779b9;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)],
    chance: (p: number) => next() < p,
    shuffle: <T,>(items: readonly T[]) => {
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

export type Rng = ReturnType<typeof createRng>;

const MINUTE = 60_000;

/**
 * Forum-like timing: the first replies land within hours, the long tail
 * spreads over days, and a child always follows its parent.
 */
export function scheduleReply(rng: Rng, baseIso: string, parentIso: string | null, order: number) {
  const base = new Date(parentIso ?? baseIso).getTime();
  let delayMinutes: number;
  if (parentIso) {
    delayMinutes = rng.int(4, 60) * (rng.chance(0.3) ? rng.int(2, 12) : 1);
  } else {
    // Log-uniform between ~10 min and ~3 days, nudged later for later replies.
    const min = Math.log(10 + order * 20);
    const max = Math.log(60 * 24 * 3);
    delayMinutes = Math.round(Math.exp(min + rng.next() * (max - min)));
  }
  const createdAt = new Date(base + delayMinutes * MINUTE).toISOString();
  const sinceBase = Math.round((new Date(createdAt).getTime() - new Date(baseIso).getTime()) / MINUTE);
  return { createdAt, delayMinutes: sinceBase };
}

export function voteCounts(rng: Rng, knowledge: "expert" | "intermediate" | "novice", stance: string) {
  const ceiling = knowledge === "expert" ? 24 : knowledge === "intermediate" ? 14 : 8;
  const upvotes = rng.int(stance === "joke" ? 2 : 0, ceiling) + (stance === "correct" ? 3 : 0);
  const downvotes = stance === "disagree" ? rng.int(0, 4) : rng.int(0, 2);
  return { upvotes, downvotes };
}
