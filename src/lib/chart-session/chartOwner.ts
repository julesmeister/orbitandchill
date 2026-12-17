/**
 * Chart ownership check shared by the generate API (architecture fix 7).
 * Pure function. Covered by chartOwner.test.ts.
 *
 * A saved chart must belong to the user who asked for it.
 *  - Owner field missing (some DB/driver paths return rows without it): stamp the requester.
 *  - Owner present but different: reject, so the caller recalculates or returns a fresh chart.
 *  - Owner equal after string normalisation: accept.
 */

export type OwnerIssue = 'missing-owner' | 'mismatch' | null;

export interface OwnedChartResult<T> {
  chart: (T & { userId: string }) | null;
  issue: OwnerIssue;
  owner: string | null;
}

function readOwner(chart: Record<string, unknown>): string | null {
  const raw = chart.userId !== undefined && chart.userId !== null ? chart.userId : chart.user_id;
  if (raw === undefined || raw === null) return null;
  const text = String(raw).trim();
  return text ? text : null;
}

export function ownedChart<T extends object>(chart: T | null | undefined, requestedUserId: string): OwnedChartResult<T> {
  if (!chart) return { chart: null, issue: null, owner: null };
  const requested = String(requestedUserId).trim();
  const owner = readOwner(chart as unknown as Record<string, unknown>);
  if (owner === null) {
    return { chart: { ...chart, userId: requested }, issue: 'missing-owner', owner: null };
  }
  if (owner !== requested) {
    return { chart: null, issue: 'mismatch', owner };
  }
  return { chart: { ...chart, userId: requested }, issue: null, owner };
}
