/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useMemo } from 'react';
import { RiArrowDownSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { cx } from "@/utils/cx";
import { toast } from "@/components/base/toast/toast";
import { Person, SharedChart } from '../../types/people';
import type { UsePeopleAPIReturn } from '../../hooks/usePeopleAPI';
import { useUserStore } from '../../store/userStore';
import { useSharedCharts } from '../../hooks/useSharedCharts';
import { useDropdownState } from '../../hooks/useDropdownState';
import { isOwnerPerson } from '../../lib/chart-session/subject';
import { DuplicateDetectionService } from '../../services/duplicateDetectionService';
import PersonListItem from './PersonListItem';
import DuplicateManager from './DuplicateManager';
import SharedChartsSection from './SharedChartsSection';
import AddNewPersonButton from './AddNewPersonButton';
import EmptyState from './EmptyState';
import SelectedPersonDisplay from './SelectedPersonDisplay';

interface PeopleSelectorProps {
  onPersonSelect: (person: Person | null) => void;
  onSharedChartSelect?: (chart: SharedChart) => void;
  selectedPersonId?: string | null;
  className?: string;
  showAddNew?: boolean;
  onAddNew?: () => void;
  onDropdownToggle?: (isOpen: boolean) => void;
  peopleApi: UsePeopleAPIReturn;
}

const PeopleSelector: React.FC<PeopleSelectorProps> = ({
  onPersonSelect,
  onSharedChartSelect,
  selectedPersonId,
  className = '',
  showAddNew = true,
  onAddNew,
  onDropdownToggle,
  peopleApi
}) => {
  const {
    people,
    loadPeople,
    addPerson,
    deletePerson,
    updatePerson,
    setDefaultPerson,
    isLoading,
    error,
    defaultPerson,
    selectedPersonId: storeSelectedPersonId,
    setSelectedPerson
  } = peopleApi;

  const { user } = useUserStore();
  const { sharedCharts } = useSharedCharts();

  // State declarations must come before hook calls that use them
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [personToDelete, setPersonToDelete] = useState<Person | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { progress: scrollProgress, onScroll } = useScrollFade();

  // Dropdown state management
  const {
    isOpen,
    buttonRef,
    dropdownRef,
    handleToggleDropdown,
    closeDropdown
  } = useDropdownState({
    onDropdownToggle,
    editingPersonId
  });

  // No auto-selection: an empty selection means "the account owner" (see resolveChartSubject).
  // Auto-picking people[0] used to put a friend on screen after the Me form cleared it.
  // userAddedRef removed - auto-add logic now handled by usePeopleAPI hook
  
  // Component state logging removed for cleaner output


  // People are auto-loaded by usePeopleAPI hook


  // Deduplicate people and find duplicates using service
  const { uniquePeople, duplicateGroups } = useMemo(() => {
    // First, remove any obviously invalid or malformed entries
    const validPeople = people.filter(person => {
      return person && person.id && person.name && person.userId;
    });

    const seen = new Set<string>();
    const unique = validPeople.filter(person => {
      if (seen.has(person.id)) {
        return false;
      }
      seen.add(person.id);
      return true;
    });

    // Find duplicates using service
    const duplicates: Person[][] = [];
    const grouped = new Set<string>();
    unique.forEach(person => {
      if (!grouped.has(person.id) && DuplicateDetectionService.hasCompleteBirthData(person)) {
        const personDuplicates = DuplicateDetectionService.findDuplicates(person, unique);
        if (personDuplicates.length > 0) {
          const allDuplicates = [person, ...personDuplicates];
          allDuplicates.forEach(item => grouped.add(item.id));
          duplicates.push(allDuplicates);
        }
      }
    });

    return { uniquePeople: unique, duplicateGroups: duplicates };
  }, [people]);

  // Show exactly what the chart shows: the explicit selection, else the owner's own entry.
  const ownerEntry = uniquePeople.find(p => isOwnerPerson(p)) || null;
  const currentSelectedId = selectedPersonId || storeSelectedPersonId || ownerEntry?.id || null;
  const selectedPerson = uniquePeople.find(p => p.id === currentSelectedId) || ownerEntry;

  const handlePersonSelect = (person: Person | null) => {
    setSelectedPerson(person?.id || null);
    onPersonSelect(person);
    closeDropdown();
  };

  const handleSharedChartSelect = (chart: SharedChart) => {
    // Convert shared chart to a Person-like object for compatibility
    const chartAsPerson: Person = {
      id: `shared_${chart.shareToken}`,
      userId: 'shared',
      name: chart.subjectName,
      relationship: 'other',
      birthData: {
        dateOfBirth: chart.dateOfBirth,
        timeOfBirth: chart.timeOfBirth,
        locationOfBirth: chart.locationOfBirth,
        coordinates: {
          lat: chart.latitude.toString(),
          lon: chart.longitude.toString(),
        },
      },
      createdAt: new Date(chart.createdAt),
      updatedAt: new Date(chart.createdAt),
      notes: `Shared chart from ${new Date(chart.createdAt).toLocaleDateString()}`,
    };

    onSharedChartSelect?.(chart);
    onPersonSelect(chartAsPerson);
    closeDropdown();
  };


  const startEditPerson = (person: Person) => {
    setEditingPersonId(person.id);
    setEditingName(person.name);
  };

  const handleSetDefault = async (personId: string) => {
    try {
      await setDefaultPerson(personId);
      toast.success("Default person updated");
    } catch (error) {
      console.error("Failed to set default person:", error);
      toast.error("Failed to update the default person");
    }
  };

  const removePerson = async (person: Person) => {
    if (!user?.id || person.userId !== user.id) {
      throw new Error("Cannot remove a person owned by another user");
    }
    setIsDeleting(true);
    try {
      await deletePerson(person.id);
      if (person.id === currentSelectedId) {
        const remaining = uniquePeople.filter(item => item.id !== person.id && item.userId === user.id);
        // Fall back to the owner (or no selection = owner), never to an arbitrary person.
        const next = remaining.find(item => isOwnerPerson(item)) || null;
        setSelectedPerson(next?.id || null);
        onPersonSelect(next);
      }
      await loadPeople();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveEdit = async (personId: string) => {
    if (editingName.trim()) {
      try {
        await updatePerson(personId, { name: editingName.trim() });
        toast.success('Person name updated');
        setEditingPersonId(null);
        setEditingName('');
      } catch (error) {
        console.error('Failed to update person name:', error);
        toast.error('Failed to update person name');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingPersonId(null);
    setEditingName('');
  };


  if (isLoading && people.length === 0) {
    return (
      <div className={cx("flex items-center justify-center rounded-xl bg-background-secondary-default p-4", className)}>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-accent-600 animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-accent-600 animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-accent-600 animate-bounce"></div>
        </div>
        <span className="ms-2 text-body-2-regular text-text-secondary">Loading people...</span>
      </div>
    );
  }

  if (error && people.length === 0) {
    return (
      <div role="alert" className={cx("flex flex-col gap-3 rounded-xl border border-border-error-default bg-background-tertiary-error p-4", className)}>
        <span className="text-body-2-regular text-text-error-primary">{error}</span>
        <div><Button variant="secondary" size="small" onClick={() => void loadPeople()}>Try again</Button></div>
      </div>
    );
  }

  return (
    <div className={cx("relative", className)}>
      {error && (
        <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-error-default bg-background-tertiary-error p-3">
          <span className="text-body-2-regular text-text-error-primary">{error}</span>
          <Button variant="secondary" size="small" onClick={() => void loadPeople()}>Try again</Button>
        </div>
      )}
      {/* Selected Person Display */}
      <Button
        ref={buttonRef}
        onClick={handleToggleDropdown}
        variant="secondary"
        trailingIcon={RiArrowDownSLine}
        aria-expanded={isOpen}
        aria-label="Choose a person for the chart"
        className={cx("h-auto w-full justify-between gap-3 p-3 text-start [&>span]:min-w-0 [&>span]:flex-1 [&>span]:justify-start", isOpen && "[&>svg]:rotate-180")}
      >
        <SelectedPersonDisplay
          selectedPerson={selectedPerson}
          onToggleDropdown={handleToggleDropdown}
          isOpen={isOpen}
        />
      </Button>

      {/* Expandable List */}
      <div 
        ref={dropdownRef}
        hidden={!isOpen}
        className="mt-2"
      >
        <div
          className="flex flex-col overflow-hidden rounded-xl border border-separator-border bg-background-primary-default shadow-xs"
        >

          <DuplicateManager
            duplicateGroups={duplicateGroups}
            userId={user?.id}
            onDelete={removePerson}
          />

          {uniquePeople.length === 0 ? (
            <EmptyState
              showAddNew={showAddNew}
              onAddNew={onAddNew}
              onClose={closeDropdown}
            />
          ) : (
            <>
              <div className="relative">
                <div className="max-h-80 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring" tabIndex={0} role="region" aria-label="Saved people" onScroll={onScroll}>
                  {uniquePeople.map((person) => (
                    <PersonListItem
                      key={person.id}
                      person={person}
                      isSelected={person.id === currentSelectedId}
                      editingPersonId={editingPersonId}
                      editingName={editingName}
                      isDeleting={isDeleting}
                      canManage={Boolean(user?.id && person.userId === user.id)}
                      onPersonSelect={handlePersonSelect}
                      onStartEdit={startEditPerson}
                      onSaveEdit={handleSaveEdit}
                      onCancelEdit={handleCancelEdit}
                      onSetDefault={handleSetDefault}
                      onDelete={setPersonToDelete}
                      onEditNameChange={setEditingName}
                    />
                  ))}
                </div>
                <ScrollFade progress={scrollProgress} />
              </div>

              {onSharedChartSelect && (
                <SharedChartsSection
                  sharedCharts={sharedCharts}
                  onSharedChartSelect={handleSharedChartSelect}
                />
              )}

              {showAddNew && onAddNew && (
                <AddNewPersonButton
                  onAddNew={onAddNew}
                  onClose={closeDropdown}
                />
              )}
            </>
          )}
        </div>
        <AlertDialog
          isOpen={Boolean(personToDelete)}
          onOpenChange={(open) => { if (!open) setPersonToDelete(null); }}
          title="Remove this saved person?"
          description={personToDelete ? `Remove ${personToDelete.name}? This cannot be undone.` : ""}
          confirmLabel="Remove person"
          pendingLabel="Removing..."
          onCancel={() => setPersonToDelete(null)}
          onConfirm={async () => {
            if (!personToDelete) return;
            try {
              await removePerson(personToDelete);
              toast.success("Saved person removed");
            } catch (error) {
              console.error("Failed to remove person:", error);
              toast.error("Failed to remove the saved person. Please try again.");
              throw error;
            }
          }}
        />
      </div>
    </div>
  );
};

export default PeopleSelector;
