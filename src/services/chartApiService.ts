/* eslint-disable @typescript-eslint/no-unused-vars */
import { BirthData } from '@/types/user';
import { 
  NatalChartData, 
  ChartData, 
  GenerateChartRequest, 
  GenerateChartResponse 
} from '@/types/chart';

const CHART_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHED_CHARTS = 20;
const chartCache = new Map<string, { chart: ChartData; expiresAt: number }>();
const inFlightCharts = new Map<string, { userId: string; result: Promise<GenerateChartResponse> }>();

function chartCacheKey(request: GenerateChartRequest): string {
  return JSON.stringify([
    request.userId, request.chartType, request.subjectName, request.dateOfBirth,
    request.timeOfBirth, request.locationOfBirth,
    parseFloat(request.coordinates.lat), parseFloat(request.coordinates.lon),
  ]);
}

/**
 * API service for chart operations
 */
export class ChartApiService {
  static getCachedChart(request: GenerateChartRequest): ChartData | null {
    const key = chartCacheKey(request);
    const entry = chartCache.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
      chartCache.delete(key);
      return null;
    }
    chartCache.delete(key);
    chartCache.set(key, entry);
    return entry.chart;
  }

  static invalidateUserCharts(userId: string): void {
    for (const [key, entry] of chartCache) {
      if (entry.chart.userId === userId) chartCache.delete(key);
    }
    for (const [key, pending] of inFlightCharts) {
      if (pending.userId === userId) inFlightCharts.delete(key);
    }
  }

  /**
   * Generate a new chart via API
   */
  static async generateChart(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    const key = chartCacheKey(request);
    if (request.forceRegenerate) {
      chartCache.delete(key);
      inFlightCharts.delete(key);
    } else {
      const cached = this.getCachedChart(request);
      if (cached) return { success: true, chart: cached, cached: true };
      const pending = inFlightCharts.get(key);
      if (pending) return pending.result;
    }

    const pending = this.requestChart(request).then((result) => {
      if (result.chart && result.chart.userId !== request.userId) {
        throw new Error('Chart owner does not match the requested user');
      }
      if (result.chart && !result.temporary && inFlightCharts.get(key)?.result === pending) {
        chartCache.delete(key);
        chartCache.set(key, { chart: result.chart, expiresAt: Date.now() + CHART_CACHE_TTL_MS });
        if (chartCache.size > MAX_CACHED_CHARTS) {
          const oldest = chartCache.keys().next().value;
          if (oldest !== undefined) chartCache.delete(oldest);
        }
      }
      return result;
    });
    inFlightCharts.set(key, { userId: request.userId, result: pending });
    try {
      return await pending;
    } finally {
      if (inFlightCharts.get(key)?.result === pending) inFlightCharts.delete(key);
    }
  }

  private static async requestChart(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    try {
      
      const response = await fetch('/api/charts/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        console.error('API response not ok:', response.status, response.statusText);
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          console.error('Failed to parse error response as JSON:', e);
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        throw new Error(errorData.error || 'Failed to generate chart');
      }

      let result;
      try {
        result = await response.json();
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        const responseText = await response.text();
        console.error('Response text:', responseText);
        throw new Error('Invalid response format from server');
      }
      
      if (!result.success || !result.chart) {
        console.error('Chart generation failed. Response:', result);
        throw new Error(`Chart generation failed - no chart data returned. Success: ${result.success}, Chart: ${!!result.chart}`);
      }

      return result;
    } catch (error) {
      console.error('Error in generateChart API call:', error);
      throw error;
    }
  }

  /**
   * Get all charts for a user
   */
  static async getUserCharts(userId: string): Promise<ChartData[]> {
    try {
      // No timeout - let the database query complete naturally
      const response = await fetch(`/api/charts/user/${userId}`, {
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user charts');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error('Failed to fetch user charts');
      }

      const charts = result.charts || [];
      return charts;
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * Delete a chart
   */
  static async deleteChart(chartId: string, userId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/charts/${chartId}?userId=${userId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete chart');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error('Chart deletion failed');
      }

      this.invalidateUserCharts(userId);
      return true;
    } catch (error) {
      console.error('Error deleting chart:', error);
      return false;
    }
  }

  /**
   * Generate share link for a chart
   */
  static async shareChart(chartId: string, userId: string): Promise<string | null> {
    try {
      const response = await fetch(`/api/charts/${chartId}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate share link');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error('Share link generation failed');
      }

      return result.shareUrl;
    } catch (error) {
      console.error('Error generating share link:', error);
      return null;
    }
  }

  /**
   * Transform API chart data to local format
   */
  static transformApiChartToLocal(apiChart: ChartData): NatalChartData {
    const transformed: any = {
      id: apiChart.id,
      svg: apiChart.chartData,
      metadata: {
        name: apiChart.subjectName,
        birthData: {
          dateOfBirth: apiChart.dateOfBirth,
          timeOfBirth: apiChart.timeOfBirth,
          locationOfBirth: apiChart.locationOfBirth,
          coordinates: {
            lat: apiChart.latitude.toString(),
            lon: apiChart.longitude.toString()
          }
        },
        generatedAt: apiChart.createdAt,
        chartData: apiChart.metadata?.chartData,
        // CRITICAL: Extract timezone data from API metadata
        timeZone: apiChart.metadata?.timeZone,
        utcOffset: apiChart.metadata?.utcOffset
      }
    };

    // CRITICAL: Preserve userId for validation
    transformed.userId = apiChart.userId;

    return transformed as NatalChartData;
  }

  /**
   * Find matching chart in a list based on birth data
   */
  static findMatchingChart(
    charts: ChartData[], 
    birthData: BirthData
  ): ChartData | undefined {
    return charts.find(chart => 
      chart.dateOfBirth === birthData.dateOfBirth &&
      chart.timeOfBirth === birthData.timeOfBirth &&
      Math.abs(chart.latitude - parseFloat(birthData.coordinates.lat)) < 0.0001 &&
      Math.abs(chart.longitude - parseFloat(birthData.coordinates.lon)) < 0.0001
    );
  }
}