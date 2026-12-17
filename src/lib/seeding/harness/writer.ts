/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from "zod";
import { renderThread } from "./context";
import type { LlmClient } from "./llm";
import { describePersona, lengthTarget, type PersonaCard } from "./personas";
import type { Rng } from "./schedule";
import type { PlannedReply, ThreadContext, ThreadReply } from "./types";

const ReplySchema = z.object({ content: z.string().min(2).max(4000) });

const STANCE_GUIDE: Record<PlannedReply["stance"], string> = {
  agree: "Agree, but add your own reason or example — never just 'so true'.",
  build_on: "Extend the idea with something new: a related placement, a timing detail or an example.",
  disagree: "Respectfully push back with a concrete reason. Stay friendly, not preachy.",
  question: "Ask a genuine, specific follow-up question (you may add a line of context first).",
  personal_story: "Share a short, specific personal experience that connects to the point.",
  correct: "Gently correct a factual mistake and explain the right version briefly.",
  joke: "Light, in-character humour that still relates to the topic.",
};

const CAPS_GUIDE = {
  normal: "Normal capitalisation.",
  mostly_lower: "Mostly lowercase, capitals only sometimes.",
  lower: "All lowercase.",
} as const;

export interface WriteInput {
  context: ThreadContext;
  /** Replies already generated in this run, visible to later writers. */
  written: ThreadReply[];
  item: PlannedReply;
  card: PersonaCard;
  parent: ThreadReply | null;
  rejected?: { content: string; issues: string[] };
  client: LlmClient;
  rng: Rng;
  temperature?: number;
  signal?: AbortSignal;
}

function buildMessages(input: WriteInput) {
  const { card, item, parent } = input;
  const [min, max] = lengthTarget(card, item.length);
  const system = `You write ONE reply on an astrology forum, as the member described below. Stay fully in character.

${describePersona(card)}

How ${card.username} writes:
- ${CAPS_GUIDE[card.voice.caps]} ${card.voice.register === "polished" ? "Clear, complete sentences." : card.voice.register === "chaotic" ? "Messy, fast, fragments are fine." : "Relaxed and conversational."}
- ${card.voice.emojiRate >= 0.3 ? "Emojis are fine." : card.voice.emojiRate > 0 ? "At most one emoji, usually none." : "No emojis."}
- Knowledge level is ${card.voice.knowledge}: ${card.voice.knowledge === "novice" ? "do not use advanced jargon correctly; it's fine to be unsure or slightly wrong." : card.voice.knowledge === "expert" ? "use correct technical terms naturally." : "comfortable with basics, not a professional."}

Never:
- greet, introduce yourself, sign off, or say your own username
- restate or summarise the post
- use these words/phrases: delve, tapestry, testament to, navigate, embark, cosmic dance, "great question", "I hope this helps", "it's important to note", "fellow enthusiast"
- use headings, bullet lists or hashtags
- mention being an AI, a persona, or that this is generated

Return only JSON: {"content":"<the reply text>"}`;

  const target = parent
    ? `You are replying to ${parent.authorName} [${parent.ref}]: "${parent.content.slice(0, 600)}"
Address them naturally (you can use @${parent.authorName} or just respond).`
    : "You are replying to the original post.";

  const user = `${renderThread({ ...input.context, replies: [...input.context.replies, ...input.written] }, { bodyChars: 3000 })}

${target}

YOUR REPLY PLAN
- Stance: ${item.stance} — ${STANCE_GUIDE[item.stance]}
- Mood: ${item.mood}
- The one point to make: ${item.point}
- Length: about ${min}-${max} words.
${input.rejected ? `\nA previous draft was rejected (${input.rejected.issues.join("; ")}). Write a clearly different reply that fixes this.\nRejected draft: "${input.rejected.content.slice(0, 300)}"` : ""}`;

  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];
}

const MOCK_OPENERS: Record<PlannedReply["stance"], string[]> = {
  agree: ["yes and honestly", "agree with this, mostly because", "this tracks for me since"],
  build_on: ["adding to this:", "one more layer here is", "worth connecting this to"],
  disagree: ["not sure i agree, because", "hmm I read it differently:", "respectfully, I think"],
  question: ["wait, quick question:", "genuinely curious,", "does anyone know if"],
  personal_story: ["this happened to me when", "funny, last year", "my own chart did this when"],
  correct: ["small correction:", "just to clarify,", "minor thing, but"],
  joke: ["not me reading this at 2am", "the way my chart just got called out", "ok but"],
};

function mockReply(input: WriteInput): string {
  const { item, card, rng, parent } = input;
  const [min, max] = lengthTarget(card, item.length);
  const target = rng.int(min, Math.max(min, Math.min(max, min + 25)));
  const lead = `${parent && rng.chance(0.5) ? `@${parent.authorName} ` : ""}${rng.pick(MOCK_OPENERS[item.stance])}`;
  const filler = rng.shuffle([
    "the timing matters more than people think",
    `my ${card.sunSign ?? "sun"} placement reacts to this every time`,
    "it lines up with what I noticed over the last few months",
    "the house it falls in changes the whole story",
    "I keep coming back to how it felt in practice",
    "the aspect pattern is what makes it click",
  ]);
  const words = [lead, item.point.toLowerCase()];
  for (const line of filler) {
    if (words.join(" ").split(/\s+/).length >= target) break;
    words.push(line);
  }
  return `${words.join(" ").split(/\s+/).slice(0, Math.max(target, 6)).join(" ")}${item.stance === "question" ? "?" : "."}`;
}

export async function writeReply(input: WriteInput): Promise<{ content: string; model: string }> {
  const { data, model } = await input.client.json(ReplySchema, buildMessages(input), {
    stage: "write",
    temperature: input.temperature ?? 0.95,
    maxTokens: 700,
    timeoutMs: 45_000,
    signal: input.signal,
    mock: () => ({ content: mockReply(input) }),
  });
  return { content: data.content, model };
}
