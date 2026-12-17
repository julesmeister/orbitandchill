/**
 * The account owner's current chart, shared across pages (architecture batch 5).
 * Pure helpers; the store lives in src/store/ownerChartStore.ts. Covered by ownerChart.test.ts.
 *
 * Invariants:
 *  1. Only a chart generated for the OWNER subject is ever published.
 *  2. A published chart is only returned while it matches the owner's CURRENT birth data
 *     and the same signed-in user. Editing birth data or switching account hides it.
 */

export interface BirthLike {
  dateOfBirth: string;
  timeOfBirth: string;
  coordinates: { lat: string; lon: string };
}

export interface OwnerChartEntry<C> {
  userId: string;
  fingerprint: string;
  chart: C;
}

function coord(value: string | number | undefined | null): string {
  const n = Number(value);
  return isFinite(n) && String(value ?? '').trim() !== '' ? (Math.round(n * 1e6) / 1e6).toString() : '';
}

/** Stable identity of birth data, or null when it is incomplete. */
export function birthFingerprint(b?: BirthLike | null): string | null {
  if (!b || !b.dateOfBirth || !b.timeOfBirth || !b.coordinates) return null;
  const lat = coord(b.coordinates.lat);
  const lon = coord(b.coordinates.lon);
  if (!lat || !lon) return null;
  return [b.dateOfBirth, b.timeOfBirth, lat, lon].join('|');
}

export function shouldPublishOwnerChart(
  isOwnerSubject: boolean,
  ownerBirth: BirthLike | null | undefined,
  generatedBirth: BirthLike | null | undefined
): boolean {
  if (!isOwnerSubject) return false;
  const owner = birthFingerprint(ownerBirth);
  return owner !== null && owner === birthFingerprint(generatedBirth);
}

export function ownerChartFor<C>(
  entry: OwnerChartEntry<C> | null,
  userId: string | null | undefined,
  ownerBirth: BirthLike | null | undefined
): C | null {
  if (!entry || !userId || entry.userId !== userId) return null;
  const current = birthFingerprint(ownerBirth);
  return current !== null && current === entry.fingerprint ? entry.chart : null;
}
