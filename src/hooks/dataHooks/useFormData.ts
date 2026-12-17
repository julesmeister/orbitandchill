/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BirthData } from '../../types/user';
import { Person, PersonFormData } from '../../types/people';
import { useUserStore } from '../../store/userStore';
import { usePeopleAPI } from '../usePeopleAPI';
import { useStatusToast } from '../useStatusToast';
import { ownerPersonId } from '../../lib/chart-session/ownerSelection';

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

  handleInputChange: (field: keyof NatalChartFormData, value: string | { lat: string; lon: string }) => void;
  handleRelationshipChange: (value: Person['relationship']) => void;
  handleNotesChange: (value: string) => void;
  handleIsDefaultChange: (value: boolean) => void;
  handleSubjectChange: (value: ChartSubject) => void;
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
  const { people, addPerson, updatePerson, setSelectedPerson } = usePeopleAPI();
  const { showError } = useStatusToast();

  const [formData, setFormData] = useState<NatalChartFormData>(EMPTY_FORM);
  const [subject, setSubject] = useState<ChartSubject>('self');
  const [relationship, setRelationship] = useState<Person['relationship']>('other');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const hasUserDataInitializedRef = useRef(false);
  const hasInitializedRef = useRef<string | null>(null);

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

  // "Someone else" keeps its own saved draft, separate from your own details.
  const OTHER_DRAFT_KEY = 'orbitandchill:someone-else-draft';
  const readOtherDraft = (): NatalChartFormData => {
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
  };

  useEffect(() => {
    if (mode !== 'user' || subject !== 'other') return;
    try {
      window.localStorage.setItem(OTHER_DRAFT_KEY, JSON.stringify(formData));
    } catch {
      // Storage unavailable (private mode); the draft just won't persist.
    }
  }, [formData, mode, subject]);

  const handleInputChange = useCallback((field: keyof NatalChartFormData, value: string | { lat: string; lon: string }) => {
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
    if (value === subject) return;
    setSubject(value);
    setSubmitError(null);
    if (value === 'other') {
      setFormData(readOtherDraft());
    } else if (!fillFromUser()) {
      setFormData(EMPTY_FORM);
    }
  }, [subject, fillFromUser]);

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

      if (subject === 'other') {
        // A chart for someone else: create a separate person; never touch the account profile.
        const savedPerson = await addPerson({ name, relationship: 'other', birthData, isDefault: false });
        if (!savedPerson?.id) throw new Error('Person creation returned no saved identity');
        setSelectedPerson(savedPerson.id);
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
    formData, isFormValid, requiresName, mode, subject, relationship, notes, isDefault,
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
    handleInputChange,
    handleRelationshipChange,
    handleNotesChange,
    handleIsDefaultChange,
    handleSubjectChange,
    handleSubmit,
    isFormValid,
  };
}
