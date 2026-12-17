/* eslint-disable @typescript-eslint/no-unused-vars */
import { useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Person } from '../../../types/people';
import type { UsePeopleAPIReturn } from '../../../hooks/usePeopleAPI';
import { useStatusToast } from '../../../hooks/useStatusToast';
import { useUserStore } from '../../../store/userStore';
import { pickActivePerson, isOwnerProfileId } from '../../../lib/chart-session/profilePerson';

interface UseChartActionsProps {
  chartId?: string;
  onPersonChange?: (person: Person | null) => void;
  peopleApi: UsePeopleAPIReturn;
  chartPerson?: Person | null;
}

/**
 * Quick-action logic (architecture batch 6).
 * Every action targets pickActivePerson(): the same person the chart shows,
 * never an arbitrary friend picked as a fallback.
 */
export function useChartActions({ chartId, onPersonChange, peopleApi, chartPerson }: UseChartActionsProps) {
  const router = useRouter();
  const { selectedPerson, people, setSelectedPerson } = peopleApi;
  const { user } = useUserStore();
  const { showLoading, showSuccess, showError } = useStatusToast();

  const isShareInProgressRef = useRef(false);

  const currentPerson = useMemo(() => pickActivePerson({
    chartPerson,
    selected: selectedPerson,
    people,
    owner: user ? { id: user.id, username: user.username, birthData: user.birthData } : null,
  }), [chartPerson, selectedPerson, people, user]);

  /** True when the owner has no saved "self" entry; their details live in the account profile. */
  const isOwnerProfile = isOwnerProfileId(currentPerson?.id);
  const hasPersonData = Boolean(currentPerson);
  const isUnsavedChart = Boolean(chartId && chartId.indexOf('temp-') === 0);
  const canShare = Boolean(chartId && user?.id && hasPersonData && !isUnsavedChart);

  const handlePersonSelect = useCallback((person: Person | null) => {
    setSelectedPerson(person?.id || null);
    onPersonChange?.(person);
  }, [setSelectedPerson, onPersonChange]);

  /** The owner's own details are edited on the home form ("Me"). */
  const openOwnerProfileEditor = useCallback(() => {
    router.push('/');
  }, [router]);

  const handleShareChart = useCallback(async () => {
    if (isShareInProgressRef.current) return;

    if (!user?.id) {
      showError('Share Failed', 'User not available');
      return;
    }
    if (!currentPerson) {
      showError('Share Failed', 'No person selected for chart generation');
      return;
    }
    if (isUnsavedChart) {
      showError('Share Unavailable', 'This chart was not saved yet. Regenerate it and try again.');
      return;
    }

    isShareInProgressRef.current = true;
    try {
      if (!chartId) throw new Error('No chart available to share');
      showLoading('Generating Share Link', 'Creating a shareable link...');

      const shareResponse = await fetch(`/api/charts/${chartId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (!shareResponse.ok) {
        throw new Error(`Failed to generate share link: ${shareResponse.status}`);
      }
      const shareData = await shareResponse.json();
      if (!shareData.shareUrl) throw new Error('No share URL returned from server');

      try {
        await navigator.clipboard.writeText(shareData.shareUrl);
        showSuccess('Link Copied!', 'Chart share link has been copied to your clipboard');
      } catch {
        try {
          window.focus();
          await navigator.clipboard.writeText(shareData.shareUrl);
          showSuccess('Link Copied!', 'Chart share link has been copied to your clipboard');
        } catch {
          showSuccess('Share Link Ready', `Copy this link: ${shareData.shareUrl}`);
        }
      }
    } catch (error) {
      console.error('Share chart error:', error);
      showError('Share Failed', 'Unable to create share link. Please try again.');
    } finally {
      isShareInProgressRef.current = false;
    }
  }, [user?.id, currentPerson, chartId, isUnsavedChart, showLoading, showSuccess, showError]);

  const handleAstrocartographyClick = useCallback(() => {
    if (!currentPerson) {
      showError('Navigation Error', 'Please select a person first');
      return;
    }
    try {
      const personDataForAstro = {
        id: currentPerson.id,
        name: currentPerson.name,
        relationship: currentPerson.relationship || 'other',
        birthData: currentPerson.birthData,
        notes: currentPerson.notes,
        isDefault: currentPerson.isDefault || false,
      };
      sessionStorage.setItem('astro_person_data', JSON.stringify(personDataForAstro));
      router.push('/astrocartography');
    } catch (error) {
      console.error('Error preparing person data for astrocartography:', error);
      showError('Navigation Error', 'Failed to prepare person data for astrocartography');
    }
  }, [currentPerson, router, showError]);

  return {
    currentPerson,
    hasPersonData,
    canShare,
    isOwnerProfile,
    handlePersonSelect,
    handleShareChart,
    handleAstrocartographyClick,
    openOwnerProfileEditor,
  };
}
