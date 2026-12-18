/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { BirthData } from '../../types/user';
import { Person, PersonFormData } from '../../types/people';
import { useUserStore } from '../../store/userStore';
import { usePeopleAPI } from '../usePeopleAPI';
import { useStatusToast } from '../useStatusToast';
import { ownerPersonId } from '../../lib/chart-session/ownerSelection';
import { ME_TAB, NEW_TAB, personTabKey, personIdFromTab, savedPersonTabs, tabStorageKey } from '../../lib/home-form/tabs';
import type { PersonTab } from '../../lib/home-form/tabs';

/** Who a chart is for. 'self' updates the account owner; 'other' creates a separate person. */
export type ChartSubject = 'self' | 'other';

export interface FormDataOptions {
  mode?: 'user' | 'person';
  editingPerson?: Person | null;
  onPersonSaved?: (person: Person) => void;
  onSubmit?: (formData: NatalChartFormData) => void | Promise<void>;
}

export interface NatalChartFormData extends BirthData {
  name: string;
}

interface UseFormDataReturn {
  formData: NatalChartFormData;
  relationship: Person['relationship'];
  notes: string;
  isDefault: boolean;
  isSaving: boolean;
  submitError: string | null;
  subject: ChartSubject;
  /** Home tabs: NEW_TAB ('other'), ME_TAB ('self') or 'person:<id>'. */
  activeTab: string;
  personTabs: PersonTab[];
  activePersonName: string | null;

  handleInputChange: (field: keyof NatalChartFormData, value: string | { lat: string; lon: string }) => void;
  handleRelationshipChange: (value: Person['relationship']) => void;
  handleNotesChange: (value: string) => void;
  handleIsDefaultChange: (value: boolean) => void;
  handleSubjectChange: (value: ChartSubject) => void;
  handleTabChange: (key: string) => void;
  removeSavedPerson: (personId: string) => Promise<void>;
  handleSubmit: (e: React.FormEvent) => Promise<void>;

  isFormValid: boolean;
}

const EMPTY_FORM: NatalChartFormData = {
  name: '',
  dateOfBirth: '',
  timeOfBirth: '',
  locationOfBirth: '',
  coordinates: { lat: '', lon: '' },
};

// The "Someone else" tab keeps one draft for the next new person.
const OTHER_DRAFT_KEY = 'orbitandchill:someone-else-draft';

function readOtherDraft(): NatalChartFormData {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(OTHER_DRAFT_KEY) : null;
    if (!raw) return EMPTY_FORM;
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      dateOfBirth: typeof parsed.dateOfBirth === 'string' ? parsed.dateOfBirth : '',
      timeOfBirth: typeof parsed.timeOfBirth === 'string' ? parsed.timeOfBirth : '',
      locationOfBirth: typeof parsed.locationOfBirth === 'string' ? parsed.locationOfBirth : '',
      coordinates: {
        lat: parsed.coordinates && parsed.coordinates.lat ? String(parsed.coordinates.lat) : '',
        lon: parsed.coordinates && parsed.coordinates.lon ? String(parsed.coordinates.lon) : '',
      },
    };
  } catch {
    return EMPTY_FORM;
  }
}

function clearOtherDraft(): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.removeItem(OTHER_DRAFT_KEY);
  } catch {
    // Storage unavailable; nothing to clear.
  }
}

// The open home tab survives a refresh, per account.
function readStoredTab(userId: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(tabStorageKey(userId)) : null;
  } catch {
    return null;
  }
}

function writeStoredTab(userId: string | null | undefined, key: string): void {
  if (!userId) return;
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(tabStorageKey(userId), key);
  } catch {
    // Storage unavailable; the tab just won't be remembered.
  }
}

function personToForm(person: Person): NatalChartFormData {
  const b = person.birthData;
  return {
    name: person.name || '',
    dateOfBirth: b?.dateOfBirth || '',
    timeOfBirth: b?.timeOfBirth || '',
    locationOfBirth: b?.locationOfBirth || '',
    coordinates: {
      lat: b?.coordinates?.lat ? String(b.coordinates.lat) : '',
      lon: b?.coordinates?.lon ? String(b.coordinates.lon) : '',
    },
  };
}

/**
 * Unified form data hook for NatalChartForm and CompactNatalChartForm.
 * Edits are drafts until submit; nothing is written to the account profile while typing.
 */
export function useFormData({
  mode = 'user',
  editingPerson = null,
  onPersonSaved,
  onSubmit
}: FormDataOptions): UseFormDataReturn {

  const router = useRouter();
  const { user, updateBirthData } = useUserStore();
  const { people, isLoading: isPeopleLoading, addPerson, updatePerson, deletePerson, setSelectedPerson } = usePeopleAPI();
  const { showError } = useStatusToast();

  const [formData, setFormData] = useState<NatalChartFormData>(EMPTY_FORM);
  const [subject, setSubject] = useState<ChartSubject>('self');
  // Set when the "Someone else" side shows a saved person instead of the new-person draft.
  const [activePersonId, setActivePersonId] = useState<string | null>(null);
  const [relationship, setRelationship] = useState<Person['relationship']>('other');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const hasUserDataInitializedRef = useRef(false);
  const hasInitializedRef = useRef<string | null>(null);
  const restoreDoneRef = useRef(false);
  const peopleRef = useRef(people);
  peopleRef.current = people;

  const personTabs = useMemo(() => savedPersonTabs(people), [people]);
  const activeTab = subject === 'self' ? ME_TAB : activePersonId ? personTabKey(activePersonId) : NEW_TAB;
  const activePersonName = activePersonId
    ? (personTabs.find(tab => tab.personId === activePersonId)?.fullName || null)
    : null;

  const fillFromUser = useCallback((): boolean => {
    const current = useUserStore.getState().user;
    if (!current?.birthData) return false;
    setFormData({
      name: current.username || '',
      dateOfBirth: current.birthData.dateOfBirth || '',
      timeOfBirth: current.birthData.timeOfBirth || '',
      locationOfBirth: current.birthData.locationOfBirth || '',
      coordinates: current.birthData.coordinates || { lat: '', lon: '' },
    });
    return true;
  }, []);

  useEffect(() => {
    if (mode === 'user') {
      if (subject === 'self' && !hasUserDataInitializedRef.current && user?.birthData) {
        if (fillFromUser()) hasUserDataInitializedRef.current = true;
      }
    } else if (editingPerson) {
      if (hasInitializedRef.current !== editingPerson.id) {
        setFormData({
          name: editingPerson.name,
          dateOfBirth: editingPerson.birthData.dateOfBirth,
          timeOfBirth: editingPerson.birthData.timeOfBirth,
          locationOfBirth: editingPerson.birthData.locationOfBirth,
          coordinates: editingPerson.birthData.coordinates,
        });
        setRelationship(editingPerson.relationship);
        setNotes(editingPerson.notes || '');
        setIsDefault(Boolean(editingPerson.isDefault));
        hasInitializedRef.current = editingPerson.id;
      }
    } else {
      setFormData(EMPTY_FORM);
      setRelationship('other');
      setNotes('');
      setIsDefault(false);
      hasInitializedRef.current = null;
    }
  }, [user?.id, user?.birthData, mode, editingPerson?.id, subject, fillFromUser]);

  // Only the new-person tab writes the draft; saved people are stored on the server.
  useEffect(() => {
    if (mode !== 'user' || subject !== 'other' || activePersonId) return;
    try {
      window.localStorage.setItem(OTHER_DRAFT_KEY, JSON.stringify(formData));
    } catch {
      // Storage unavailable (private mode); the draft just won't persist.
    }
  }, [formData, mode, subject, activePersonId]);

  /** Switch the form to a tab. Returns false when a person tab's person isn't loaded. */
  const applyTab = useCallback((key: string): boolean => {
    if (key === ME_TAB) {
      setSubject('self');
      setActivePersonId(null);
      if (!fillFromUser()) setFormData(EMPTY_FORM);
      setSubmitError(null);
      return true;
    }
    if (key === NEW_TAB) {
      setSubject('other');
      setActivePersonId(null);
      setFormData(readOtherDraft());
      setSubmitError(null);
      return true;
    }
    const id = personIdFromTab(key);
    const person = id ? peopleRef.current.find(p => p.id === id) : undefined;
    if (!person) return false;
    setSubject('other');
    setActivePersonId(person.id);
    setFormData(personToForm(person));
    setSubmitError(null);
    return true;
  }, [fillFromUser]);

  const handleTabChange = useCallback((key: string) => {
    restoreDoneRef.current = true;
    if (applyTab(key)) writeStoredTab(useUserStore.getState().user?.id, key);
  }, [applyTab]);

  // Reopen the last tab after a refresh. A person tab waits until that person has loaded.
  useEffect(() => {
    if (mode !== 'user' || restoreDoneRef.current || !user?.id) return;
    const stored = readStoredTab(user.id);
    if (!stored || stored === ME_TAB) {
      restoreDoneRef.current = true;
      return;
    }
    if (applyTab(stored)) restoreDoneRef.current = true;
  }, [mode, user?.id, people, applyTab]);

  // A person removed elsewhere (e.g. on the chart page) falls back to Me.
  useEffect(() => {
    if (!activePersonId || isPeopleLoading) return;
    if (people.some(p => p.id === activePersonId)) return;
    applyTab(ME_TAB);
    writeStoredTab(user?.id, ME_TAB);
  }, [activePersonId, people, isPeopleLoading, applyTab, user?.id]);

  const removeSavedPerson = useCallback(async (personId: string) => {
    setSubmitError(null);
    try {
      await deletePerson(personId);
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : 'Please try again.';
      setSubmitError('Unable to remove this person. ' + message);
      showError('Remove Failed', message, 5000);
      throw error;
    }
    if (activePersonId === personId) {
      applyTab(ME_TAB);
      writeStoredTab(useUserStore.getState().user?.id, ME_TAB);
    }
  }, [deletePerson, activePersonId, applyTab, showError]);

  const handleInputChange = useCallback((field: keyof NatalChartFormData, value: string | { lat: string; lon: string }) => {
    restoreDoneRef.current = true;
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleRelationshipChange = useCallback((value: Person['relationship']) => {
    setRelationship(value);
  }, []);

  const handleNotesChange = useCallback((value: string) => {
    setNotes(value);
  }, []);

  const handleIsDefaultChange = useCallback((value: boolean) => {
    setIsDefault(value);
  }, []);

  const handleSubjectChange = useCallback((value: ChartSubject) => {
    handleTabChange(value === 'self' ? ME_TAB : NEW_TAB);
  }, [handleTabChange]);

  const requiresName = mode === 'person' || subject === 'other';
  const isFormValid = !!(formData.dateOfBirth && formData.timeOfBirth && formData.locationOfBirth &&
    formData.coordinates.lat && formData.coordinates.lon) && (!requiresName || !!formData.name.trim());

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!user || !user.id) {
      setSubmitError("Your profile is still loading. Please wait a moment and try again.");
      showError("Profile Not Ready", "Your user profile is still loading. Please wait a moment and try again.", 4000);
      return;
    }

    if (!formData.coordinates?.lat || !formData.coordinates?.lon) {
      setSubmitError("Select a location from the suggestions before continuing.");
      showError("Location Required", "Please select a location from the dropdown to ensure accurate chart calculations.", 4000);
      return;
    }

    if (!isFormValid) {
      if (requiresName && !formData.name.trim()) setSubmitError("Enter a name for this person.");
      return;
    }

    setIsSaving(true);

    try {
      const { name: rawName, ...birthData } = formData;
      const name = rawName.trim();

      if (mode === 'person') {
        const personFormData: PersonFormData = {
          name,
          relationship,
          birthData,
          notes: notes || undefined,
          isDefault: Boolean(isDefault)
        };

        let savedPerson: Person;
        if (editingPerson) {
          await updatePerson(editingPerson.id, personFormData);
          savedPerson = { ...editingPerson, ...personFormData, updatedAt: new Date() };
        } else {
          savedPerson = await addPerson(personFormData);
        }

        // Only editing the owner's own default entry may change the account profile.
        if (editingPerson?.relationship === 'self' && Boolean(editingPerson?.isDefault) && savedPerson.relationship === 'self') {
          await updateBirthData(birthData);
        }

        if (onPersonSaved) onPersonSaved(savedPerson);
        return;
      }

      if (subject === 'other' && activePersonId) {
        // A saved person's tab: update that person instead of creating a duplicate.
        await updatePerson(activePersonId, { name, birthData });
        setSelectedPerson(activePersonId);
        writeStoredTab(user.id, personTabKey(activePersonId));
        router.push('/chart');
        return;
      }

      if (subject === 'other') {
        // A chart for someone else: create a separate person; never touch the account profile.
        const savedPerson = await addPerson({ name, relationship: 'other', birthData, isDefault: false });
        if (!savedPerson?.id) throw new Error('Person creation returned no saved identity');
        setSelectedPerson(savedPerson.id);
        // They now have their own tab; "Someone else" starts empty for the next person.
        setActivePersonId(savedPerson.id);
        clearOtherDraft();
        writeStoredTab(user.id, personTabKey(savedPerson.id));
        router.push('/chart');
        return;
      }

      // A chart for the account owner.
      await updateBirthData(birthData);
      const saved = useUserStore.getState().user?.birthData;
      if (!saved ||
          saved.dateOfBirth !== birthData.dateOfBirth ||
          saved.timeOfBirth !== birthData.timeOfBirth ||
          saved.locationOfBirth !== birthData.locationOfBirth ||
          Number(saved.coordinates.lat) !== Number(birthData.coordinates.lat) ||
          Number(saved.coordinates.lon) !== Number(birthData.coordinates.lon)) {
        throw new Error('Submitted birth data was not saved');
      }

      // Keep the owner's "self" person in sync so the chart page shows the same data.
      const selfPersonId = ownerPersonId(people);
      if (selfPersonId) {
        try {
          await updatePerson(selfPersonId, name ? { birthData, name } : { birthData });
        } catch (syncError) {
          console.warn('useFormData: could not sync your saved person:', syncError);
        }
      }
      // Always point the chart at the owner. With no saved self entry, clearing the
      // selection makes the chart page resolve the owner from the account profile,
      // instead of keeping a previously selected friend on screen.
      setSelectedPerson(selfPersonId);

      if (onSubmit) {
        await onSubmit(formData);
      } else {
        router.push('/chart');
      }
    } catch (error) {
      console.error('useFormData: Failed to save:', error);
      const message = error instanceof Error && error.message ? error.message : 'Please try again.';
      setSubmitError("Unable to save these birth details. " + message);
      showError("Save Failed", message, 5000);
    } finally {
      setIsSaving(false);
    }
  }, [
    formData, isFormValid, requiresName, mode, subject, activePersonId, relationship, notes, isDefault,
    editingPerson, addPerson, updatePerson, setSelectedPerson, people, onPersonSaved,
    router, showError, onSubmit, user, updateBirthData
  ]);

  return {
    formData,
    relationship,
    notes,
    isDefault,
    isSaving,
    submitError,
    subject,
    activeTab,
    personTabs,
    activePersonName,
    handleInputChange,
    handleRelationshipChange,
    handleNotesChange,
    handleIsDefaultChange,
    handleSubjectChange,
    handleTabChange,
    removeSavedPerson,
    handleSubmit,
    isFormValid,
  };
}
