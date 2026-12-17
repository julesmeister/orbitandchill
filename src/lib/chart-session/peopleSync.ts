/**
 * Pure helpers that keep the shared people list consistent when server
 * fetches race with local creates and deletes. Covered by peopleSync.test.ts.
 *
 * The bug this prevents: a GET /api/people that started BEFORE a person was
 * created resolves AFTER it, replaces the list without the new person, and
 * the selection is cleared - so the chart falls back to the account owner.
 */

export interface Identified {
  id: string;
}

export interface PendingChanges {
  created: ReadonlySet<string>;
  deleted: ReadonlySet<string>;
}

/** Server list wins, except locally created people survive and deleted ones stay gone. */
export function mergeFetchedPeople<T extends Identified>(fetched: T[], current: T[], pending: PendingChanges): T[] {
  const result: T[] = [];
  const seen = new Set<string>();
  for (const person of fetched) {
    if (pending.deleted.has(person.id) || seen.has(person.id)) continue;
    seen.add(person.id);
    result.push(person);
  }
  for (const person of current) {
    if (seen.has(person.id) || !pending.created.has(person.id)) continue;
    seen.add(person.id);
    result.push(person);
  }
  return result;
}

/** Keep the selection when it still exists (or is a shared chart); otherwise clear it. */
export function reconcileSelection(selectedId: string | null, people: Identified[]): string | null {
  if (!selectedId) return null;
  if (selectedId.indexOf('shared_') === 0) return selectedId;
  for (const person of people) {
    if (person.id === selectedId) return selectedId;
  }
  return null;
}

/** IDs that the server now confirms no longer need protecting. */
export function settledIds(fetched: Identified[], pending: PendingChanges): { created: string[]; deleted: string[] } {
  const fetchedIds = new Set(fetched.map(p => p.id));
  const created: string[] = [];
  const deleted: string[] = [];
  pending.created.forEach(id => { if (fetchedIds.has(id)) created.push(id); });
  pending.deleted.forEach(id => { if (!fetchedIds.has(id)) deleted.push(id); });
  return { created, deleted };
}
