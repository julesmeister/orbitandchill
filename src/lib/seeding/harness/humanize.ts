/* eslint-disable @typescript-eslint/no-unused-vars */
import type { PersonaCard } from "./personas";
import type { Rng } from "./schedule";

const STYLE_EMOJI: Record<string, string[]> = {
  default: ["✨", "🌙", "🙏", "👀"],
  enthusiastic_personal: ["😭", "💖", "✨", "🙌"],
  beginner_enthusiastic: ["🥺", "🌙", "✨", "😅"],
  confused_casual: ["😅", "🤷‍♀️", "😭"],
  gen_z_casual: ["😭", "💀", "😂"],
  spiritual_confused: ["🔮", "🌸", "✨"],
  fun_social: ["🥂", "😏", "💃"],
  spiritual_wise: ["🙏", "🌿"],
  nurturing_emotional: ["💛", "🌙"],
  wellness_focused: ["🧘‍♀️", "🌿"],
  dreamy_mystical: ["🌙", "🌌"],
  worried_seeking: ["😬", "😟"],
};

const EMOJI_RE = /\p{Extended_Pictographic}/u;
// URLs, emails, inline code and file-like tokens are opaque: casing or typos would break them.
const OPAQUE_RE = /(https?:\/\/\S+|www\.\S+|`[^`]*`|\S+@\S+\.\S+|\S+\.(?:com|org|net|io|png|jpg|pdf)\b\S*)/gi;

function maskOpaque(text: string) {
  const saved: string[] = [];
  const masked = text.replace(OPAQUE_RE, (match) => {
    saved.push(match);
    return `\u0000${saved.length - 1}\u0000`;
  });
  return { masked, restore: (value: string) => value.replace(/\u0000(\d+)\u0000/g, (_, i: string) => saved[Number(i)]) };
}

function slipWord(word: string, rng: Rng): string {
  if (word.length < 5 || /[^a-z]/i.test(word)) return word;
  const i = rng.int(1, word.length - 3);
  return rng.chance(0.5)
    ? word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2) // transposition
    : word.slice(0, i) + word.slice(i + 1); // dropped letter
}

/**
 * Light, persona-driven post-processing. The model writes the voice; this
 * only enforces the mechanical traits a model tends to "clean up".
 */
export function humanize(text: string, card: PersonaCard, rng: Rng): string {
  const v = card.voice;
  const { masked, restore } = maskOpaque(text);
  let out = masked
    .trim()
    .replace(/^["“]([\s\S]*)["”]$/, "$1")
    .replace(/^\s*(reply|response)\s*:\s*/i, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  if (v.register !== "polished") {
    // Em dashes are a strong "written by a model" tell in casual forum talk.
    out = out.replace(/\s*—\s*/g, rng.chance(0.5) ? " - " : ", ");
  }

  if (v.caps === "lower") {
    out = out.replace(/\b(?!I\b)([A-Z])([a-z]*)\b/g, (match, first: string, rest: string) => {
      // Keep sign/planet names capitalised now and then; real people are inconsistent.
      return rng.chance(0.15) ? match : first.toLowerCase() + rest;
    });
    out = out.replace(/\bI\b/g, () => (rng.chance(0.7) ? "i" : "I"));
  } else if (v.caps === "mostly_lower") {
    out = out.replace(/(^|[.!?]\s+)([A-Z])/g, (match, lead: string, letter: string) => (rng.chance(0.6) ? lead + letter.toLowerCase() : match));
  }

  if (v.typoRate > 0) {
    out = out
      .split(/(\s+)/)
      .map((token) => (/\s/.test(token) || !rng.chance(v.typoRate) ? token : slipWord(token, rng)))
      .join("");
    if (v.register === "chaotic") out = out.replace(/\b(dont|can't|won't|didn't|it's|i'm|you're)\b/gi, (m) => (rng.chance(0.5) ? m.replace("'", "") : m));
  }

  if (!EMOJI_RE.test(out) && rng.chance(v.emojiRate)) {
    const set = STYLE_EMOJI[card.writingStyle] ?? STYLE_EMOJI.default;
    out = `${out.replace(/[.]$/, "")} ${rng.pick(set)}`;
  } else if (v.emojiRate < 0.1) {
    // Low-emoji personas should not inherit the model's emoji habit.
    const emojis = out.match(new RegExp(EMOJI_RE.source, "gu")) ?? [];
    if (emojis.length > 1) out = out.replace(new RegExp(`\\s*${EMOJI_RE.source}`, "gu"), "").trim();
  }

  return restore(out).trim();
}
