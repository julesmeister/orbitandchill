/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { BirthData } from '@/types/user';
import {
  NatalChartData,
  ChartData,
  GenerateChartRequest,
  GenerateChartResponse
} from '@/types/chart';

const CHART_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHED_CHARTS = 20;
const REQUEST_TIMEOUT_MS = 30000;
const MAX_ATTEMPTS = 2;
const RETRYABLE_STATUSES = [502, 503];
const DEFAULT_ERROR = 'Unable to generate your chart. Please try again.';

const chartCache = new Map<string, { chart: ChartData; expiresAt: number }>();
const inFlightCharts = new Map<string, { userId: string; result: Promise<GenerateChartResponse> }>();
let lastGenerationError: string | null = null;

export class ChartRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;
  readonly requestId?: string;

  constructor(message: string, status: number, code: string, retryable: boolean, requestId?: string) {
    super(message);
    this.name = 'ChartRequestError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
    this.requestId = requestId;
  }
}

function chartCacheKey(request: GenerateChartRequest): string {
  return JSON.stringify([
    request.userId, request.chartType, request.subjectName, request.dateOfBirth,
    request.timeOfBirth, request.locationOfBirth,
    parseFloat(request.coordinates.lat), parseFloat(request.coordinates.lon),
  ]);
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * API service for chart operations
 */
export class ChartApiService {
  /** Last user-facing chart generation error, shared across hook instances and pages. */
  static getLastError(): string | null {
    return lastGenerationError;
  }

  static setLastError(message: string | null): void {
    lastGenerationError = message;
  }

  static describeError(error: unknown): string {
    if (error instanceof Error && error.message) return error.message;
    return DEFAULT_ERROR;
  }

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
   * Generate a new chart via API (cached, de-duplicated, with timeout and a limited retry)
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

    const pending = this.requestChartWithRetry(request).then((result) => {
      if (result.chart && String(result.chart.userId ?? '').trim() !== String(request.userId).trim()) {
        console.error('[chart-gen] owner mismatch', { chartOwner: result.chart.userId, requested: request.userId, chartId: result.chart.id });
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
      const result = await pending;
      lastGenerationError = null;
      return result;
    } catch (error) {
      lastGenerationError = this.describeError(error);
      throw error;
    } finally {
      if (inFlightCharts.get(key)?.result === pending) inFlightCharts.delete(key);
    }
  }

  private static async requestChartWithRetry(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    let lastError: unknown = null;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        return await this.requestChart(request);
      } catch (error) {
        lastError = error;
        const retryable = error instanceof ChartRequestError && error.retryable;
        console.error(`Chart request attempt ${attempt}/${MAX_ATTEMPTS} failed:`, error);
        if (!retryable || attempt === MAX_ATTEMPTS) break;
        await wait(700 * attempt);
      }
    }
    throw lastError instanceof Error ? lastError : new Error(DEFAULT_ERROR);
  }

  private static async requestChart(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch('/api/charts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
    } catch (networkError) {
      const timedOut = controller.signal.aborted;
      throw new ChartRequestError(
        timedOut
          ? 'Chart generation timed out. Please try again.'
          : 'Could not reach the chart service. Check your connection and try again.',
        0,
        timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
        !timedOut
      );
    } finally {
      clearTimeout(timer);
    }

    // Read the body exactly once, then interpret it.
    const text = await response.text().catch(() => '');
    let body: any = null;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch (parseError) {
        body = null;
      }
    }
    const requestId: string | undefined = body && typeof body.requestId === 'string' ? body.requestId : undefined;
    const ref = requestId ? ` (ref ${requestId})` : '';

    if (!response.ok) {
      let message = body && typeof body.error === 'string' && body.error
        ? body.error
        : `Chart service returned HTTP ${response.status}`;
      if (body && typeof body.detail === 'string' && body.detail && process.env.NODE_ENV !== 'production') {
        message += ` - ${body.detail}`;
      }
      throw new ChartRequestError(
        message + ref,
        response.status,
        body && body.code ? String(body.code) : `HTTP_${response.status}`,
        RETRYABLE_STATUSES.includes(response.status),
        requestId
      );
    }

    if (!body || !body.success || !body.chart) {
      throw new ChartRequestError((body && body.error ? String(body.error) : 'The chart service returned no chart.') + ref, response.status, 'INVALID_RESPONSE', false, requestId);
    }
    if (typeof body.chart.chartData !== 'string' || !body.chart.chartData.includes('<svg')) {
      throw new ChartRequestError('The chart service returned a chart without a drawing.' + ref, response.status, 'INVALID_RESPONSE', false, requestId);
    }
    if (body.temporary) {
      console.warn('Chart generated but not saved:', body.warning || 'unknown reason', requestId || '');
    }
    return body as GenerateChartResponse;
  }

  /**
   * Get all charts for a user
   */
  static async getUserCharts(userId: string): Promise<ChartData[]> {
    const response = await fetch(`/api/charts/user/${userId}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch user charts');
    }
    const result = await response.json();
    if (!result.success) {
      throw new Error('Failed to fetch user charts');
    }
    return result.charts || [];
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
        headers: { 'Content-Type': 'application/json' },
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
    const latitude: any = (apiChart as any).latitude;
    const longitude: any = (apiChart as any).longitude;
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
            lat: latitude === null || latitude === undefined ? '' : String(latitude),
            lon: longitude === null || longitude === undefined ? '' : String(longitude)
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
