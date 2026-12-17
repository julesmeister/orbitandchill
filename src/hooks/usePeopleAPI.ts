/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback, useRef } from 'react';
import { Person, PersonFormData } from '../types/people';
import { useUserStore } from '../store/userStore';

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

const autoAddRequests = new Map<string, Promise<void>>();

export const usePeopleAPI = (): UsePeopleAPIReturn => {
  const { user } = useUserStore();
  const [people, setPeople] = useState<Person[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [isAutoAdding, setIsAutoAdding] = useState(false); // Prevent concurrent auto-add attempts
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const currentUserId = useRef(user?.id);
  currentUserId.current = user?.id;
  
  
  // Computed values - CRITICAL FIX: Only find default person for current user
  const defaultPerson = people.find(p => p.isDefault && p.userId === user?.id) || null;
  const selectedPerson = selectedPersonId ? people.find(p => p.id === selectedPersonId) || null : null;
  
  // Load people from API
  const loadPeople = useCallback(async () => {
    if (!user?.id) {
      setPeople([]);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/people?userId=${user.id}`);
      const result = await response.json();
      
      if (response.ok && result.success && result.people) {
        // Convert date strings back to Date objects, with validation
        const convertedPeople = result.people
          .filter((person: any) => person && person.createdAt && person.updatedAt)
          .map((person: any) => ({
            ...person,
            createdAt: new Date(person.createdAt),
            updatedAt: new Date(person.updatedAt),
          }));

        if (currentUserId.current !== user.id) return;
        setPeople(convertedPeople);
        setLoadedUserId(user.id);
      } else {
        if (currentUserId.current !== user.id) return;
        setLoadedUserId(null);
        setError(result.error || 'Failed to load people');
      }
    } catch (err) {
      if (currentUserId.current !== user.id) return;
      setLoadedUserId(null);
      setError('Network error occurred');
    } finally {
      if (currentUserId.current === user.id) setIsLoading(false);
    }
  }, [user?.id]);
  
  // Add person via API
  const addPerson = useCallback(async (personData: PersonFormData): Promise<Person> => {
    if (!user?.id) {
      console.error('addPerson failed: No user found');
      throw new Error('No user found');
    }

    setIsLoading(true);
    setError(null);

    try {
      const requestBody = {
        userId: user.id,
        ...personData,
      };

      const response = await fetch('/api/people', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (result.success && result.person) {
        const newPerson = {
          ...result.person,
          createdAt: new Date(result.person.createdAt),
          updatedAt: new Date(result.person.updatedAt),
        };

        // Update local state
        setPeople(prev => {
          // If this is the new default, clear other defaults
          const otherPeople = prev.filter(p => p.id !== newPerson.id);
          if (newPerson.isDefault) {
            return [...otherPeople.map(p => ({ ...p, isDefault: false })), newPerson];
          }
          return [...otherPeople, newPerson];
        });

        // Set as selected
        setSelectedPersonId(newPerson.id);

        return newPerson;
      } else {
        console.error('API error:', result.error || 'No person data returned');
        throw new Error(result.error || 'Failed to add person - no data returned');
      }
    } catch (err) {
      console.error('addPerson error:', err);
      setError(err instanceof Error ? err.message : 'Failed to add person');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);
  
  // Update person via API
  const updatePerson = useCallback(async (personId: string, updates: Partial<PersonFormData>) => {
    if (!user?.id) {
      throw new Error('No user found');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/people', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personId,
          userId: user.id,
          updates,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Update local state
        setPeople(prev => prev.map(p => {
          if (p.id === personId) {
            return {
              ...p,
              ...updates,
              updatedAt: new Date(),
            };
          }
          // If setting another person as default, clear this person's default
          if (updates.isDefault && p.isDefault && p.id !== personId) {
            return { ...p, isDefault: false };
          }
          return p;
        }));
        
      } else {
        throw new Error(result.error || 'Failed to update person');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update person');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);
  
  // Delete person via API
  const deletePerson = useCallback(async (personId: string) => {
    if (!user?.id) {
      throw new Error('No user found');
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/people/${personId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id }),
      });

      const result = await response.json();

      if (result.success) {
        // Update local state
        setPeople(prev => prev.filter(p => p.id !== personId));
        setSelectedPersonId(current => current === personId ? null : current);

      } else {
        console.error('DELETE failed:', result.error);
        throw new Error(result.error || 'Failed to delete person');
      }
    } catch (err) {
      console.error('deletePerson error:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete person');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);
  
  // Set default person via API
  const setDefaultPerson = useCallback(async (personId: string) => {
    await updatePerson(personId, { isDefault: true });
  }, [updatePerson]);
  
  // Utility function
  const getPersonById = useCallback((personId: string) => {
    return people.find(p => p.id === personId) || null;
  }, [people]);
  
  // Auto-load people when user changes
  useEffect(() => {
    if (user?.id) {
      setPeople([]);
      setSelectedPersonId(null);
      setLoadedUserId(null);
      loadPeople();
    } else {
      setPeople([]);
      setSelectedPersonId(null);
      setLoadedUserId(null);
    }
  }, [user?.id, loadPeople]);
  
  // Auto-add user as person if they have birth data but no people exist
  useEffect(() => {
    const autoAddUser = async () => {
      if (!user?.id || loadedUserId !== user.id || !user.birthData || !user.username || isLoading || isAutoAdding || error) {
        return;
      }
      
      // CRITICAL FIX: Only run after initial people load is complete
      // This prevents the race condition where adding a person triggers loadPeople
      // which changes people.length back to 0, triggering another autoAddUser
      if (people.length === 0 && isLoading) {
        return;
      }
      
      // Validate user has proper ID and is not corrupted/cached admin data
      if (user.id.length < 10) {
        return;
      }
      
      // Check for suspicious admin data contamination
      if (user.username === 'Orbit Chill' && user.email === 'orbitandchill@gmail.com') {
        return;
      }
      
      // Validate complete birth data
      if (!user.birthData.dateOfBirth || 
          !user.birthData.timeOfBirth || 
          !user.birthData.locationOfBirth ||
          !user.birthData.coordinates?.lat || 
          !user.birthData.coordinates?.lon) {
        return;
      }
      
      
      // Check if user already exists as a person (by birth data)
      const existingUserPerson = people.find(p => 
        p.relationship === 'self' && 
        p.birthData?.dateOfBirth === user.birthData?.dateOfBirth &&
        p.birthData?.timeOfBirth === user.birthData?.timeOfBirth &&
        p.birthData?.coordinates?.lat === user.birthData?.coordinates?.lat &&
        p.birthData?.coordinates?.lon === user.birthData?.coordinates?.lon
      );
      
      if (existingUserPerson) {
        return;
      }
      
      // Wait for people to load first and check if we need to auto-add
      // CRITICAL FIX: Only auto-add if we truly have no people AND have not found existing user person
      // Additional fix: Ensure we have completed initial load to prevent race conditions
      if (people.length === 0 && !isLoading && !isAutoAdding && user?.id) {
        setIsAutoAdding(true);
        
        try {
          const userPersonData: PersonFormData = {
            name: user.username,
            relationship: 'self',
            birthData: user.birthData,
            isDefault: true,
            notes: 'Your personal birth data',
          };
          
          let request = autoAddRequests.get(user.id);
          if (!request) {
            request = (async () => {
              const response = await fetch(`/api/people?userId=${encodeURIComponent(user.id)}`, { cache: 'no-store' });
              const result = await response.json();
              if (!response.ok || !result.success || !Array.isArray(result.people)) {
                throw new Error(result.error || 'Failed to verify saved people');
              }
              if (useUserStore.getState().user?.id !== user.id) throw new Error('User changed while verifying saved people');
              if (result.people.length === 0) await addPerson(userPersonData);
            })();
            autoAddRequests.set(user.id, request);
            const clearRequest = () => {
              if (autoAddRequests.get(user.id) === request) autoAddRequests.delete(user.id);
            };
            void request.then(clearRequest, clearRequest);
          }
          await request;
          await loadPeople();
        } catch (error) {
          console.error('autoAddUser failed:', error);
          
          // Check if this is a constraint violation or conflict error
          if (error instanceof Error && 
              (error.message.includes('UNIQUE constraint') || 
               error.message.includes('Person with this birth data already exists') ||
               error.message.includes('409'))) {
            // Don't treat this as an error - the person already exists
            // Reload people to get the existing person
            await loadPeople();
          } else {
            if (currentUserId.current === user.id) {
              setError(error instanceof Error ? error.message : 'Failed to add your saved person');
            }
          }
        } finally {
          setIsAutoAdding(false);
        }
      }
    };
    
    // Only run if we have a user and people array has been loaded (not loading)
    // CRITICAL FIX: Add debouncing to prevent rapid fire execution
    const timeoutId = setTimeout(() => {
      if (user?.id && !isLoading) {
        autoAddUser();
      }
    }, 100); // Small delay to allow state to stabilize
    
    return () => clearTimeout(timeoutId);
  }, [user?.id, user?.birthData, user?.username, people.length, isLoading, isAutoAdding, loadedUserId, error, addPerson, loadPeople]);
  
  // TEMPORARILY DISABLED: Sync defaultPerson birth data with user birth data changes
  // This was causing excessive PATCH /api/people loops
  useEffect(() => {
    // Sync logic completely disabled until data structure issues are resolved
  }, []); // Empty dependencies to prevent any triggering
  
  return {
    people,
    isLoading,
    error,
    selectedPersonId,
    selectedPerson,
    defaultPerson,
    
    // Actions
    loadPeople,
    addPerson,
    updatePerson,
    deletePerson,
    setSelectedPerson: setSelectedPersonId,
    setDefaultPerson,
    
    // Utility
    getPersonById,
  };
};