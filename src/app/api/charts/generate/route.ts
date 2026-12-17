/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { ChartService } from '@/db/services/chartService';
import { UserService } from '@/db/services/userService';
import { generateNatalChart } from '@/utils/natalChart';
import { detectStelliums } from '@/utils/stelliumDetection';

declare global {
  // eslint-disable-next-line no-var
  var lastChartRequest: { userId: string; timestamp: number } | undefined;
}

type ChartType = 'natal' | 'transit' | 'synastry' | 'composite';

interface NormalizedChartRequest {
  userId: string;
  subjectName: string;
  dateOfBirth: string;
  timeOfBirth: string;
  locationOfBirth: string;
  coordinates: { lat: string; lon: string };
  latitude: number;
  longitude: number;
  chartType: ChartType;
  title?: string;
  description?: string;
  theme?: string;
  isPublic: boolean;
  forceRegenerate: boolean;
}

interface CalculatedChart {
  svg: string;
  metadata: any;
}

type NormalizeResult =
  | { ok: true; value: NormalizedChartRequest }
  | { ok: false; issues: string[] };

const CALCULATION_TIMEOUT_MS = 20000;
const CACHE_LOOKUP_TIMEOUT_MS = 4000;
const SAVE_TIMEOUT_MS = 8000;
const PROFILE_UPDATE_TIMEOUT_MS = 4000;
const ANALYTICS_TIMEOUT_MS = 1500;
const CHART_TYPES: ChartType[] = ['natal', 'transit', 'synastry', 'composite'];

const inFlightCalculations = new Map<string, Promise<CalculatedChart>>();

function createRequestId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

function isTimeoutError(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as any).name === 'TimeoutError';
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`${label} timed out after ${ms}ms`);
      error.name = 'TimeoutError';
      reject(error);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function errorResponse(status: number, code: string, message: string, requestId: string, detail?: string) {
  const body: Record<string, unknown> = { success: false, error: message, code, requestId };
  if (detail && process.env.NODE_ENV !== 'production') body.detail = detail;
  return NextResponse.json(body, { status });
}

function toText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function isDigits(value: string): boolean {
  if (!value) return false;
  for (const ch of value) {
    if (ch < '0' || ch > '9') return false;
  }
  return true;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function normalizeDate(raw: string): string | null {
  const parts = raw.split('-');
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (y.length !== 4 || !isDigits(y) || !isDigits(m) || !isDigits(d)) return null;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (year < 1000 || year > 2999 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return null;
  }
  return `${y}-${pad2(month)}-${pad2(day)}`;
}

function normalizeTime(raw: string): string | null {
  const parts = raw.split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  for (const part of parts) {
    if (!isDigits(part) || part.length > 2) return null;
  }
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  const second = parts.length === 3 ? Number(parts[2]) : 0;
  if (hour > 23 || minute > 59 || second > 59) return null;
  const base = `${pad2(hour)}:${pad2(minute)}`;
  return parts.length === 3 ? `${base}:${pad2(second)}` : base;
}

function normalizeRequest(raw: unknown): NormalizeResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, issues: ['Request body must be a JSON object'] };
  }
  const body = raw as Record<string, any>;
  const issues: string[] = [];

  const userId = toText(body.userId);
  if (!userId) issues.push('userId is required');

  const dateOfBirth = normalizeDate(toText(body.dateOfBirth));
  if (!dateOfBirth) issues.push('dateOfBirth must be a valid date in YYYY-MM-DD format');

  const timeOfBirth = normalizeTime(toText(body.timeOfBirth));
  if (!timeOfBirth) issues.push('timeOfBirth must be a valid 24-hour time in HH:MM format');

  const coords = body.coordinates && typeof body.coordinates === 'object' ? body.coordinates : {};
  const latText = toText(coords.lat);
  const lonText = toText(coords.lon);
  const latitude = latText ? Number(latText) : NaN;
  const longitude = lonText ? Number(lonText) : NaN;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    issues.push('coordinates.lat must be a number between -90 and 90');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    issues.push('coordinates.lon must be a number between -180 and 180');
  }

  if (issues.length > 0 || !dateOfBirth || !timeOfBirth) {
    return { ok: false, issues };
  }

  const chartTypeText = toText(body.chartType) as ChartType;
  const chartType: ChartType = CHART_TYPES.indexOf(chartTypeText) >= 0 ? chartTypeText : 'natal';

  return {
    ok: true,
    value: {
      userId,
      subjectName: toText(body.subjectName) || 'Natal Chart',
      dateOfBirth,
      timeOfBirth,
      locationOfBirth: toText(body.locationOfBirth) || 'Unknown location',
      coordinates: { lat: latText, lon: lonText },
      latitude,
      longitude,
      chartType,
      title: toText(body.title) || undefined,
      description: toText(body.description) || undefined,
      theme: toText(body.theme) || undefined,
      isPublic: body.isPublic === true,
      forceRegenerate: body.forceRegenerate === true,
    },
  };
}

async function calculateChart(req: NormalizedChartRequest): Promise<CalculatedChart> {
  const result: any = await generateNatalChart({
    name: req.subjectName,
    dateOfBirth: req.dateOfBirth,
    timeOfBirth: req.timeOfBirth,
    locationOfBirth: req.locationOfBirth,
    coordinates: req.coordinates,
  });

  const svg = result && typeof result.svg === 'string' ? result.svg : '';
  if (svg.indexOf('<svg') === -1) {
    throw new Error('Calculation finished but produced no SVG drawing');
  }

  const meta = result.metadata || {};
  if (!meta.chartData) {
    console.warn('[chart] calculation returned no chartData; planets and aspects may be missing');
  }

  return {
    svg,
    metadata: {
      name: req.subjectName,
      birthData: {
        dateOfBirth: req.dateOfBirth,
        timeOfBirth: req.timeOfBirth,
        locationOfBirth: req.locationOfBirth,
        coordinates: req.coordinates,
      },
      chartData: meta.chartData,
      generatedAt: meta.generatedAt || new Date().toISOString(),
      timeZone: meta.timeZone,
      utcOffset: meta.utcOffset,
      version: '1.1.0',
    },
  };
}

function calculateOnce(req: NormalizedChartRequest): Promise<CalculatedChart> {
  const key = [
    req.subjectName,
    req.dateOfBirth,
    req.timeOfBirth,
    req.latitude.toFixed(6),
    req.longitude.toFixed(6),
  ].join('|');

  const existing = inFlightCalculations.get(key);
  if (existing) return existing;

  const pending = withTimeout(calculateChart(req), CALCULATION_TIMEOUT_MS, 'Chart calculation').finally(() => {
    inFlightCalculations.delete(key);
  });
  inFlightCalculations.set(key, pending);
  return pending;
}

async function findCachedChart(req: NormalizedChartRequest, requestId: string): Promise<any | null> {
  if (req.forceRegenerate) return null;
  try {
    const cached: any = await withTimeout(
      Promise.resolve(
        ChartService.findExistingChart(req.userId, req.dateOfBirth, req.timeOfBirth, req.latitude, req.longitude)
      ),
      CACHE_LOOKUP_TIMEOUT_MS,
      'Cache lookup'
    );
    if (cached && typeof cached.chartData === 'string' && cached.chartData.indexOf('<svg') >= 0) {
      return cached;
    }
    return null;
  } catch (error) {
    console.warn(`[chart ${requestId}] cache lookup skipped: ${describeError(error)}`);
    return null;
  }
}

async function saveChart(
  req: NormalizedChartRequest,
  calculated: CalculatedChart,
  requestId: string
): Promise<{ chart: any | null; warning?: string }> {
  try {
    const saved = await withTimeout(
      Promise.resolve(
        ChartService.createChart({
          userId: req.userId,
          subjectName: req.subjectName,
          dateOfBirth: req.dateOfBirth,
          timeOfBirth: req.timeOfBirth,
          locationOfBirth: req.locationOfBirth,
          latitude: req.latitude,
          longitude: req.longitude,
          chartType: req.chartType,
          title: req.title,
          description: req.description,
          theme: req.theme,
          isPublic: req.isPublic,
          chartData: calculated.svg,
          metadata: calculated.metadata,
        })
      ),
      SAVE_TIMEOUT_MS,
      'Chart save'
    );
    if (saved) return { chart: saved };
    return { chart: null, warning: 'Database unavailable' };
  } catch (error) {
    console.error(`[chart ${requestId}] save failed, returning temporary chart: ${describeError(error)}`);
    return { chart: null, warning: describeError(error) };
  }
}

function buildTemporaryChart(req: NormalizedChartRequest, calculated: CalculatedChart) {
  const now = new Date();
  return {
    id: 'temp-' + now.getTime(),
    userId: req.userId,
    subjectName: req.subjectName,
    dateOfBirth: req.dateOfBirth,
    timeOfBirth: req.timeOfBirth,
    locationOfBirth: req.locationOfBirth,
    latitude: req.latitude,
    longitude: req.longitude,
    chartType: req.chartType,
    title: req.title,
    description: req.description,
    theme: req.theme || 'default',
    isPublic: false,
    chartData: calculated.svg,
    metadata: calculated.metadata,
    createdAt: now,
    updatedAt: now,
  };
}

function trackAnalytics(data: Record<string, unknown>): void {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ANALYTICS_TIMEOUT_MS);
  fetch(`${baseUrl}/api/analytics/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'chart_generated', data }),
    signal: controller.signal,
  })
    .catch(() => undefined)
    .finally(() => clearTimeout(timer));
}

async function updateUserChartProfile(userId: string, metadata: any, requestId: string): Promise<void> {
  if (!metadata || !metadata.chartData) return;
  try {
    const stellium: any = detectStelliums(metadata.chartData);
    const update: any = { hasNatalChart: true };
    if (stellium && stellium.signStelliums && stellium.signStelliums.length > 0) {
      update.stelliumSigns = stellium.signStelliums;
    }
    if (stellium && stellium.houseStelliums && stellium.houseStelliums.length > 0) {
      update.stelliumHouses = stellium.houseStelliums;
    }
    if (stellium && stellium.sunSign) {
      update.sunSign = stellium.sunSign;
    }
    if (stellium && stellium.detailedStelliums && stellium.detailedStelliums.length > 0) {
      update.detailedStelliums = stellium.detailedStelliums;
    }
    await withTimeout(Promise.resolve(UserService.updateUser(userId, update)), PROFILE_UPDATE_TIMEOUT_MS, 'Profile update');
  } catch (error) {
    console.warn(`[chart ${requestId}] profile update skipped: ${describeError(error)}`);
  }
}

export async function POST(request: NextRequest) {
  const requestId = createRequestId();
  const startedAt = Date.now();

  let raw: unknown;
  try {
    const text = await request.text();
    if (!text || !text.trim()) {
      return errorResponse(400, 'INVALID_JSON', 'Request body is required', requestId);
    }
    raw = JSON.parse(text);
  } catch (error) {
    return errorResponse(400, 'INVALID_JSON', 'Invalid JSON in request body', requestId, describeError(error));
  }

  const parsed = normalizeRequest(raw);
  if (!parsed.ok) {
    console.warn(`[chart ${requestId}] validation failed: ${parsed.issues.join('; ')}`);
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid birth data: ' + parsed.issues.join('; '),
        code: 'VALIDATION_ERROR',
        issues: parsed.issues,
        requestId,
      },
      { status: 400 }
    );
  }
  const req = parsed.value;

  try {
    const cached = await findCachedChart(req, requestId);
    if (cached) {
      trackAnalytics({ chartType: req.chartType, userId: req.userId, chartId: cached.id, cached: true, source: 'api_cache' });
      return NextResponse.json({ success: true, chart: cached, cached: true, persisted: true, requestId });
    }

    let calculated: CalculatedChart;
    try {
      calculated = await calculateOnce(req);
    } catch (error) {
      const timedOut = isTimeoutError(error);
      console.error(`[chart ${requestId}] calculation failed: ${describeError(error)}`);
      return errorResponse(
        timedOut ? 504 : 500,
        timedOut ? 'CALCULATION_TIMEOUT' : 'CALCULATION_FAILED',
        timedOut
          ? 'Chart calculation took too long. Please try again.'
          : 'We could not calculate this chart. Please verify the birth date, time, and location.',
        requestId,
        describeError(error)
      );
    }

    const saveResult = await saveChart(req, calculated, requestId);

    if (saveResult.chart) {
      trackAnalytics({
        chartType: req.chartType,
        userId: req.userId,
        chartId: saveResult.chart.id,
        isPublic: req.isPublic,
        source: 'api_endpoint',
      });
      await updateUserChartProfile(req.userId, calculated.metadata, requestId);
      console.info(`[chart ${requestId}] generated and saved in ${Date.now() - startedAt}ms`);
      return NextResponse.json({ success: true, chart: saveResult.chart, cached: false, persisted: true, requestId });
    }

    console.info(`[chart ${requestId}] generated (not saved) in ${Date.now() - startedAt}ms`);
    return NextResponse.json({
      success: true,
      chart: buildTemporaryChart(req, calculated),
      cached: false,
      temporary: true,
      persisted: false,
      warning: 'Chart generated but could not be saved: ' + (saveResult.warning || 'unknown reason'),
      requestId,
    });
  } catch (error) {
    console.error(`[chart ${requestId}] unexpected failure: ${describeError(error)}`);
    return errorResponse(
      500,
      'INTERNAL_ERROR',
      'Unexpected error while generating the chart. Please try again.',
      requestId,
      describeError(error)
    );
  }
}
