import type { Person } from '../../types/people';
import type { BirthData } from '../../types/user';
import { isOwnerPerson, hasCompleteBirthData } from './subject';

/**
 * The person that side actions (Edit Data, Astrocartography, Share) act on
 * (architecture batch 6). Mirrors resolveChartSubject so these actions always
 * target the same person the chart shows. Covered by profilePerson.test.ts.
 *
 * Rules:
 *  1. The chart's person, else the explicit selection.
 *  2. Otherwise the OWNER: their own default entry, else a stand-in built from the
 *     account profile. Never an arbitrary friend (no people[0], no friend marked default).
 *  3. The owner's own entry uses the account birth data, like the chart does.
 */

export const OWNER_PROFILE_PREFIX = 'owner_';

export interface ProfileOwner {
  id: string;
  username?: string | null;
  birthData?: BirthData | null;
}

export interface ActivePersonInput {
  chartPerson?: Person | null;
  selected?: Person | null;
  people: ReadonlyArray<Person>;
  owner: ProfileOwner | null;
}

export function isOwnerProfileId(id?: string | null): boolean {
  return Boolean(id && id.indexOf(OWNER_PROFILE_PREFIX) === 0);
}

/** A stand-in Person for the account owner when they have no saved "self" entry. */
export function ownerProfilePerson(owner: ProfileOwner | null): Person | null {
  if (!owner || !owner.id || !hasCompleteBirthData(owner.birthData)) return null;
  const epoch = new Date(0);
  return {
    id: OWNER_PROFILE_PREFIX + owner.id,
    userId: owner.id,
    name: (owner.username || '').trim() || 'You',
    relationship: 'self',
    birthData: owner.birthData,
    isDefault: true,
    createdAt: epoch,
    updatedAt: epoch,
  };
}

function withOwnerBirthData(person: Person, owner: ProfileOwner | null): Person {
  if (!isOwnerPerson(person) || !owner || !hasCompleteBirthData(owner.birthData)) return person;
  return { ...person, birthData: owner.birthData };
}

export function pickActivePerson(input: ActivePersonInput): Person | null {
  const explicit = input.chartPerson || input.selected || null;
  if (explicit) return withOwnerBirthData(explicit, input.owner);
  for (const person of input.people) {
    if (isOwnerPerson(person)) return withOwnerBirthData(person, input.owner);
  }
  return ownerProfilePerson(input.owner);
}
