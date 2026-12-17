import type { BirthData } from '../../types/user';
import type { Person } from '../../types/people';

/**
 * Chart subject resolution - the ONE place that decides whose chart is shown.
 * Pure functions only: no React, no stores, no network. Covered by subject.test.ts.
 *
 * Invariants:
 *  1. An explicitly selected non-owner person is always the subject.
 *  2. A selected person with incomplete birth data yields NO subject;
 *     we never silently fall back to the account owner's chart.
 *  3. The owner's own entry (relationship 'self' + isDefault) uses the
 *     account profile birth data, which is the owner's source of truth.
 */

export type ChartSubjectKind = 'owner' | 'person' | 'shared';

export interface ChartSubject {
  kind: ChartSubjectKind;
  personId: string | null;
  name: string;
  birthData: BirthData;
}

export interface OwnerSnapshot {
  id: string;
  username?: string | null;
  birthData?: BirthData | null;
}

export interface ResolveSubjectInput {
  owner: OwnerSnapshot | null;
  selected: Person | null;
  defaultPerson: Person | null;
}

export function hasCompleteBirthData(b?: BirthData | null): b is BirthData {
  if (!b || !b.dateOfBirth || !b.timeOfBirth) return false;
  const hasCoords = Boolean(b.coordinates && b.coordinates.lat && b.coordinates.lon);
  return hasCoords || Boolean(b.locationOfBirth);
}

export function isOwnerPerson(p?: Person | null): boolean {
  return Boolean(p && p.relationship === 'self' && p.isDefault);
}

export function isSharedPersonId(id?: string | null): boolean {
  return Boolean(id && id.indexOf('shared_') === 0);
}

function cleanName(value: string | null | undefined, fallback: string): string {
  const name = (value || '').trim();
  return name || fallback;
}

export function resolveChartSubject(input: ResolveSubjectInput): ChartSubject | null {
  const { owner, selected, defaultPerson } = input;
  if (!owner || !owner.id) return null;

  if (selected && !isOwnerPerson(selected)) {
    if (!hasCompleteBirthData(selected.birthData)) return null;
    return {
      kind: isSharedPersonId(selected.id) ? 'shared' : 'person',
      personId: selected.id,
      name: cleanName(selected.name, 'Natal Chart'),
      birthData: selected.birthData,
    };
  }

  const ownerEntry = selected || (defaultPerson && isOwnerPerson(defaultPerson) ? defaultPerson : null);
  const birthData = hasCompleteBirthData(owner.birthData)
    ? owner.birthData
    : (ownerEntry && hasCompleteBirthData(ownerEntry.birthData) ? ownerEntry.birthData : null);
  if (!birthData) return null;

  return {
    kind: 'owner',
    personId: ownerEntry ? ownerEntry.id : null,
    name: cleanName(ownerEntry ? ownerEntry.name : null, cleanName(owner.username, 'Natal Chart')),
    birthData,
  };
}

function normalizeCoordinate(value: string | number | undefined | null): number {
  const n = Number(value);
  return isFinite(n) ? Math.round(n * 1e6) / 1e6 : 0;
}

/** Stable identity for "this subject with this birth data". Equal keys => same chart. */
export function chartSubjectKey(ownerId: string, subject: ChartSubject): string {
  const b = subject.birthData;
  return JSON.stringify([
    ownerId,
    subject.kind,
    subject.personId || 'owner',
    subject.name,
    b.dateOfBirth,
    b.timeOfBirth,
    (b.locationOfBirth || '').trim(),
    normalizeCoordinate(b.coordinates ? b.coordinates.lat : null),
    normalizeCoordinate(b.coordinates ? b.coordinates.lon : null),
  ]);
}
