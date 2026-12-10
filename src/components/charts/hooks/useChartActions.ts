/* eslint-disable @typescript-eslint/no-unused-vars */
import { useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Person } from '../../../types/people';
import type { UsePeopleAPIReturn } from '../../../hooks/usePeopleAPI';
import { useStatusToast } from '../../../hooks/useStatusToast';
import { useUserStore } from '../../../store/userStore';

interface UseChartActionsProps {
  chartId?: string;
  onPersonChange?: (person: Person | null) => void;
  peopleApi: UsePeopleAPIReturn;
  chartPerson?: Person | null;
}

export function useChartActions({ chartId, onPersonChange, peopleApi, chartPerson }: UseChartActionsProps) {
  const router = useRouter();
  const { selectedPerson, defaultPerson, setSelectedPerson } = peopleApi;
  const { user } = useUserStore();
  const { showLoading, showSuccess, showError } = useStatusToast();
  
  // Refs to prevent unnecessary re-renders
  const isShareInProgressRef = useRef(false);

  // Memoized current person selection for optimization
  const currentPerson = useMemo(() => chartPerson || selectedPerson || defaultPerson, [chartPerson, selectedPerson, defaultPerson]);

  // Memoized person availability check
  const hasPersonData = useMemo(() => Boolean(currentPerson), [currentPerson]);

  // Memoized share button availability
  const canShare = useMemo(() => Boolean(chartId && user?.id && hasPersonData), [chartId, user?.id, hasPersonData]);

  // Unified person selection handler with dual store sync
  const handlePersonSelect = useCallback((person: Person | null) => {
    setSelectedPerson(person?.id || null);
    
    // Notify parent component
    onPersonChange?.(person);
  }, [setSelectedPerson, onPersonChange]);

  // Handle share chart button click
  const handleShareChart = useCallback(async () => {
    // Prevent multiple simultaneous share operations
    if (isShareInProgressRef.current) return;
    
    if (!user?.id) {
      showError('Share Failed', 'User not available');
      return;
    }

    if (!currentPerson) {
      showError('Share Failed', 'No person selected for chart generation');
      return;
    }
    
    isShareInProgressRef.current = true;

    try {
      if (!chartId) throw new Error('No chart available to share');
      showLoading('Generating Share Link', 'Creating a shareable link...');

      const shareResponse = await fetch(`/api/charts/${chartId}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!shareResponse.ok) {
        throw new Error(`Failed to generate share link: ${shareResponse.status}`);
      }

      const shareData = await shareResponse.json();
      
      if (shareData.shareUrl) {
        try {
          await navigator.clipboard.writeText(shareData.shareUrl);
          showSuccess('Link Copied!', 'Chart share link has been copied to your clipboard');
        } catch (clipboardError) {
          try {
            window.focus();
            await navigator.clipboard.writeText(shareData.shareUrl);
            showSuccess('Link Copied!', 'Chart share link has been copied to your clipboard');
          } catch (retryError) {
            showSuccess('Share Link Ready', `Copy this link: ${shareData.shareUrl}`);
          }
        }
      } else {
        throw new Error('No share URL returned from server');
      }
    } catch (error) {
      console.error('Share chart error:', error);
      showError('Share Failed', 'Unable to create share link. Please try again.');
    } finally {
      isShareInProgressRef.current = false;
    }
  }, [user?.id, currentPerson, chartId, showLoading, showSuccess, showError]);

  // Optimized astrocartography navigation with person sync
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
      
      // Store the current person data in sessionStorage so astrocartography page can access it
      sessionStorage.setItem('astro_person_data', JSON.stringify(personDataForAstro));
      console.log('⚡ ChartActions: Storing person data for astrocartography:', personDataForAstro);
      
      // Store person selection for astrocartography
      sessionStorage.setItem('selected_person_id', currentPerson.id);
      
      // Navigate to astrocartography page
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
    handlePersonSelect,
    handleShareChart,
    handleAstrocartographyClick,
  };
}