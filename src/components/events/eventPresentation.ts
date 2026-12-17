/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ChipColor } from "@/components/base/badges/chip";
import type { AstrologicalEvent } from "@/types/events";

export function eventTypeColor(type: AstrologicalEvent["type"]): ChipColor {
  if (type === "benefic") return "lime";
  if (type === "challenging") return "rose";
  return "soft";
}

export function eventScoreColor(score: number): ChipColor {
  if (score >= 8) return "lime";
  if (score >= 6) return "blue";
  if (score >= 4) return "yellow";
  return "rose";
}
