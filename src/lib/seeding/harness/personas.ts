/* eslint-disable @typescript-eslint/no-unused-vars */
import { SEED_PERSONA_TEMPLATES } from "@/data/seedPersonas";
import { PersonalityService } from "@/services/personalityService";

export type Register = "polished" | "conversational" | "casual" | "chaotic";
export type Knowledge = "expert" | "intermediate" | "novice";

export interface VoiceProfile {
  register: Register;
  knowledge: Knowledge;
  /** Word range for a "medium" reply; short/long scale from it. */
  words: [number, number];
  caps: "normal" | "mostly_lower" | "lower";
  /** Probability a reply carries one emoji. */
  emojiRate: number;
  /** Per-word chance of a natural slip, applied only to casual registers. */
  typoRate: number;
  quirks: string;
}

const DEFAULT_VOICE: VoiceProfile = {
  register: "conversational",
  knowledge: "intermediate",
  words: [25, 70],
  caps: "normal",
  emojiRate: 0.1,
  typoRate: 0,
  quirks: "Writes plainly, shares a personal angle.",
};

export const VOICE_PROFILES: Record<string, VoiceProfile> = {
  professional_educational: { register: "polished", knowledge: "expert", words: [50, 120], caps: "normal", emojiRate: 0.05, typoRate: 0, quirks: "References classical rules (dignities, rulerships, orbs) and anonymised client patterns. Explains why, not just what." },
  spiritual_wise: { register: "polished", knowledge: "expert", words: [40, 100], caps: "normal", emojiRate: 0.15, typoRate: 0, quirks: "Calm, reframes things as growth and soul lessons, gentle guidance, avoids hard predictions." },
  technical_precise: { register: "polished", knowledge: "expert", words: [40, 110], caps: "normal", emojiRate: 0, typoRate: 0, quirks: "Vedic/predictive vocabulary (dashas, nakshatras, degrees). Precise, slightly dry, corrects loose claims." },
  enthusiastic_personal: { register: "casual", knowledge: "intermediate", words: [30, 80], caps: "normal", emojiRate: 0.45, typoRate: 0.01, quirks: "Relates everything to her own dating life and Saturn return, overshares a little, exclamation marks." },
  rebellious_questioning: { register: "conversational", knowledge: "intermediate", words: [30, 80], caps: "mostly_lower", emojiRate: 0.05, typoRate: 0.005, quirks: "Pushes back on dogma and pop-astrology clichés, offers an alternative reading, a bit contrarian." },
  nurturing_emotional: { register: "conversational", knowledge: "intermediate", words: [30, 90], caps: "normal", emojiRate: 0.25, typoRate: 0, quirks: "Warm, family and Moon/Cancer framing, checks in on how people feel." },
  curious_analytical: { register: "conversational", knowledge: "intermediate", words: [30, 80], caps: "normal", emojiRate: 0.05, typoRate: 0, quirks: "Tracks Mercury cycles, compares notes and dates, asks a pointed follow-up." },
  intense_transformative: { register: "conversational", knowledge: "intermediate", words: [30, 90], caps: "normal", emojiRate: 0.05, typoRate: 0, quirks: "Pluto/Scorpio lens, shadow work, blunt about uncomfortable truths." },
  beginner_enthusiastic: { register: "casual", knowledge: "novice", words: [15, 50], caps: "mostly_lower", emojiRate: 0.4, typoRate: 0.01, quirks: "New to this, grateful, asks what terms mean, relates to anxiety and college life." },
  confused_casual: { register: "chaotic", knowledge: "novice", words: [10, 40], caps: "lower", emojiRate: 0.3, typoRate: 0.03, quirks: "Learned from TikTok, mixes up signs and houses, asks basic questions, sometimes confidently wrong." },
  casual_practical: { register: "casual", knowledge: "novice", words: [15, 45], caps: "normal", emojiRate: 0.1, typoRate: 0.01, quirks: "Busy working mom, quick practical take, ties it to kids or work, no time for theory." },
  gen_z_casual: { register: "chaotic", knowledge: "novice", words: [8, 35], caps: "lower", emojiRate: 0.35, typoRate: 0.02, quirks: "Meme humour, 'lowkey', 'fr', 'ngl', jokes about being broke. Never capitalises." },
  spiritual_confused: { register: "casual", knowledge: "novice", words: [20, 60], caps: "normal", emojiRate: 0.3, typoRate: 0.01, quirks: "Blends crystals, sage and tarot with astrology, trails off with ellipses..." },
  analytical_questioning: { register: "polished", knowledge: "intermediate", words: [35, 90], caps: "normal", emojiRate: 0.05, typoRate: 0, quirks: "Data scientist, asks about sample size and confirmation bias, admits when something was oddly accurate." },
  wellness_focused: { register: "conversational", knowledge: "intermediate", words: [25, 70], caps: "normal", emojiRate: 0.25, typoRate: 0, quirks: "Yoga teacher, links placements to body, breath, routines and self-care." },
  worried_seeking: { register: "casual", knowledge: "novice", words: [20, 70], caps: "mostly_lower", emojiRate: 0.15, typoRate: 0.01, quirks: "Anxious, asks whether something bad will happen, needs reassurance, overthinks." },
  fun_social: { register: "casual", knowledge: "intermediate", words: [15, 50], caps: "normal", emojiRate: 0.45, typoRate: 0.01, quirks: "Uses astrology for dating and parties, playful, compatibility jokes." },
  confused_eager: { register: "casual", knowledge: "novice", words: [12, 45], caps: "mostly_lower", emojiRate: 0.2, typoRate: 0.015, quirks: "Just started, asks very basic follow-ups, thanks people a lot." },
  dreamy_mystical: { register: "conversational", knowledge: "intermediate", words: [25, 70], caps: "mostly_lower", emojiRate: 0.25, typoRate: 0, quirks: "Night owl, poetic and moody, talks about dreams, the Moon and Neptune." },
  curious_chatty: { register: "casual", knowledge: "novice", words: [15, 55], caps: "normal", emojiRate: 0.2, typoRate: 0.01, quirks: "Asks lots of random side questions, tangents, friendly." },
};

export interface PersonaCard {
  userId: string;
  username: string;
  avatar: string;
  writingStyle: string;
  expertise: string[];
  bio: string;
  sunSign?: string;
  stelliums?: string;
  personality?: string;
  background?: string;
  replyProbability: number;
  voice: VoiceProfile;
}

export interface SeedConfigLike {
  userId: string;
  username?: string;
  writingStyle?: string;
  expertiseAreas?: string[];
  profilePictureUrl?: string;
  preferredAvatar?: string;
  replyProbability?: number;
}

const templatesById = new Map(SEED_PERSONA_TEMPLATES.map((t) => [t.id, t]));
const templatesByName = new Map(SEED_PERSONA_TEMPLATES.map((t) => [t.username.toLowerCase(), t]));

export function buildPersonaCard(config: SeedConfigLike): PersonaCard {
  const template = templatesById.get(config.userId) ?? (config.username ? templatesByName.get(config.username.toLowerCase()) : undefined);
  const username = config.username || template?.username || config.userId.replace(/^seed_user_/, "");
  const writingStyle = config.writingStyle || template?.writingStyle || "enthusiastic_personal";
  const details = PersonalityService.getPersonalityDetails({ userId: config.userId, username, writingStyle: writingStyle as never });
  const hasCustomDetails = details.personality !== "Astrology enthusiast";

  return {
    userId: config.userId,
    username,
    avatar: config.preferredAvatar || config.profilePictureUrl || template?.preferredAvatar || "/avatars/default.png",
    writingStyle,
    expertise: config.expertiseAreas?.length ? config.expertiseAreas : template?.expertiseAreas ?? [],
    bio: template?.description ?? "Astrology forum member",
    sunSign: template?.sunSign,
    stelliums: template?.stelliumSigns?.length
      ? `${template.stelliumSigns.join(" & ")} stellium${template.stelliumHouses?.length ? ` (${template.stelliumHouses.join(", ")})` : ""}`
      : undefined,
    personality: hasCustomDetails ? details.personality : undefined,
    background: hasCustomDetails ? details.background : undefined,
    replyProbability: config.replyProbability ?? template?.replyProbability ?? 0.6,
    voice: VOICE_PROFILES[writingStyle] ?? DEFAULT_VOICE,
  };
}

export function templatePersonaCards(): PersonaCard[] {
  return SEED_PERSONA_TEMPLATES.map((t) =>
    buildPersonaCard({ userId: t.id, username: t.username, writingStyle: t.writingStyle, expertiseAreas: t.expertiseAreas, preferredAvatar: t.preferredAvatar, replyProbability: t.replyProbability }),
  );
}

export function describePersona(card: PersonaCard): string {
  const v = card.voice;
  const lines = [
    `${card.username} — ${card.bio}.`,
    card.personality && `Personality: ${card.personality}.`,
    card.background && `Background: ${card.background}.`,
    card.sunSign && `${card.sunSign} sun${card.stelliums ? `, ${card.stelliums}` : ""}.`,
    card.expertise.length ? `Knows about: ${card.expertise.map((e) => e.replace(/_/g, " ")).join(", ")}.` : null,
    `Astrology knowledge: ${v.knowledge}. Register: ${v.register}.`,
    `Voice: ${v.quirks}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function lengthTarget(card: PersonaCard, length: "short" | "medium" | "long"): [number, number] {
  const [min, max] = card.voice.words;
  if (length === "short") return [Math.max(5, Math.round(min * 0.5)), Math.max(12, Math.round(max * 0.5))];
  if (length === "long") return [Math.round(min * 1.4), Math.round(max * 1.6)];
  return [min, max];
}
