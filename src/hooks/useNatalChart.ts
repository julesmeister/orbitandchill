/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useCallback, useEffect, useRef } from 'react';
import { useUserStore } from '@/store/userStore';
import { usePeopleAPI } from '@/hooks/usePeopleAPI';
import { Person } from '@/types/people';
import { BirthData } from '@/types/user';
import { NatalChartData, ChartData, GenerateChartRequest, GenerateChartParams } from '@/types/chart';
import { ChartApiService } from '@/services/chartApiService';
import { getValidCoordinates, areCoordinatesValid } from '@/utils/geocoding';

/**
 * Chart hook working directly with the API.
 * Concurrent requests for the same birth data share one in-flight promise.
 */
export const useNatalChart = (selectedPerson?: Person | null) => {
  const { user } = useUserStore();
  const { defaultPerson } = usePeopleAPI();

  const [currentChart, setCurrentChart] = useState<NatalChartData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingChart, setIsLoadingChart] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const inFlightRef = useRef<{ key: string; promise: Promise<NatalChartData | null> } | null>(null);

  const activePerson = selectedPerson || defaultPerson;

  const activePersonData = (() => {
    if (selectedPerson && selectedPerson.relationship !== 'self') {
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

  const fail = (message: string): null => {
    ChartApiService.setLastErrorMessage(message);
    setLastError(message);
    return null;
  };

  /**
   * Generate a new chart via API
   */
  const generateChart = useCallback(async (
    formData?: GenerateChartParams,
    forceRegenerate: boolean = false
  ): Promise<NatalChartData | null> => {
    ChartApiService.setLastErrorMessage(null);
    setLastError(null);

    let currentUser = user;
    if (!currentUser?.id) {
      try {
        const userStore = useUserStore.getState();
        await userStore.ensureAnonymousUser();
        currentUser = useUserStore.getState().user;
      } catch (error) {
        console.error('generateChart: ensureAnonymousUser failed', error);
      }
      if (!currentUser?.id) {
        console.error('generateChart: Failed to create anonymous user');
        return fail('Your profile is still loading. Please wait a moment and try again.');
      }
    }

    let dataToUse = formData || (activePersonData ? {
      name: ((activePerson as any)?.name || currentUser?.username || 'Natal Chart') as string,
      dateOfBirth: activePersonData.dateOfBirth,
      timeOfBirth: activePersonData.timeOfBirth,
      locationOfBirth: activePersonData.locationOfBirth,
      coordinates: activePersonData.coordinates
    } : null);

    if (dataToUse && !areCoordinatesValid(dataToUse.coordinates) && dataToUse.locationOfBirth) {
      try {
        const geocodedCoordinates = await getValidCoordinates(
          dataToUse.locationOfBirth,
          dataToUse.coordinates
        );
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
      return fail('Birth date, time, or location is incomplete. Please select a location from the list and try again.');
    }

    const validData = dataToUse;
    const userId = currentUser.id;
    const key = [
      userId,
      validData.name || '',
      validData.dateOfBirth,
      validData.timeOfBirth,
      validData.coordinates.lat,
      validData.coordinates.lon
    ].join('|');

    if (inFlightRef.current && inFlightRef.current.key === key) {
      return inFlightRef.current.promise;
    }

    const run = (async (): Promise<NatalChartData | null> => {
      setIsGenerating(true);
      try {
        const requestData: GenerateChartRequest = {
          userId,
          subjectName: validData.name || 'Natal Chart',
          dateOfBirth: validData.dateOfBirth,
          timeOfBirth: validData.timeOfBirth,
          locationOfBirth: validData.locationOfBirth || 'Unknown location',
          coordinates: validData.coordinates,
          chartType: 'natal',
          forceRegenerate
        };

        const result = await ChartApiService.generateChart(requestData);
        if (!result.chart) {
          throw new Error('No chart data returned from API');
        }

        const chartData = ChartApiService.transformApiChartToLocal(result.chart);
        setCurrentChart(chartData);
        return chartData;
      } catch (error: any) {
        console.error('Chart generation failed:', error);
        const message = ChartApiService.getLastErrorMessage() ||
          (error && error.message ? String(error.message) : 'Unable to generate your chart. Please try again.');
        return fail(message);
      } finally {
        setIsGenerating(false);
        if (inFlightRef.current && inFlightRef.current.key === key) {
          inFlightRef.current = null;
        }
      }
    })();

    inFlightRef.current = { key, promise: run };
    return run;
  }, [user?.id, activePerson?.name, user?.username, activePersonData]);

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
    setCurrentChart(null);
  }, []);

  useEffect(() => {
    if (user?.id && activePersonData?.dateOfBirth) {
      getUserCharts();
    }
  }, [user?.id, activePersonData?.dateOfBirth, getUserCharts]);

  return {
    cachedChart: currentChart,
    isGenerating,
    isLoadingCache: isLoadingChart,
    hasExistingChart: !!currentChart,
    lastError,
    generateChart,
    getUserCharts,
    deleteChart,
    shareChart,
    clearCache: clearChart,
  };
};
