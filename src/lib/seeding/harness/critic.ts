/* eslint-disable @typescript-eslint/no-unused-vars */
import type { PersonaCard } from "./personas";

/** Phrases that read as machine-written in a casual astrology forum. */
export const AI_TELLS: Array<[RegExp, string]> = [
  [/\bas an ai\b|\blanguage model\b/i, "mentions being an AI"],
  [/\bdelv(e|ing)\b/i, "uses 'delve'"],
  [/\btapestry\b/i, "uses 'tapestry'"],
  [/\btestament to\b/i, "uses 'testament to'"],
  [/\bit'?s (important|worth) (to note|noting)\b/i, "uses 'it's important to note'"],
  [/\bin conclusion\b|\bin summary\b|\boverall,/i, "essay-style conclusion"],
  [/^(great|what a|such a) (question|post|share)\b/i, "opens with generic praise"],
  [/\bi hope (this|that) helps\b/i, "assistant sign-off"],
  [/\b(navigate|navigating) (the|these|this|life)\b/i, "uses 'navigate the…'"],
  [/\bembark(ing)? on\b/i, "uses 'embark on'"],
  [/\bresonates (deeply|profoundly)\b/i, "uses 'resonates deeply'"],
  [/\bcosmic dance\b|\bcelestial (dance|ballet|symphony)\b/i, "purple cosmic metaphor"],
  [/\bfellow (astrology|astro) (enthusiast|lover)s?\b/i, "uses 'fellow enthusiast'"],
  [/^\s*(absolutely|certainly|indeed)[!,.]/i, "assistant-style opener"],
  [/^#{1,6}\s|^\s*[-*]\s.+\n\s*[-*]\s/m, "markdown structure"],
  [/(^|\s)#[a-z]\w+/i, "hashtags"],
];

const tokenize = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, " ").split(/\s+/).filter(Boolean);

export const wordCount = (text: string) => tokenize(text).length;

function shingles(text: string, size = 3): Set<string> {
  const words = tokenize(text);
  const set = new Set<string>();
  for (let i = 0; i + size <= words.length; i++) set.add(words.slice(i, i + size).join(" "));
  if (!set.size && words.length) set.add(words.join(" "));
  return set;
}

export function similarity(a: string, b: string): number {
  const sa = shingles(a);
  const sb = shingles(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const s of sa) if (sb.has(s)) inter++;
  return inter / (sa.size + sb.size - inter);
}

/** Share of `a`'s 3-grams that also appear in `b` — catches copying from a much longer text. */
export function containment(a: string, b: string): number {
  const sa = shingles(a);
  if (!sa.size) return 0;
  const sb = shingles(b);
  let inter = 0;
  for (const s of sa) if (sb.has(s)) inter++;
  return inter / sa.size;
}

const opener = (text: string) => tokenize(text).slice(0, 3).join(" ");

export interface CritiqueInput {
  content: string;
  card: PersonaCard;
  words: [number, number];
  /** Text already in the thread plus replies written earlier in this run. */
  others: string[];
  postBody: string;
}

export function critique({ content, card, words, others, postBody }: CritiqueInput): string[] {
  const issues: string[] = [];
  const count = wordCount(content);
  if (count < Math.max(3, Math.floor(words[0] * 0.5))) issues.push(`too short (${count} words, aim for ${words[0]}-${words[1]})`);
  if (count > Math.ceil(words[1] * 1.7)) issues.push(`too long (${count} words, aim for ${words[0]}-${words[1]})`);

  for (const [pattern, label] of AI_TELLS) if (pattern.test(content)) issues.push(label);

  // Only self-identification counts: "I'm X", "X here", "@X", a "-X" sign-off. A username that is
  // also an ordinary word (e.g. a planet) is fine in normal text.
  const name = card.username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const selfMention = new RegExp(`(^|\\s)[-—~]\\s*${name}\\s*$|\\b(i'?m|i am|this is|it'?s)\\s+${name}\\b|@${name}\\b|^\\s*${name}\\s*(here|[:,])`, "i");
  if (selfMention.test(content)) issues.push("mentions its own username");
  if (/\b(as an? (ai|assistant|language model)|i'?m (an? )?(ai|bot|language model)|seed user|this (reply|comment) (was|is) generated|here'?s (my|a|the) reply|as requested\b)/i.test(content)) {
    issues.push("breaks character");
  }
  if (card.voice.register !== "polished" && (content.match(/—/g) ?? []).length > 1) issues.push("too many em dashes for a casual voice");

  const start = opener(content);
  for (const other of others) {
    if (similarity(content, other) > 0.35) {
      issues.push("near-duplicate of another reply");
      break;
    }
    if (start.length > 6 && opener(other) === start) {
      issues.push("same opening words as another reply");
      break;
    }
  }
  if (count >= 8 && containment(content, postBody) > 0.4) issues.push("parrots the original post");

  return issues;
}
