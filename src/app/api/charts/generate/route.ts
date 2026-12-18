/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { after, NextRequest, NextResponse } from 'next/server';
import { ChartService } from '@/db/services/chartService';
import { UserService } from '@/db/services/userService';
import { generateNatalChart } from '@/utils/natalChart';
import { detectStelliums } from '@/utils/stelliumDetection';
import { normalizeChartRequest, NormalizedChartRequest } from '@/utils/chartRequestValidation';
import { ownedChart } from '@/lib/chart-session/chartOwner';
import { savedChartMatches } from '@/lib/chart-session/chartMatch';

// Global type for loop detection
declare global {
  // eslint-disable-next-line no-var
  var lastChartRequest: {
    userId: string;
    timestamp: number;
  } | undefined;
}

interface CalculatedChart {
  svg: string;
  metadata: any;
}

const CALCULATION_TIMEOUT_MS = 20000;
const LOOKUP_TIMEOUT_MS = 5000;
const SAVE_TIMEOUT_MS = 8000;

// Identical requests arriving together share one calculation.
const inFlightCalculations = new Map<string, Promise<CalculatedChart>>();

function newRequestId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === 'TimeoutError';
}

function withTimeout<T>(work: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`${label} timed out after ${ms}ms`);
      error.name = 'TimeoutError';
      reject(error);
    }, ms);
  });
  return Promise.race([work, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function errorResponse(status: number, code: string, message: string, requestId: string, detail?: string) {
  const body: Record<string, unknown> = { success: false, error: message, code, requestId };
  if (detail && process.env.NODE_ENV !== 'production') body.detail = detail;
  return NextResponse.json(body, { status });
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
  if (!svg.includes('<svg')) {
    throw new Error('Calculation finished but produced no chart drawing');
  }

  const meta = result.metadata || {};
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
      // CRITICAL: Include timezone data for birth details display
      timeZone: meta.timeZone,
      utcOffset: meta.utcOffset,
      version: '1.1.0',
    },
  };
}

function calculateOnce(req: NormalizedChartRequest): Promise<CalculatedChart> {
  const key = [req.subjectName, req.dateOfBirth, req.timeOfBirth, req.latitude.toFixed(6), req.longitude.toFixed(6)].join('|');
  const existing = inFlightCalculations.get(key);
  if (existing) return existing;
  const pending = withTimeout(calculateChart(req), CALCULATION_TIMEOUT_MS, 'Chart calculation').finally(() => {
    inFlightCalculations.delete(key);
  });
  inFlightCalculations.set(key, pending);
  return pending;
}

async function findSavedChart(req: NormalizedChartRequest, requestId: string): Promise<any | null> {
  if (req.forceRegenerate) return null;
  try {
    const chart: any = await withTimeout(
      Promise.resolve(ChartService.findExistingChart(
        req.userId,
        req.subjectName,
        req.dateOfBirth,
        req.timeOfBirth,
        req.locationOfBirth,
        req.latitude,
        req.longitude,
        req.chartType
      )),
      LOOKUP_TIMEOUT_MS,
      'Saved chart lookup'
    );
    if (chart && typeof chart.chartData === 'string' && chart.chartData.includes('<svg')) return chart;
  } catch (error) {
    console.warn(`[chart ${requestId}] saved chart lookup skipped: ${describe(error)}`);
  }
  return null;
}

/**
 * Charts reference users.id. Browsers can hold an anonymous user that never
 * reached the database, so recreate that row before saving.
 */
async function ensureChartOwner(req: NormalizedChartRequest, requestId: string): Promise<void> {
  if (!req.userId.startsWith('anon_')) return;
  try {
    const owner = await withTimeout(Promise.resolve(UserService.getUserById(req.userId)), LOOKUP_TIMEOUT_MS, 'Owner lookup');
    if (owner) return;
    await withTimeout(
      Promise.resolve(UserService.createUser({ id: req.userId, username: 'Anonymous', authProvider: 'anonymous' })),
      SAVE_TIMEOUT_MS,
      'Owner creation'
    );
    console.info(`[chart ${requestId}] recreated missing anonymous user ${req.userId}`);
  } catch (error) {
    console.warn(`[chart ${requestId}] owner check skipped: ${describe(error)}`);
  }
}

async function saveChart(
  req: NormalizedChartRequest,
  calculated: CalculatedChart,
  requestId: string
): Promise<{ chart: any | null; warning?: string }> {
  try {
    const saved = await withTimeout(
      Promise.resolve(ChartService.createChart({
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
      })),
      SAVE_TIMEOUT_MS,
      'Chart save'
    );
    if (saved) return { chart: saved };
    return { chart: null, warning: 'Database unavailable' };
  } catch (error) {
    console.error(`[chart ${requestId}] save failed, returning temporary chart: ${describe(error)}`);
    return { chart: null, warning: describe(error) };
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

function scheduleAnalytics(data: Record<string, unknown>): void {
  after(async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'chart_generated', data }),
      });
      if (!response.ok) console.warn('Chart analytics tracking failed:', response.status);
    } catch (analyticsError) {
      console.debug('Analytics tracking failed (non-critical):', analyticsError);
    }
  });
}

async function updateUserChartProfile(userId: string, metadata: any, requestId: string): Promise<void> {
  if (!metadata?.chartData) return;
  // Only charts of the account owner's own birth data may update the owner's astrology profile.
  const owner: any = await withTimeout(Promise.resolve(UserService.getUserById(userId)), LOOKUP_TIMEOUT_MS, 'Owner lookup').catch(() => null);
  const subjectBirth = metadata.birthData || {};
  if (!owner || owner.dateOfBirth !== subjectBirth.dateOfBirth || owner.timeOfBirth !== subjectBirth.timeOfBirth) {
    console.info(`[chart ${requestId}] chart subject is not the account owner; profile left unchanged`);
    return;
  }
  try {
    const stelliumResult: any = detectStelliums(metadata.chartData);
    const userUpdateData: any = { hasNatalChart: true };
    if (stelliumResult?.signStelliums?.length > 0) userUpdateData.stelliumSigns = stelliumResult.signStelliums;
    if (stelliumResult?.houseStelliums?.length > 0) userUpdateData.stelliumHouses = stelliumResult.houseStelliums;
    if (stelliumResult?.sunSign) userUpdateData.sunSign = stelliumResult.sunSign;
    if (stelliumResult?.detailedStelliums?.length > 0) userUpdateData.detailedStelliums = stelliumResult.detailedStelliums;
    await withTimeout(Promise.resolve(UserService.updateUser(userId, userUpdateData)), LOOKUP_TIMEOUT_MS, 'Profile update');
  } catch (error) {
    console.warn(`[chart ${requestId}] profile update skipped: ${describe(error)}`);
  }
}

export async function POST(request: NextRequest) {
  const requestId = newRequestId();
  const startedAt = Date.now();

  let raw: unknown;
  try {
    const bodyText = await request.text();
    if (!bodyText.trim()) {
      return errorResponse(400, 'EMPTY_BODY', 'Request body is required', requestId);
    }
    raw = JSON.parse(bodyText);
  } catch (error) {
    return errorResponse(400, 'INVALID_JSON', 'Invalid JSON in request body', requestId, describe(error));
  }

  const parsed = normalizeChartRequest(raw);
  if (!parsed.ok) {
    console.warn(`[chart ${requestId}] validation failed: ${parsed.issues.join('; ')}`);
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid birth details: ' + parsed.issues.join('; '),
        code: 'VALIDATION_ERROR',
        issues: parsed.issues,
        requestId,
      },
      { status: 400 }
    );
  }
  const req = parsed.value;

  // Track requests to prevent analytics loops
  const isLikelyLoop = !!global.lastChartRequest &&
    global.lastChartRequest.userId === req.userId &&
    global.lastChartRequest.timestamp > Date.now() - 5000;
  global.lastChartRequest = { userId: req.userId, timestamp: Date.now() };

  try {
    const savedLookup = ownedChart(await findSavedChart(req, requestId), req.userId);
    if (savedLookup.issue) console.warn(`[chart ${requestId}] found chart owner ${savedLookup.issue} (owner ${savedLookup.owner ?? 'none'})`);
    const savedChart = savedLookup.chart && savedChartMatches(savedLookup.chart, req) ? savedLookup.chart : null;
    if (savedLookup.chart && !savedChart) {
      console.warn(`[chart ${requestId}] saved chart ${savedLookup.chart.id} is for ${savedLookup.chart.subjectName} ${savedLookup.chart.dateOfBirth}, not ${req.subjectName} ${req.dateOfBirth}; recalculating`);
    }
    if (savedChart) {
      if (!isLikelyLoop) {
        scheduleAnalytics({
          chartType: req.chartType,
          userId: req.userId,
          chartId: savedChart.id,
          title: req.title || 'Natal Chart',
          theme: req.theme || 'default',
          cached: true,
          source: 'api_cache',
        });
      }
      return NextResponse.json({ success: true, chart: savedChart, cached: true, requestId });
    }

    let calculated: CalculatedChart;
    try {
      calculated = await calculateOnce(req);
    } catch (error) {
      const timedOut = isTimeout(error);
      console.error(`[chart ${requestId}] calculation failed: ${describe(error)}`);
      return errorResponse(
        timedOut ? 504 : 500,
        timedOut ? 'CALCULATION_TIMEOUT' : 'CALCULATION_FAILED',
        timedOut
          ? 'Chart calculation took too long. Please try again.'
          : 'We could not calculate this chart. Please check the birth date, time, and place.',
        requestId,
        describe(error)
      );
    }

    await ensureChartOwner(req, requestId);
    const saveResult = await saveChart(req, calculated, requestId);
    const saved = ownedChart(saveResult.chart, req.userId);
    if (saved.issue) console.warn(`[chart ${requestId}] new chart owner ${saved.issue} (owner ${saved.owner ?? 'none'})`);
    const ownedSaved = saved.chart;
    const saveWarning = saved.issue === 'mismatch' ? 'saved chart belongs to another user' : saveResult.warning;

    if (ownedSaved) {
      if (!isLikelyLoop) {
        scheduleAnalytics({
          chartType: req.chartType,
          userId: req.userId,
          chartId: ownedSaved.id,
          title: req.title || 'Natal Chart',
          theme: req.theme || 'default',
          isPublic: req.isPublic,
          hasCoordinates: true,
          source: 'api_endpoint',
        });
      }
      await updateUserChartProfile(req.userId, calculated.metadata, requestId);
      console.info(`[chart ${requestId}] generated and saved in ${Date.now() - startedAt}ms`);
      return NextResponse.json({ success: true, chart: ownedSaved, cached: false, requestId });
    }

    console.warn(`[chart ${requestId}] generated but not saved in ${Date.now() - startedAt}ms`);
    return NextResponse.json({
      success: true,
      chart: buildTemporaryChart(req, calculated),
      cached: false,
      temporary: true,
      warning: 'Chart generated but not saved: ' + (saveWarning || 'unknown reason'),
      requestId,
    });
  } catch (error) {
    console.error(`[chart ${requestId}] unexpected failure: ${describe(error)}`);
    return errorResponse(500, 'INTERNAL_ERROR', 'Unexpected error while generating the chart. Please try again.', requestId, describe(error));
  }
}
