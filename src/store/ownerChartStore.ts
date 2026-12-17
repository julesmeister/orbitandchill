import { create } from 'zustand';
import type { NatalChartData } from '@/types/chart';
import { birthFingerprint } from '@/lib/chart-session/ownerChart';
import type { BirthLike, OwnerChartEntry } from '@/lib/chart-session/ownerChart';

/**
 * Holds the account owner's latest chart so the home preview, discussion attachments
 * and embedded charts all see the same owner chart as the chart page (architecture batch 5).
 * In memory only: it never survives a reload, so it can never be stale across sessions.
 */
interface OwnerChartState {
  entry: OwnerChartEntry<NatalChartData> | null;
  publish: (userId: string, birth: BirthLike, chart: NatalChartData) => void;
  clear: () => void;
}

export const useOwnerChartStore = create<OwnerChartState>((set) => ({
  entry: null,
  publish: (userId, birth, chart) => {
    const fingerprint = birthFingerprint(birth);
    if (!fingerprint) return;
    set({ entry: { userId, fingerprint, chart } });
  },
  clear: () => set({ entry: null }),
}));
