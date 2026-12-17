/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useCallback } from 'react';
import { create } from 'zustand';
import { Person, PersonFormData } from '../types/people';
import { useUserStore } from '../store/userStore';
import { mergeFetchedPeople, reconcileSelection, settledIds } from '../lib/chart-session/peopleSync';

export interface UsePeopleAPIReturn {
  people: Person[];
  isLoading: boolean;
  error: string | null;
  selectedPersonId: string | null;
  selectedPerson: Person | null;
  defaultPerson: Person | null;

  // Actions
  loadPeople: () => Promise<void>;
  addPerson: (personData: PersonFormData) => Promise<Person>;
  updatePerson: (personId: string, updates: Partial<PersonFormData>) => Promise<void>;
  deletePerson: (personId: string) => Promise<void>;
  setSelectedPerson: (personId: string | null) => void;
  setDefaultPerson: (personId: string) => Promise<void>;

  // Utility
  getPersonById: (personId: string) => Person | null;
}

/**
 * ONE shared people state for the whole app (architecture batch 1).
 * - Server fetches are merged, never blindly replaced: a fetch that started before
 *   a create/delete cannot drop the new person or resurrect a deleted one.
 * - The selection survives fetches and page reloads (sessionStorage, per owner).
 */
interface SharedPeopleState {
  ownerId: string | null;
  people: Person[];
  selectedPersonId: string | null;
  loadedUserId: string | null;
  isLoading: boolean;
  error: string | null;
  isAutoAdding: boolean;
}

const usePeopleState = create<SharedPeopleState>(() => ({
  ownerId: null,
  people: [],
  selectedPersonId: null,
  loadedUserId: null,
  isLoading: false,
  error: null,
  isAutoAdding: false,
}));

const loadRequests = new Map<string, Promise<void>>();
const autoAddRequests = new Map<string, Promise<void>>();
const pendingCreated = new Set<string>();
const pendingDeleted = new Set<string>();

const SELECTION_KEY_PREFIX = 'orbitandchill:selected-person:';

function readStoredSelection(userId: string): string | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(SELECTION_KEY_PREFIX + userId);
  } catch {
    return null;
  }
}

function writeStoredSelection(userId: string | null, personId: string | null): void {
  try {
    if (typeof window === 'undefined' || !userId) return;
    if (personId && personId.indexOf('shared_') !== 0) {
      window.sessionStorage.setItem(SELECTION_KEY_PREFIX + userId, personId);
    } else {
      window.sessionStorage.removeItem(SELECTION_KEY_PREFIX + userId);
    }
  } catch {
    // Storage unavailable; the selection just won't survive a reload.
  }
}

function selectPerson(personId: string | null): void {
  usePeopleState.setState({ selectedPersonId: personId });
  writeStoredSelection(usePeopleState.getState().ownerId, personId);
}

function toPerson(raw: any): Person {
  return { ...raw, createdAt: new Date(raw.createdAt), updatedAt: new Date(raw.updatedAt) };
}

function isCurrentOwner(userId: string): boolean {
  return usePeopleState.getState().ownerId === userId;
}

/** Switch the shared state to a new owner, clearing the previous user's people. */
function claimOwner(userId: string | null): void {
  const state = usePeopleState.getState();
  if (state.ownerId === userId) return;
  pendingCreated.clear();
  pendingDeleted.clear();
  usePeopleState.setState({
    ownerId: userId,
    people: [],
    selectedPersonId: userId ? readStoredSelection(userId) : null,
    loadedUserId: null,
    isLoading: false,
    error: null,
    isAutoAdding: false,
  });
}

async function fetchPeople(userId: string): Promise<void> {
  const existing = loadRequests.get(userId);
  if (existing) return existing;

  const request = (async () => {
    usePeopleState.setState({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/people?userId=${encodeURIComponent(userId)}`, { cache: 'no-store' });
      const result = await response.json();
      if (!isCurrentOwner(userId)) return;
      if (response.ok && result.success && Array.isArray(result.people)) {
        const fetched: Person[] = result.people
          .filter((p: any) => p && p.createdAt && p.updatedAt)
          .map(toPerson);
        const pending = { created: pendingCreated, deleted: pendingDeleted };
        const state = usePeopleState.getState();
        const people = mergeFetchedPeople(fetched, state.people, pending);
        const settled = settledIds(fetched, pending);
        settled.created.forEach(id => pendingCreated.delete(id));
        settled.deleted.forEach(id => pendingDeleted.delete(id));
        const selectedPersonId = reconcileSelection(state.selectedPersonId, people);
        usePeopleState.setState({ people, loadedUserId: userId, selectedPersonId });
        if (selectedPersonId !== state.selectedPersonId) writeStoredSelection(userId, selectedPersonId);
      } else {
        usePeopleState.setState({ loadedUserId: null, error: result.error || 'Failed to load people' });
      }
    } catch (err) {
      if (isCurrentOwner(userId)) usePeopleState.setState({ loadedUserId: null, error: 'Network error occurred' });
    } finally {
      if (isCurrentOwner(userId)) usePeopleState.setState({ isLoading: false });
    }
  })();

  loadRequests.set(userId, request);
  const clear = () => {
    if (loadRequests.get(userId) === request) loadRequests.delete(userId);
  };
  request.then(clear, clear);
  return request;
}

export const usePeopleAPI = (): UsePeopleAPIReturn => {
  const { user } = useUserStore();
  const userId = user?.id || null;

  const ownerId = usePeopleState(s => s.ownerId);
  const allPeople = usePeopleState(s => s.people);
  const selectedPersonId = usePeopleState(s => s.selectedPersonId);
  const loadedUserId = usePeopleState(s => s.loadedUserId);
  const isLoading = usePeopleState(s => s.isLoading);
  const error = usePeopleState(s => s.error);
  const isAutoAdding = usePeopleState(s => s.isAutoAdding);

  // Never expose another user's people during an account switch.
  const people = ownerId === userId ? allPeople : [];
  const defaultPerson = people.find(p => p.isDefault && p.userId === userId) || null;
  const selectedPerson = selectedPersonId ? people.find(p => p.id === selectedPersonId) || null : null;

  const loadPeople = useCallback(async () => {
    if (!userId) {
      claimOwner(null);
      return;
    }
    claimOwner(userId);
    await fetchPeople(userId);
  }, [userId]);

  const addPerson = useCallback(async (personData: PersonFormData): Promise<Person> => {
    if (!userId) {
      console.error('addPerson failed: No user found');
      throw new Error('No user found');
    }
    claimOwner(userId);
    usePeopleState.setState({ error: null });

    const response = await fetch('/api/people', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...personData }),
    });
    const result = await response.json().catch(() => ({}));

    if (!result.success || !result.person) {
      const message = result.error || `Failed to add person (HTTP ${response.status})`;
      console.error('addPerson error:', message);
      if (isCurrentOwner(userId)) usePeopleState.setState({ error: message });
      throw new Error(message);
    }

    const newPerson = toPerson(result.person);
    if (isCurrentOwner(userId)) {
      pendingCreated.add(newPerson.id);
      pendingDeleted.delete(newPerson.id);
      usePeopleState.setState(state => {
        const others = state.people.filter(p => p.id !== newPerson.id);
        const people = newPerson.isDefault
          ? [...others.map(p => ({ ...p, isDefault: false })), newPerson]
          : [...others, newPerson];
        return { people };
      });
      // The new person becomes the selection everywhere (selector, chart page, chart hook).
      selectPerson(newPerson.id);
    }
    return newPerson;
  }, [userId]);

  const updatePerson = useCallback(async (personId: string, updates: Partial<PersonFormData>) => {
    if (!userId) throw new Error('No user found');
    usePeopleState.setState({ error: null });

    const response = await fetch('/api/people', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personId, userId, updates }),
    });
    const result = await response.json().catch(() => ({}));
    if (!result.success) {
      const message = result.error || 'Failed to update person';
      if (isCurrentOwner(userId)) usePeopleState.setState({ error: message });
      throw new Error(message);
    }

    if (isCurrentOwner(userId)) {
      usePeopleState.setState(state => ({
        people: state.people.map(p => {
          if (p.id === personId) return { ...p, ...updates, updatedAt: new Date() } as Person;
          if (updates.isDefault && p.isDefault) return { ...p, isDefault: false };
          return p;
        }),
      }));
    }
  }, [userId]);

  const deletePerson = useCallback(async (personId: string) => {
    if (!userId) throw new Error('No user found');
    usePeopleState.setState({ error: null });

    const response = await fetch(`/api/people/${personId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    const result = await response.json().catch(() => ({}));
    if (!result.success) {
      const message = result.error || 'Failed to delete person';
      console.error('DELETE failed:', message);
      if (isCurrentOwner(userId)) usePeopleState.setState({ error: message });
      throw new Error(message);
    }

    if (isCurrentOwner(userId)) {
      pendingDeleted.add(personId);
      pendingCreated.delete(personId);
      const wasSelected = usePeopleState.getState().selectedPersonId === personId;
      usePeopleState.setState(state => ({
        people: state.people.filter(p => p.id !== personId),
      }));
      if (wasSelected) selectPerson(null);
    }
  }, [userId]);

  const setSelectedPerson = useCallback((personId: string | null) => {
    selectPerson(personId);
  }, []);

  const setDefaultPerson = useCallback(async (personId: string) => {
    await updatePerson(personId, { isDefault: true });
  }, [updatePerson]);

  const getPersonById = useCallback((personId: string) => {
    return people.find(p => p.id === personId) || null;
  }, [people]);

  // Load once per user - mounting another component no longer resets the list or selection.
  useEffect(() => {
    if (!userId) {
      claimOwner(null);
      return;
    }
    claimOwner(userId);
    const state = usePeopleState.getState();
    if (state.loadedUserId !== userId && !loadRequests.has(userId)) {
      void fetchPeople(userId);
    }
  }, [userId]);

  // Auto-add the user as their own default person when they have birth data but no people.
  useEffect(() => {
    const autoAddUser = async () => {
      if (!user?.id || loadedUserId !== user.id || !user.birthData || !user.username || isLoading || isAutoAdding || error) {
        return;
      }
      if (user.id.length < 10) return;
      if (user.username === 'Orbit Chill' && user.email === 'orbitandchill@gmail.com') return;
      const b = user.birthData;
      if (!b.dateOfBirth || !b.timeOfBirth || !b.locationOfBirth || !b.coordinates?.lat || !b.coordinates?.lon) return;
      if (people.length > 0) return;

      const ownerUserId = user.id;
      // Auto-adding the owner must not steal a selection the user already made.
      const selectionBefore = usePeopleState.getState().selectedPersonId;
      usePeopleState.setState({ isAutoAdding: true });
      try {
        let request = autoAddRequests.get(ownerUserId);
        if (!request) {
          request = (async () => {
            const response = await fetch(`/api/people?userId=${encodeURIComponent(ownerUserId)}`, { cache: 'no-store' });
            const result = await response.json();
            if (!response.ok || !result.success || !Array.isArray(result.people)) {
              throw new Error(result.error || 'Failed to verify saved people');
            }
            if (useUserStore.getState().user?.id !== ownerUserId) throw new Error('User changed while verifying saved people');
            if (result.people.length === 0) {
              await addPerson({
                name: user.username,
                relationship: 'self',
                birthData: b,
                isDefault: true,
                notes: 'Your personal birth data',
              });
              if (isCurrentOwner(ownerUserId)) selectPerson(selectionBefore);
            }
          })();
          autoAddRequests.set(ownerUserId, request);
          const clear = () => {
            if (autoAddRequests.get(ownerUserId) === request) autoAddRequests.delete(ownerUserId);
          };
          void request.then(clear, clear);
        }
        await request;
        usePeopleState.setState({ loadedUserId: null });
        await fetchPeople(ownerUserId);
      } catch (err) {
        console.error('autoAddUser failed:', err);
        const message = err instanceof Error ? err.message : '';
        if (message.includes('UNIQUE constraint') || message.includes('already exists') || message.includes('409')) {
          usePeopleState.setState({ loadedUserId: null });
          await fetchPeople(ownerUserId);
        } else if (isCurrentOwner(ownerUserId)) {
          usePeopleState.setState({ error: message || 'Failed to add your saved person' });
        }
      } finally {
        usePeopleState.setState({ isAutoAdding: false });
      }
    };

    const timeoutId = setTimeout(() => {
      if (user?.id && !isLoading) void autoAddUser();
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [user?.id, user?.birthData, user?.username, user?.email, people.length, isLoading, isAutoAdding, loadedUserId, error, addPerson]);

  return {
    people,
    isLoading,
    error,
    selectedPersonId,
    selectedPerson,
    defaultPerson,
    loadPeople,
    addPerson,
    updatePerson,
    deletePerson,
    setSelectedPerson,
    setDefaultPerson,
    getPersonById,
  };
};
