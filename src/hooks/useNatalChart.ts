/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef } from 'react';
import { useUserStore } from '@/store/userStore';
import { useOwnerChartStore } from '@/store/ownerChartStore';
import { NatalChartData, ChartData, GenerateChartRequest, GenerateChartParams } from '@/types/chart';
import { ChartApiService } from '@/services/chartApiService';
import { getValidCoordinates, areCoordinatesValid } from '@/utils/geocoding';
import { ownerChartFor, shouldPublishOwnerChart } from '@/lib/chart-session/ownerChart';

export interface GenerateChartOptions {
  /** True when the caller is charting the account owner. Only these charts become the shared owner chart. */
  owner?: boolean;
}

/**
 * Chart generation service (architecture batch 5).
 * - It NEVER decides whose chart to draw: callers always pass the birth data.
 *   (The chart page decides via resolveChartSubject; other callers pass the owner's data.)
 * - cachedChart is the account owner's chart shared across pages, and only while it
 *   still matches the owner's current birth data.
 * - Failures return null and record a user-facing reason in ChartApiService.getLastError().
 */
export const useNatalChart = () => {
  const { user } = useUserStore();
  const entry = useOwnerChartStore(s => s.entry);
  const publish = useOwnerChartStore(s => s.publish);
  const clearOwnerChart = useOwnerChartStore(s => s.clear);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingChart, setIsLoadingChart] = useState(false);
  const pendingRequests = useRef(0);

  const cachedChart = ownerChartFor(entry, user?.id, user?.birthData);

  const generateChart = useCallback(async (
    formData?: GenerateChartParams,
    forceRegenerate: boolean = false,
    options?: GenerateChartOptions
  ): Promise<NatalChartData | null> => {
    ChartApiService.setLastError(null);
    const fail = (message: string): null => {
      ChartApiService.setLastError(message);
      return null;
    };

    if (!formData) {
      return fail('No birth details were provided for this chart.');
    }

    let currentUser = useUserStore.getState().user;
    if (!currentUser?.id) {
      try {
        await useUserStore.getState().ensureAnonymousUser();
      } catch (error) {
        console.error('generateChart: ensureAnonymousUser failed', error);
      }
      currentUser = useUserStore.getState().user;
      if (!currentUser?.id) {
        return fail('Your profile is still loading. Please wait a moment and try again.');
      }
    }

    const userId = currentUser.id;
    const fallbackName = currentUser.username || 'Natal Chart';
    let dataToUse: GenerateChartParams = formData;

    if (!areCoordinatesValid(dataToUse.coordinates) && dataToUse.locationOfBirth) {
      try {
        const geocoded = await getValidCoordinates(dataToUse.locationOfBirth, dataToUse.coordinates);
        if (geocoded) dataToUse = { ...dataToUse, coordinates: geocoded };
      } catch (error) {
        console.error('Failed to geocode location:', error);
      }
    }

    if (!dataToUse.dateOfBirth || !dataToUse.timeOfBirth || !areCoordinatesValid(dataToUse.coordinates)) {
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

    if (process.env.NODE_ENV !== 'production') {
      console.info('[chart-gen] request', {
        subject: requestData.subjectName,
        date: requestData.dateOfBirth,
        time: requestData.timeOfBirth,
        owner: options?.owner === true,
        force: forceRegenerate,
      });
    }

    const publishIfOwner = (chart: NatalChartData) => {
      const ownerBirth = useUserStore.getState().user?.birthData;
      if (ownerBirth && shouldPublishOwnerChart(options?.owner === true, ownerBirth, dataToUse)) {
        publish(userId, ownerBirth, chart);
      }
    };

    const cached = !forceRegenerate ? ChartApiService.getCachedChart(requestData) : null;
    if (cached) {
      const chartData = ChartApiService.transformApiChartToLocal(cached);
      publishIfOwner(chartData);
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
      publishIfOwner(chartData);
      return chartData;
    } catch (error) {
      console.error('Chart generation failed:', error);
      return fail(ChartApiService.describeError(error));
    } finally {
      pendingRequests.current -= 1;
      if (pendingRequests.current === 0) setIsGenerating(false);
    }
  }, [publish]);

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

  const deleteChart = useCallback(async (chartId: string): Promise<boolean> => {
    if (!user?.id) return false;
    try {
      const success = await ChartApiService.deleteChart(chartId, user.id);
      if (success && useOwnerChartStore.getState().entry?.chart.id === chartId) {
        clearOwnerChart();
      }
      return success;
    } catch (error) {
      console.error('Error deleting chart:', error);
      return false;
    }
  }, [user?.id, clearOwnerChart]);

  /** Share exactly the given chart; no lookup by birth data (which can match another person). */
  const shareChart = useCallback(async (chartId: string): Promise<string | null> => {
    if (!user?.id || !chartId) return null;
    try {
      return await ChartApiService.shareChart(chartId, user.id);
    } catch (error) {
      console.error('Error generating share link:', error);
      return null;
    }
  }, [user?.id]);

  const setChart = useCallback((chart: NatalChartData | null) => {
    const current = useUserStore.getState().user;
    if (!chart) {
      clearOwnerChart();
      return;
    }
    if (current?.id && current.birthData) publish(current.id, current.birthData, chart);
  }, [publish, clearOwnerChart]);

  return {
    cachedChart,
    isGenerating,
    isLoadingCache: isLoadingChart,
    hasExistingChart: !!cachedChart,
    generateChart,
    getUserCharts,
    deleteChart,
    shareChart,
    clearCache: clearOwnerChart,
    setChart,
  };
};
