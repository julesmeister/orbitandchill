/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { BirthData } from '@/types/user';
import {
  NatalChartData,
  ChartData,
  GenerateChartRequest,
  GenerateChartResponse
} from '@/types/chart';

const GENERATE_TIMEOUT_MS = 30000;
const GENERATE_MAX_ATTEMPTS = 2;
const RETRY_BASE_DELAY_MS = 800;
const RETRYABLE_STATUSES = [502, 503, 504];
const DEFAULT_ERROR_MESSAGE = 'Unable to generate your chart. Please try again.';

let lastGenerationErrorMessage: string | null = null;

export class ChartGenerationError extends Error {
  code: string;
  status: number;
  retryable: boolean;
  requestId?: string;

  constructor(message: string, code: string, status: number = 0, retryable: boolean = false, requestId?: string) {
    super(message);
    this.name = 'ChartGenerationError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
    this.requestId = requestId;
  }
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function toChartGenerationError(error: unknown): ChartGenerationError {
  if (error && typeof error === 'object' && (error as any).name === 'ChartGenerationError') {
    return error as ChartGenerationError;
  }
  const message = error instanceof Error && error.message ? error.message : DEFAULT_ERROR_MESSAGE;
  return new ChartGenerationError(message, 'UNKNOWN');
}

/**
 * API service for chart operations
 */
export class ChartApiService {
  /**
   * Last user-facing chart generation error (null when the last attempt succeeded)
   */
  static getLastErrorMessage(): string | null {
    return lastGenerationErrorMessage;
  }

  static setLastErrorMessage(message: string | null): void {
    lastGenerationErrorMessage = message;
  }

  /**
   * Generate a new chart via API with timeout, limited retry, and structured errors
   */
  static async generateChart(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    lastGenerationErrorMessage = null;
    let lastError: ChartGenerationError | null = null;

    for (let attempt = 1; attempt <= GENERATE_MAX_ATTEMPTS; attempt++) {
      try {
        return await ChartApiService.requestChartOnce(request);
      } catch (error) {
        const chartError = toChartGenerationError(error);
        lastError = chartError;
        console.error(
          `Chart generation attempt ${attempt}/${GENERATE_MAX_ATTEMPTS} failed [${chartError.code}]`,
          chartError.message,
          chartError.requestId ? `requestId=${chartError.requestId}` : ''
        );
        if (!chartError.retryable || attempt === GENERATE_MAX_ATTEMPTS) break;
        await wait(RETRY_BASE_DELAY_MS * attempt);
      }
    }

    const finalError = lastError || new ChartGenerationError(DEFAULT_ERROR_MESSAGE, 'UNKNOWN');
    lastGenerationErrorMessage = finalError.message;
    throw finalError;
  }

  private static async requestChartOnce(request: GenerateChartRequest): Promise<GenerateChartResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch('/api/charts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
    } catch (error) {
      const aborted = controller.signal.aborted;
      throw new ChartGenerationError(
        aborted
          ? 'Chart generation timed out. Please try again.'
          : 'Could not reach the chart service. Check your connection and try again.',
        aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        0,
        true
      );
    } finally {
      clearTimeout(timer);
    }

    let text = '';
    try {
      text = await response.text();
    } catch (error) {
      text = '';
    }

    let body: any = null;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch (error) {
        body = null;
      }
    }

    if (!response.ok) {
      let message = body && body.error ? String(body.error) : `Chart service returned HTTP ${response.status}`;
      if (body && body.detail && process.env.NODE_ENV !== 'production') {
        message += ` (${body.detail})`;
      }
      const code = body && body.code ? String(body.code) : (response.status >= 500 ? 'SERVER_ERROR' : 'REQUEST_ERROR');
      const retryable = RETRYABLE_STATUSES.indexOf(response.status) >= 0;
      throw new ChartGenerationError(message, code, response.status, retryable, body ? body.requestId : undefined);
    }

    if (!body) {
      throw new ChartGenerationError('The chart service returned an unreadable response.', 'INVALID_RESPONSE', response.status);
    }

    if (!body.success || !body.chart) {
      throw new ChartGenerationError(
        body.error ? String(body.error) : 'The chart service returned no chart.',
        'INVALID_RESPONSE',
        response.status,
        false,
        body.requestId
      );
    }

    const svg = body.chart.chartData;
    if (typeof svg !== 'string' || svg.indexOf('<svg') === -1) {
      throw new ChartGenerationError('The chart service returned a chart without drawing data.', 'INVALID_RESPONSE', response.status, false, body.requestId);
    }

    if (body.temporary) {
      console.warn('Chart generated but not saved:', body.warning || 'unknown reason');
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
        timeZone: apiChart.metadata?.timeZone,
        utcOffset: apiChart.metadata?.utcOffset
      }
    };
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
