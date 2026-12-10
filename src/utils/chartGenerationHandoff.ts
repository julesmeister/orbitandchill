/* eslint-disable @typescript-eslint/no-unused-vars */
import type { NatalChartData } from "@/types/chart";
import type { BirthData } from "@/types/user";

interface PendingChartGeneration {
  userId: string;
  birthData: BirthData;
  result: Promise<NatalChartData | null>;
}

let pending: PendingChartGeneration | null = null;

export function setPendingChartGeneration(generation: PendingChartGeneration): void {
  pending = generation;
}

export function takePendingChartGeneration(userId: string, birthData: BirthData): Promise<NatalChartData | null> | null {
  const generation = pending;
  pending = null;
  if (!generation || generation.userId !== userId) return null;
  const saved = generation.birthData;
  if (
    saved.dateOfBirth !== birthData.dateOfBirth ||
    saved.timeOfBirth !== birthData.timeOfBirth ||
    saved.locationOfBirth !== birthData.locationOfBirth ||
    !saved.coordinates.lat || !saved.coordinates.lon ||
    !birthData.coordinates.lat || !birthData.coordinates.lon ||
    Number(saved.coordinates.lat) !== Number(birthData.coordinates.lat) ||
    Number(saved.coordinates.lon) !== Number(birthData.coordinates.lon)
  ) return null;
  return generation.result;
}
