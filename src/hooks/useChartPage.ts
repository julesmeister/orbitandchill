/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useReducer, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUserStore } from '../store/userStore';
import { useChartTab } from '../store/chartStore';
import { useNatalChart } from './useNatalChart';
import { usePeopleAPI } from './usePeopleAPI';
import { Person } from '../types/people';
import { NatalChartData } from '../types/chart';
import { trackChartGeneration } from '../lib/analytics';
import { BRAND } from '../config/brand';
import { ChartApiService } from '@/services/chartApiService';
import { resolveChartSubject, chartSubjectKey, isOwnerPerson } from '@/lib/chart-session/subject';
import type { ChartSubject } from '@/lib/chart-session/subject';
import { chartSessionReducer, initialChartSession, visibleChart } from '@/lib/chart-session/sessionMachine';
import { chartShowsBirth } from '@/lib/chart-session/chartMatch';
import type { ChartSessionState, ChartSessionEvent } from '@/lib/chart-session/sessionMachine';

function sessionReducer(state: ChartSessionState<NatalChartData>, event: ChartSessionEvent<NatalChartData>): ChartSessionState<NatalChartData> {
  return chartSessionReducer(state, event);
}

/**
 * Chart page controller (architecture batch 5).
 * - WHO: resolveChartSubject() is the only subject decision.
 * - WHAT IS SHOWN: chartSessionReducer is the only chart state; a chart is visible
 *   only while it belongs to the current subject key.
 * - useNatalChart is used purely as a generation service (its own chart state is ignored).
 * - Every entry point (home form, someone-else form, selector) only changes the selection;
 *   this hook is the only place that starts a generation. There is no cross-page handoff.
 */
export const useChartPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: isUserLoading, loadProfile } = useUserStore();
  const { activeTab, setActiveTab } = useChartTab();
  const {
    defaultPerson,
    selectedPerson: storeSelectedPerson,
    selectedPersonId,
    setSelectedPerson: setStoreSelectedPerson,
  } = usePeopleAPI();

  // Shared charts are not in the people list, so they are held here and selected by id.
  const [sharedPerson, setSharedPerson] = useState<Person | null>(null);
  const [sharedChartLoaded, setSharedChartLoaded] = useState(false);
  const selected: Person | null = storeSelectedPerson ||
    (sharedPerson && selectedPersonId === sharedPerson.id ? sharedPerson : null);

  const { generateChart } = useNatalChart();

  const [session, dispatch] = useReducer(sessionReducer, initialChartSession<NatalChartData>());
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    if (!user && !isUserLoading) void loadProfile();
  }, [user, isUserLoading, loadProfile]);

  // ---- Subject (single decision point) ----
  const subject: ChartSubject | null = resolveChartSubject({
    owner: user ? { id: user.id, username: user.username, birthData: user.birthData } : null,
    selected,
    defaultPerson,
  });
  const subjectKey = subject && user?.id ? chartSubjectKey(user.id, subject) : null;

  const subjectRef = useRef<ChartSubject | null>(subject);
  subjectRef.current = subject;
  const generateRef = useRef(generateChart);
  generateRef.current = generateChart;
  const requestSeq = useRef(0);

  useEffect(() => {
    dispatch({ type: 'SUBJECT_CHANGED', subjectKey });
  }, [subjectKey]);

  const runGeneration = useCallback(async (key: string, force: boolean) => {
    const current = subjectRef.current;
    const ownerId = useUserStore.getState().user?.id;
    if (!current || !ownerId) return;
    const requestId = ++requestSeq.current;
    dispatch({ type: 'GENERATE', subjectKey: key, requestId });

    const b = current.birthData;
    try {
      const chart = await generateRef.current({
        name: current.name,
        dateOfBirth: b.dateOfBirth,
        timeOfBirth: b.timeOfBirth,
        locationOfBirth: b.locationOfBirth || 'Unknown',
        coordinates: b.coordinates,
      }, force, { owner: current.kind === 'owner' });
      if (chart) {
        if (!chartShowsBirth(chart.metadata?.birthData, b)) {
          console.error('[chart-session] chart does not match the selected person', { asked: { name: current.name, ...b }, got: { name: chart.metadata?.name, ...chart.metadata?.birthData } });
          dispatch({ type: 'FAILED', requestId, error: 'The chart service returned a different person\'s chart. Press Regenerate to recalculate.' });
          return;
        }
        dispatch({ type: 'RESOLVED', requestId, chart });
        if (process.env.NODE_ENV !== 'production') {
          console.info('[chart-session] showing', { requestId, kind: current.kind, name: chart.metadata?.name });
        }
      } else {
        dispatch({ type: 'FAILED', requestId, error: ChartApiService.getLastError() || 'Unable to generate this chart. Please try again.' });
      }
    } catch (error) {
      console.error('[chart-session] generation failed', error);
      dispatch({ type: 'FAILED', requestId, error: ChartApiService.getLastError() || 'Unable to generate this chart. Please try again.' });
    }
  }, []);

  // ONE generation per subject key (and per explicit retry).
  useEffect(() => {
    if (!subjectKey) return;
    void runGeneration(subjectKey, false);
  }, [subjectKey, retryNonce, runGeneration]);

  // ---- Shared chart via ?shareToken= ----
  useEffect(() => {
    const shareToken = searchParams.get('shareToken');
    if (!shareToken || sharedChartLoaded) return;
    const loadSharedChart = async () => {
      try {
        const response = await fetch(`/api/charts/shared?shareToken=${shareToken}`);
        const result = await response.json();
        if (result.success && result.chart) {
          const c = result.chart;
          const person: Person = {
            id: `shared_${shareToken}`,
            userId: 'shared',
            name: c.subjectName || 'Shared Chart',
            relationship: 'other',
            birthData: {
              dateOfBirth: c.dateOfBirth,
              timeOfBirth: c.timeOfBirth,
              locationOfBirth: c.locationOfBirth,
              coordinates: { lat: c.latitude?.toString() || '', lon: c.longitude?.toString() || '' },
            },
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.createdAt),
            notes: `Shared chart from ${new Date(c.createdAt).toLocaleDateString()}`,
          };
          setSharedPerson(person);
          setStoreSelectedPerson(person.id);
          setSharedChartLoaded(true);
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('shareToken');
          router.replace(newUrl.pathname + newUrl.search);
        }
      } catch (error) {
        console.error('Error loading shared chart:', error);
      }
    };
    void loadSharedChart();
  }, [searchParams, sharedChartLoaded, router, setStoreSelectedPerson]);

  // ---- Handlers ----
  const handleRegenerateChart = async () => {
    if (!subjectKey) return;
    await runGeneration(subjectKey, true);
    trackChartGeneration('natal', { isRegeneration: true, personName: subjectRef.current?.name });
  };

  const handleClearAllCaches = async () => {
    if (!user) return;
    await handleRegenerateChart();
  };

  const handlePersonChange = (person: Person | null) => {
    if (person && person.id.indexOf('shared_') === 0) setSharedPerson(person);
    setStoreSelectedPerson(person?.id || null);
  };

  const handleAddPersonClick = () => {
    // Handled by ChartQuickActions
  };

  const cachedChart = visibleChart(session);

  const handleShare = async () => {
    if (!cachedChart?.id || !user?.id) return;
    // Share exactly the chart on screen (no lookup by birth data, which can match another person).
    const shareUrl = await ChartApiService.shareChart(cachedChart.id, user.id);
    if (!shareUrl) return;
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        try {
          window.focus();
          await navigator.clipboard.writeText(shareUrl);
        } catch {
          // Final fallback: nothing more we can do silently.
        }
      }
    };
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${cachedChart.metadata?.name || 'My'} Natal Chart`,
          text: `Check out ${cachedChart.metadata?.name || 'my'} natal chart from ${BRAND.name}!`,
          url: shareUrl,
        });
      } catch {
        await copy();
      }
    } else {
      await copy();
    }
  };

  // ---- View model (same shape as before) ----
  // A default entry that is NOT the owner (e.g. a friend marked default) must not be shown
  // as the chart person while the chart itself shows the owner.
  const activeSelectedPerson = selected || (isOwnerPerson(defaultPerson) ? defaultPerson : null);
  const personToShow = activeSelectedPerson;
  const birthDataToShow = cachedChart?.metadata?.birthData || subject?.birthData || personToShow?.birthData;
  const hasBirthData = Boolean(subject);
  const isGenerating = session.status === 'generating';
  const chartError = session.status === 'error' ? session.error : null;

  const isLoading = isUserLoading ||
    (!user && !cachedChart) ||
    (hasBirthData && !cachedChart && !chartError);

  const loadingTitle = isUserLoading ? 'Loading Your Profile' :
    isGenerating && !cachedChart ? 'Generating Your Chart' :
    cachedChart && isGenerating ? 'Updating Chart' :
    hasBirthData ? 'Preparing Your Chart' :
    'Loading Your Chart';

  const loadingDescription = isUserLoading ? 'Retrieving your birth data and preferences...' :
    isGenerating && !cachedChart ? 'Creating your cosmic blueprint from the stars...' :
    cachedChart && isGenerating ? 'Refreshing your chart with latest calculations...' :
    hasBirthData ? 'Calculating planetary positions and aspects...' :
    'Retrieving your cosmic blueprint...';

  return {
    // State
    router,
    user,
    selectedPerson: selected,
    activeSelectedPerson,
    activeTab,
    cachedChart,
    personToShow,
    birthDataToShow,

    // Loading states
    isLoading,
    isGenerating,
    loadingTitle,
    loadingDescription,
    hasBirthData,
    chartError,

    // Handlers
    handleClearAllCaches,
    handleRegenerateChart,
    handlePersonChange,
    handleAddPersonClick,
    handleShare,
    retryChart: () => setRetryNonce(n => n + 1),
    setActiveTab,
  };
};
