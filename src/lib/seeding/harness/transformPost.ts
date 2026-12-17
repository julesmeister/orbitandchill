/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from "zod";
import { clipBody } from "./context";
import { humanize } from "./humanize";
import type { LlmClient } from "./llm";
import { describePersona, type PersonaCard } from "./personas";
import { createRng } from "./schedule";

export const FORUM_CATEGORIES = [
  "Natal Chart Analysis",
  "Transits & Predictions",
  "Chart Reading Help",
  "Synastry & Compatibility",
  "Mundane Astrology",
  "Learning Resources",
  "General Discussion",
] as const;

const PostSchema = z.preprocess(
  (value) => (value && typeof value === "object" && "mainPost" in value ? (value as { mainPost: unknown }).mainPost : value),
  z.object({
    title: z.string().min(8).max(200),
    content: z.string().min(60),
    category: z.string().default("General Discussion"),
    tags: z.array(z.string()).default([]),
    summary: z.string().min(10).max(600),
  }),
);

export interface TransformedPost {
  title: string;
  content: string;
  category: string;
  tags: string[];
  summary: string;
}

export function normalizeCategory(value: string | undefined, suggested?: string): string {
  const match = (v?: string) => FORUM_CATEGORIES.find((c) => c.toLowerCase() === v?.trim().toLowerCase());
  return match(value) ?? FORUM_CATEGORIES.find((c) => value && c.toLowerCase().includes(value.toLowerCase().split(" ")[0])) ?? match(suggested) ?? "General Discussion";
}

const normalizeTags = (tags: string[]) =>
  [...new Set(tags.map((t) => t.toLowerCase().replace(/^#/, "").trim().replace(/\s+/g, "-")).filter((t) => /^[a-z0-9-]{2,30}$/.test(t)))].slice(0, 6);

export async function transformPost(input: {
  source: string;
  sourceTitle?: string;
  suggestedCategory?: string;
  suggestedTags?: string[];
  author: PersonaCard;
  client: LlmClient;
  signal?: AbortSignal;
}): Promise<{ post: TransformedPost; model: string }> {
  const source = clipBody(input.source, 12_000);
  const system = `You turn source material (often a Reddit thread or article) into ONE original post for an astrology forum, written by the member below.

${describePersona(input.author)}

Rules:
- Keep every concrete detail: placements, degrees, dates, examples, questions, lists. Same depth and roughly the same length as the source's main post.
- Rewrite in the member's own words and voice; never copy sentences verbatim.
- Remove platform artefacts: "u/…", "r/…", "edit:", upvote talk, links, moderator notes, other commenters' usernames.
- If the source includes comments, use them only as inspiration for the post's questions; do not include them.
- Title: natural, specific, the way a forum member would title it (no clickbait, no emojis).
- category must be one of: ${FORUM_CATEGORIES.join(" | ")}.
- tags: 3-6 lowercase hyphenated tags.
- summary: 1-2 plain sentences.
- Never use: delve, tapestry, testament to, navigate, embark, cosmic dance.

Return only JSON: {"title":"…","content":"…","category":"…","tags":["…"],"summary":"…"}`;

  const { data, model } = await input.client.json(
    PostSchema,
    [
      { role: "system", content: system },
      { role: "user", content: `${input.sourceTitle ? `SOURCE TITLE: ${input.sourceTitle}\n\n` : ""}SOURCE:\n${source}` },
    ],
    {
      stage: "transform",
      temperature: 0.7,
      maxTokens: Math.min(6000, Math.round(source.length / 3) + 900),
      timeoutMs: 120_000,
      signal: input.signal,
      mock: () => ({
        title: (input.sourceTitle || source.split("\n")[0] || "Astrology discussion").slice(0, 120).padEnd(8, "."),
        content: source.length >= 60 ? source : `${source}\n\nWhat do you all make of this?`.padEnd(60, "."),
        category: input.suggestedCategory ?? "General Discussion",
        tags: input.suggestedTags ?? ["astrology", "discussion"],
        summary: source.slice(0, 200).padEnd(10, "."),
      }),
    },
  );

  const rng = createRng(`${input.author.userId}:${data.title}`);
  // Long posts keep their structure; only apply the light voice pass.
  const content = input.author.voice.register === "polished" ? data.content.trim() : humanize(data.content, { ...input.author, voice: { ...input.author.voice, emojiRate: 0, typoRate: input.author.voice.typoRate / 2 } }, rng);

  return {
    model,
    post: {
      title: data.title.trim().replace(/^["“]|["”]$/g, ""),
      content,
      category: normalizeCategory(data.category, input.suggestedCategory),
      tags: normalizeTags(data.tags.length ? data.tags : input.suggestedTags ?? []),
      summary: data.summary.trim(),
    },
  };
}
