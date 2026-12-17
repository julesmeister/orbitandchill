/**
 * Which saved person represents the account owner (architecture batch 3).
 * Pure helper used by the "Me" form path. Covered by ownerSelection.test.ts.
 */

export interface OwnerCandidate {
  id: string;
  relationship: string;
  isDefault?: boolean;
}

/** The owner's default 'self' entry, else any 'self' entry, else null (use the account profile). */
export function ownerPersonId(people: ReadonlyArray<OwnerCandidate>): string | null {
  let fallback: string | null = null;
  for (const person of people) {
    if (person.relationship !== 'self') continue;
    if (person.isDefault) return person.id;
    if (fallback === null) fallback = person.id;
  }
  return fallback;
}
