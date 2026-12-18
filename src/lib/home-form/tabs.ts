/**
 * Home natal-form tabs: [Someone else] [Me] [saved people by first name].
 * Pure helpers, no React. Covered by tabs.test.ts.
 *
 * - "Someone else" is always the first tab and holds an empty draft for a new person.
 * - "Me" is the account owner and can't be removed.
 * - Every other tab is a saved person (not the owner's own "self" entry),
 *   labelled by first name, oldest first so new people are added at the end.
 */

export const NEW_TAB = 'other';
export const ME_TAB = 'self';
export const PERSON_TAB_PREFIX = 'person:';
const MAX_LABEL = 18;

export interface TabPersonLike {
  id: string;
  name?: string | null;
  relationship?: string | null;
  createdAt?: Date | string | number | null;
}

export interface PersonTab {
  key: string;
  personId: string;
  label: string;
  fullName: string;
}

export function personTabKey(personId: string): string {
  return PERSON_TAB_PREFIX + personId;
}

export function personIdFromTab(key: string | null | undefined): string | null {
  if (!key || key.indexOf(PERSON_TAB_PREFIX) !== 0) return null;
  const id = key.slice(PERSON_TAB_PREFIX.length).trim();
  return id ? id : null;
}

export function tabStorageKey(userId: string): string {
  return 'orbitandchill:home-form-tab:' + userId;
}

function words(name: string | null | undefined): string[] {
  return (name || '').trim().split(/\s+/).filter(Boolean);
}

function clip(label: string): string {
  return label.length > MAX_LABEL ? label.slice(0, MAX_LABEL - 1) + '\u2026' : label;
}

function time(value: TabPersonLike['createdAt']): number {
  if (value === null || value === undefined) return 0;
  const n = new Date(value).getTime();
  return isFinite(n) ? n : 0;
}

export function savedPersonTabs(people: ReadonlyArray<TabPersonLike>): PersonTab[] {
  const list = people
    .map((person, index) => ({ person, index }))
    .filter(({ person }) => person && person.id && person.relationship !== 'self')
    .sort((a, b) => (time(a.person.createdAt) - time(b.person.createdAt)) || (a.index - b.index));

  const firstCounts = new Map<string, number>();
  for (const { person } of list) {
    const first = (words(person.name)[0] || '').toLowerCase();
    firstCounts.set(first, (firstCounts.get(first) || 0) + 1);
  }

  const used = new Map<string, number>();
  return list.map(({ person }) => {
    const parts = words(person.name);
    const fullName = parts.join(' ') || 'Unnamed';
    const first = parts[0] || 'Unnamed';
    let label = first;
    if ((firstCounts.get(first.toLowerCase()) || 0) > 1 && parts.length > 1) {
      label = first + ' ' + parts[parts.length - 1].charAt(0).toUpperCase() + '.';
    }
    label = clip(label);
    const seen = used.get(label.toLowerCase()) || 0;
    used.set(label.toLowerCase(), seen + 1);
    if (seen > 0) label = label + ' ' + (seen + 1);
    return { key: personTabKey(person.id), personId: person.id, label, fullName };
  });
}
