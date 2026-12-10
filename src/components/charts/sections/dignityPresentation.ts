/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ChipColor } from "@/components/base/badges/chip";

export const dignityBadges: Partial<Record<string, { label: string; color: ChipColor; icon: string }>> = {
  rulership: { label: "Ruler", color: "lime", icon: "👑" },
  exaltation: { label: "Exalted", color: "purple", icon: "⚡" },
  detriment: { label: "Detriment", color: "yellow", icon: "⚠️" },
  fall: { label: "Fall", color: "rose", icon: "📉" },
};
