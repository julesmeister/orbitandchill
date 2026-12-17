/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef } from 'react';
import { useUserStore } from '@/store/userStore';
import { usePeopleAPI } from '@/hooks/usePeopleAPI';
import { Person } from '@/types/people';
import { BirthData } from '@/types/user';
import { NatalChartData, ChartData, GenerateChartRequest, GenerateChartParams } from '@/types/chart';
import { ChartApiService } from '@/services/chartApiService';
import { getValidCoordinates, areCoordinatesValid } from '@/utils/geocoding';

/**
 * Chart hook with a bounded in-memory cache backed by the chart API.
 * Failures return null and record a user-facing reason in ChartApiService.getLastError().
 */
export const useNatalChart = (selectedPerson?: Person | null) => {
  const { user } = useUserStore();
  const { defaultPerson } = usePeopleAPI();

  const [currentChart, setCurrentChart] = useState<NatalChartData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingChart, setIsLoadingChart] = useState(false);
  const latestRequest = useRef(0);
  const pendingRequests = useRef(0);

  const activePerson = selectedPerson || defaultPerson;

  const activePersonData = (() => {
    if (selectedPerson?.birthData?.dateOfBirth && !(selectedPerson.relationship === 'self' && selectedPerson.isDefault)) {
      return selectedPerson.birthData;
    }
    if (user?.birthData?.dateOfBirth && user?.birthData?.timeOfBirth &&
        user?.birthData?.coordinates?.lat && user?.birthData?.coordinates?.lon) {
      return user.birthData;
    }
    if (selectedPerson?.birthData) {
      return selectedPerson.birthData;
    }
    return (defaultPerson?.userId === user?.id ? defaultPerson?.birthData : null);
  })();

  /**
   * Generate a chart via API. Identical concurrent requests are shared by ChartApiService,
   * so a second call while generating no longer fails.
   */
  const generateChart = useCallback(async (
    formData?: GenerateChartParams,
    forceRegenerate: boolean = false
  ): Promise<NatalChartData | null> => {
    const requestId = ++latestRequest.current;
    ChartApiService.setLastError(null);
    const fail = (message: string): null => {
      ChartApiService.setLastError(message);
      return null;
    };

    let currentUser = user;
    if (!currentUser?.id) {
      try {
        await useUserStore.getState().ensureAnonymousUser();
      } catch (error) {
        console.error('generateChart: ensureAnonymousUser failed', error);
      }
      // Read a fresh snapshot - a state object captured before the await is stale.
      currentUser = useUserStore.getState().user;
      if (!currentUser?.id) {
        console.error('generateChart: Failed to create anonymous user');
        return fail('Your profile is still loading. Please wait a moment and try again.');
      }
    }
    const userId = currentUser.id;
    const fallbackName = currentUser.username || 'Natal Chart';

    let dataToUse: GenerateChartParams | null = formData || (activePersonData ? {
      name: ((activePerson as any)?.name || fallbackName) as string,
      dateOfBirth: activePersonData.dateOfBirth,
      timeOfBirth: activePersonData.timeOfBirth,
      locationOfBirth: activePersonData.locationOfBirth,
      coordinates: activePersonData.coordinates
    } : null);

    if (dataToUse && !areCoordinatesValid(dataToUse.coordinates) && dataToUse.locationOfBirth) {
      try {
        const geocodedCoordinates = await getValidCoordinates(dataToUse.locationOfBirth, dataToUse.coordinates);
        if (geocodedCoordinates) {
          dataToUse = { ...dataToUse, coordinates: geocodedCoordinates };
        }
      } catch (error) {
        console.error('Failed to geocode location:', error);
      }
    }

    if (!dataToUse || !dataToUse.dateOfBirth || !dataToUse.timeOfBirth || !areCoordinatesValid(dataToUse.coordinates)) {
      console.error('generateChart: Invalid or incomplete birth data after geocoding attempt', {
        hasData: !!dataToUse,
        dateOfBirth: dataToUse?.dateOfBirth,
        timeOfBirth: dataToUse?.timeOfBirth,
        coordinates: dataToUse?.coordinates,
        locationOfBirth: dataToUse?.locationOfBirth
      });
      return fail('Birth date, time, or place is incomplete. Please pick your birth place from the suggestions and try again.');
    }

    const requestData: GenerateChartRequest = {
      userId,
      subjectName: (dataToUse.name || '').trim() || fallbackName,
      dateOfBirth: dataToUse.dateOfBirth,
      timeOfBirth: dataToUse.timeOfBirth,
      locationOfBirth: dataToUse.locationOfBirth || 'Unknown location',
      coordinates: dataToUse.coordinates,
      chartType: 'natal',
      forceRegenerate
    };

    const cached = !forceRegenerate ? ChartApiService.getCachedChart(requestData) : null;
    if (cached) {
      const chartData = ChartApiService.transformApiChartToLocal(cached);
      if (requestId === latestRequest.current) setCurrentChart(chartData);
      return chartData;
    }

    pendingRequests.current += 1;
    setIsGenerating(true);
    try {
      const result = await ChartApiService.generateChart(requestData);
      if (!result.chart) {
        throw new Error('The chart service returned no chart.');
      }
      const chartData = ChartApiService.transformApiChartToLocal(result.chart);
      // Only the newest request updates the display; callers still get their data.
      if (requestId === latestRequest.current) setCurrentChart(chartData);
      return chartData;
    } catch (error) {
      console.error('Chart generation failed:', error);
      return fail(ChartApiService.describeError(error));
    } finally {
      pendingRequests.current -= 1;
      if (pendingRequests.current === 0) setIsGenerating(false);
    }
  }, [user, activePerson, activePersonData]);

  /**
   * Load existing charts for the user
   */
  const getUserCharts = useCallback(async (): Promise<ChartData[]> => {
    if (!user?.id) return [];
    setIsLoadingChart(true);
    try {
      const charts = await ChartApiService.getUserCharts(user.id);
      return charts.filter(chart => chart.userId === user.id);
    } catch (error) {
      console.error('Error fetching user charts:', error);
      return [];
    } finally {
      setIsLoadingChart(false);
    }
  }, [user?.id]);

  /**
   * Delete a chart
   */
  const deleteChart = useCallback(async (chartId: string): Promise<boolean> => {
    if (!user?.id) return false;
    try {
      const success = await ChartApiService.deleteChart(chartId, user.id);
      if (success && currentChart?.id === chartId) {
        setCurrentChart(null);
      }
      return success;
    } catch (error) {
      console.error('Error deleting chart:', error);
      return false;
    }
  }, [user?.id, currentChart?.id]);

  /**
   * Generate share link for a chart
   */
  const shareChart = useCallback(async (chartId: string): Promise<string | null> => {
    if (!user?.id) return null;
    try {
      const userCharts = await getUserCharts();
      const latestChart = activePersonData ?
        ChartApiService.findMatchingChart(userCharts, activePersonData) :
        null;
      const actualChartId = latestChart?.id || chartId || currentChart?.id;
      if (!actualChartId) return null;
      return await ChartApiService.shareChart(actualChartId, user.id);
    } catch (error) {
      console.error('Error generating share link:', error);
      return null;
    }
  }, [user?.id, activePersonData, getUserCharts, currentChart?.id]);

  /**
   * Clear current chart (for person switching)
   */
  const clearChart = useCallback(() => {
    latestRequest.current += 1;
    setCurrentChart(null);
  }, []);

  return {
    cachedChart: currentChart,
    isGenerating,
    isLoadingCache: isLoadingChart,
    hasExistingChart: !!currentChart,
    generateChart,
    getUserCharts,
    deleteChart,
    shareChart,
    clearCache: clearChart,
    setChart: setCurrentChart,
  };
};