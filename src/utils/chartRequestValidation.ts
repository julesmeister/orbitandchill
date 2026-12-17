export type ChartType = 'natal' | 'transit' | 'synastry' | 'composite';

export interface NormalizedChartRequest {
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

export type NormalizeChartRequestResult =
  | { ok: true; value: NormalizedChartRequest }
  | { ok: false; issues: string[] };

const CHART_TYPES: ChartType[] = ['natal', 'transit', 'synastry', 'composite'];

function toText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function isDigits(value: string): boolean {
  if (value.length === 0) return false;
  for (const ch of value) {
    if (ch < '0' || ch > '9') return false;
  }
  return true;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Returns YYYY-MM-DD for a real calendar date, otherwise null. */
export function normalizeBirthDate(raw: string): string | null {
  const parts = raw.split('-');
  if (parts.length !== 3) return null;
  const [y, m, d] = parts;
  if (y.length !== 4 || !isDigits(y) || !isDigits(m) || !isDigits(d) || m.length > 2 || d.length > 2) return null;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null;
  return `${y}-${pad2(month)}-${pad2(day)}`;
}

/** Returns HH:MM (seconds dropped, because the calculator appends ":00"), otherwise null. */
export function normalizeBirthTime(raw: string): string | null {
  const parts = raw.split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  for (const part of parts) {
    if (!isDigits(part) || part.length > 2) return null;
  }
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  const second = parts.length === 3 ? Number(parts[2]) : 0;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return `${pad2(hour)}:${pad2(minute)}`;
}

/** Validates a chart request, reporting every problem at once and defaulting optional labels. */
export function normalizeChartRequest(raw: unknown): NormalizeChartRequestResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, issues: ['Request body must be a JSON object'] };
  }
  const body = raw as Record<string, unknown>;
  const issues: string[] = [];

  const userId = toText(body.userId);
  if (!userId) issues.push('userId is required');

  const dateOfBirth = normalizeBirthDate(toText(body.dateOfBirth));
  if (!dateOfBirth) issues.push('dateOfBirth must be a real date in YYYY-MM-DD format');

  const timeOfBirth = normalizeBirthTime(toText(body.timeOfBirth));
  if (!timeOfBirth) issues.push('timeOfBirth must be a 24-hour time in HH:MM format');

  const coords: Record<string, unknown> =
    body.coordinates && typeof body.coordinates === 'object' ? (body.coordinates as Record<string, unknown>) : {};
  const lat = toText(coords.lat);
  const lon = toText(coords.lon);
  const latitude = lat ? Number(lat) : NaN;
  const longitude = lon ? Number(lon) : NaN;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    issues.push('coordinates.lat must be a number between -90 and 90');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    issues.push('coordinates.lon must be a number between -180 and 180');
  }

  if (issues.length > 0 || !dateOfBirth || !timeOfBirth) {
    return { ok: false, issues };
  }

  const chartTypeText = toText(body.chartType);
  const chartType: ChartType = (CHART_TYPES as string[]).includes(chartTypeText) ? (chartTypeText as ChartType) : 'natal';

  return {
    ok: true,
    value: {
      userId,
      subjectName: toText(body.subjectName) || 'Natal Chart',
      dateOfBirth,
      timeOfBirth,
      locationOfBirth: toText(body.locationOfBirth) || 'Unknown location',
      coordinates: { lat, lon },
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