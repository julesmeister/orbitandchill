/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, Suspense, lazy } from 'react';
import { RiFlashlightLine } from '@remixicon/react';
import { Person } from '../../types/people';
import StatusToast from '../reusable/StatusToast';
import { useStatusToast } from '../../hooks/useStatusToast';

// Direct API imports - bypassing cache-contaminated unified hooks
import { usePeopleAPI } from '../../hooks/usePeopleAPI';
import { ChartQuickActionsProps } from './types';
import { useChartActions } from './hooks/useChartActions';
import { usePersonFormState } from './hooks/usePersonFormState';

// Component imports
import RegenerateButton from './components/RegenerateButton';
import ChartActionsGrid from './components/ChartActionsGrid';
import PeopleSelectorSection from './components/PeopleSelectorSection';
import ChartErrorBoundary from './components/ChartErrorBoundary';
import ChartSkeleton from './components/ChartSkeleton';

// Dynamically imported components for better bundle splitting
const PersonFormModal = lazy(() => import('./components/PersonFormModal'));
// Temporary fix: Use direct import instead of lazy loading to avoid chunk loading issues

export default function ChartQuickActions({
  onRegenerateChart,
  isGenerating,
  onPersonChange,
  onAddPersonClick,
  onDropdownToggle,
  chartId,
  chartPerson,
}: ChartQuickActionsProps) {
  // Direct API people data management (no cache contamination)
  const peopleApi = usePeopleAPI();
  const {
    people,
    selectedPersonId,
    defaultPerson,
    loadPeople: reloadApiPeople,
    addPerson,
    deletePerson,
    updatePerson,
    setDefaultPerson
  } = peopleApi;

  const { toast, hideStatus } = useStatusToast();
  
  // Chart action logic
  const {
    currentPerson,
    hasPersonData,
    canShare,
    handlePersonSelect,
    handleShareChart,
    handleAstrocartographyClick,
  isOwnerProfile, openOwnerProfileEditor } = useChartActions({ chartId, onPersonChange, peopleApi, chartPerson });

  const {
    showAddPersonForm,
    showEditPersonForm,
    editingPersonData,
    openAddPersonForm,
    closeAddPersonForm,
    openEditPersonForm,
    closeEditPersonForm,
    setEditingPersonData,
  } = usePersonFormState();

  // TEMPORARILY DISABLED: Performance monitoring causing excessive re-renders
  // useEffect(() => {
  //   measureRender();
  // });

  // Note: Using direct API data only - bypassing IndexedDB/cache to prevent phantom entries


  const handleAddPersonClick = () => {
    openAddPersonForm();
    onAddPersonClick?.();
  };

  const handlePersonSaved = async (person: Person) => {
    closeAddPersonForm();

    try {
      // Reload people data from API only (no store sync)
      await reloadApiPeople();
      handlePersonSelect(person);
    } catch (error) {
      console.error('❌ ChartQuickActions: Person save handling failed:', error);
    }
  };

  const handleEditDataClick = () => {
    // Find the person to edit directly from API data
    const personToEdit = currentPerson;
    if (isOwnerProfile) {
      // No saved self entry yet: your own details are edited on the home form.
      openOwnerProfileEditor();
      return;
    }

    if (!personToEdit) {
      console.error('No person selected to edit');
      return;
    }

    openEditPersonForm(personToEdit);
  };

  const handlePersonEdited = async (person: Person) => {
    closeEditPersonForm();

    // Reload people data to get fresh data from database
    await reloadApiPeople();

    handlePersonSelect(person);
  };

  // Update editing person data when selected person changes while form is open
  useEffect(() => {
    if (showEditPersonForm) {
      const currentSelectedPerson = currentPerson;
      if (currentSelectedPerson && currentSelectedPerson.id !== editingPersonData?.id) {
        setEditingPersonData(currentSelectedPerson);
      }
    }
  }, [currentPerson, showEditPersonForm, editingPersonData?.id, setEditingPersonData]);

  const handleSharedChartSelect = (chart: any) => {
    // Handle shared chart selection directly
    if (chart?.person) {
      handlePersonSelect(chart.person);
    }
  };

  return (
    <div className="rounded-3xl bg-background-primary-default overflow-visible">
      {/* Header */}
      <div className="rounded-t-3xl border-b border-separator-border bg-background-secondary-default p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-background-primary-default">
            <RiFlashlightLine aria-hidden="true" className="size-5 text-foreground-icon-primary" />
          </div>
          <div>
            <h3 className="text-title-3-semibold text-text-primary">Quick Actions</h3>
            <p className="text-body-2-regular text-text-secondary">Manage your chart and explore</p>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <ChartErrorBoundary>
        {showEditPersonForm ? (
          <Suspense fallback={<ChartSkeleton showPeopleSelector={false} showActionButtons={false} />}>
            <PersonFormModal
              isVisible={showEditPersonForm}
              type="edit"
              editingPerson={editingPersonData}
              onPersonSaved={handlePersonEdited}
              onCancel={closeEditPersonForm}
            />
          </Suspense>
        ) : showAddPersonForm ? (
          <Suspense fallback={<ChartSkeleton showPeopleSelector={false} showActionButtons={false} />}>
            <PersonFormModal
              isVisible={showAddPersonForm}
              type="add"
              onPersonSaved={handlePersonSaved}
              onCancel={closeAddPersonForm}
              onDropdownToggle={onDropdownToggle}
              onPersonSelect={handlePersonSelect}
              onSharedChartSelect={handleSharedChartSelect}
            />
          </Suspense>
        ) : (
        <div className="rounded-b-3xl bg-background-primary-default">
          {/* Primary Action - Regenerate Chart */}
          <RegenerateButton onClick={onRegenerateChart} isGenerating={isGenerating} />

          {/* Secondary Actions Grid */}
          <ChartActionsGrid
            onEditData={handleEditDataClick}
            onShareChart={handleShareChart}
            onAstrocartography={handleAstrocartographyClick}
            canShare={canShare}
            hasPersonData={hasPersonData}
          />


          {/* People Selector Section */}
          <PeopleSelectorSection
            peopleApi={peopleApi}
            selectedPersonId={chartPerson?.id}
            onPersonSelect={handlePersonSelect}
            onSharedChartSelect={handleSharedChartSelect}
            onAddNew={handleAddPersonClick}
            onDropdownToggle={onDropdownToggle}
          />
        </div>
        )}
      </ChartErrorBoundary>

      {/* Status Toast */}
      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.isVisible}
        onHide={hideStatus}
        duration={toast.duration}
        showProgress={toast.showProgress}
        progress={toast.progress}
      />
    </div>
  );
}
