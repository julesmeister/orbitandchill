/**
 * Does a chart really belong to the birth details that were asked for? (architecture fix 8)
 * Pure functions. Covered by chartMatch.test.ts.
 *
 * Why: the saved-chart lookup goes through a custom database adapter whose WHERE
 * handling is not trusted (see generateShareToken's comment in chartService.ts).
 * If it ignores conditions, it returns the user's most recent chart, which is
 * usually the owner's, for every person. These checks make sure a chart is only
 * reused or shown when its own birth details match the request.
 */

export interface BirthLike {
  dateOfBirth?: string | null;
  timeOfBirth?: string | null;
  coordinates?: { lat?: string | number | null; lon?: string | number | null } | null;
}

export interface SavedChartLike {
  subjectName?: string | null;
  dateOfBirth?: string | null;
  timeOfBirth?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
}

export interface ChartRequestLike {
  subjectName: string;
  dateOfBirth: string;
  timeOfBirth: string;
  latitude: number;
  longitude: number;
}

const COORD_TOLERANCE = 0.0001;

function text(value: unknown): string {
  return value === null || value === undefined ? '' : String(value).trim();
}

function pad2(value: string): string {
  return value.length === 1 ? '0' + value : value;
}

/** "8:5" / "08:05" / "08:05:00" -> "08:05". Anything else is returned trimmed. */
export function normalizeTime(value: unknown): string {
  const parts = text(value).split(':');
  if (parts.length < 2) return text(value);
  return pad2(parts[0]) + ':' + pad2(parts[1]);
}

function sameCoordinate(a: unknown, b: unknown): boolean {
  const x = Number(text(a));
  const y = Number(text(b));
  if (text(a) === '' || text(b) === '' || !isFinite(x) || !isFinite(y)) return false;
  return Math.abs(x - y) < COORD_TOLERANCE;
}

function sameMoment(aDate: unknown, aTime: unknown, bDate: unknown, bTime: unknown): boolean {
  return text(aDate) !== '' && text(aDate) === text(bDate) && normalizeTime(aTime) === normalizeTime(bTime);
}

/** Server side: may this saved row be returned for this request? */
export function savedChartMatches(chart: SavedChartLike | null | undefined, req: ChartRequestLike): boolean {
  if (!chart) return false;
  return text(chart.subjectName).toLowerCase() === text(req.subjectName).toLowerCase()
    && sameMoment(chart.dateOfBirth, chart.timeOfBirth, req.dateOfBirth, req.timeOfBirth)
    && sameCoordinate(chart.latitude, req.latitude)
    && sameCoordinate(chart.longitude, req.longitude);
}

/** Client side: is this chart drawn for the subject's birth details? */
export function chartShowsBirth(chartBirth: BirthLike | null | undefined, subjectBirth: BirthLike | null | undefined): boolean {
  if (!chartBirth || !subjectBirth) return false;
  if (!sameMoment(chartBirth.dateOfBirth, chartBirth.timeOfBirth, subjectBirth.dateOfBirth, subjectBirth.timeOfBirth)) return false;
  const a = chartBirth.coordinates;
  const b = subjectBirth.coordinates;
  if (!a || !b) return false;
  return sameCoordinate(a.lat, b.lat) && sameCoordinate(a.lon, b.lon);
}
