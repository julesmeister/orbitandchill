/**
 * Chart session state machine (architecture batch 2).
 * Pure reducer: no React, no network. Covered by sessionMachine.test.ts.
 *
 * Invariants:
 *  1. A chart is only visible while its key equals the current subject key.
 *  2. Only the newest request may resolve or fail the session; older ones are ignored.
 *  3. Changing the subject never shows the previous subject's chart.
 */

export type ChartSessionStatus = 'idle' | 'generating' | 'ready' | 'error';

export interface ChartSessionState<C> {
  status: ChartSessionStatus;
  subjectKey: string | null;
  requestId: number;
  chart: C | null;
  chartKey: string | null;
  error: string | null;
}

export type ChartSessionEvent<C> =
  | { type: 'SUBJECT_CHANGED'; subjectKey: string | null }
  | { type: 'GENERATE'; subjectKey: string; requestId: number }
  | { type: 'RESOLVED'; requestId: number; chart: C }
  | { type: 'FAILED'; requestId: number; error: string };

export function initialChartSession<C>(): ChartSessionState<C> {
  return { status: 'idle', subjectKey: null, requestId: 0, chart: null, chartKey: null, error: null };
}

export function chartSessionReducer<C>(state: ChartSessionState<C>, event: ChartSessionEvent<C>): ChartSessionState<C> {
  switch (event.type) {
    case 'SUBJECT_CHANGED': {
      if (event.subjectKey === state.subjectKey) return state;
      const keepChart = event.subjectKey !== null && event.subjectKey === state.chartKey;
      return {
        status: keepChart ? 'ready' : 'idle',
        subjectKey: event.subjectKey,
        requestId: state.requestId,
        chart: keepChart ? state.chart : null,
        chartKey: keepChart ? state.chartKey : null,
        error: null,
      };
    }
    case 'GENERATE': {
      if (event.subjectKey !== state.subjectKey) return state;
      if (event.requestId <= state.requestId) return state;
      return { ...state, status: 'generating', requestId: event.requestId, error: null };
    }
    case 'RESOLVED': {
      if (event.requestId !== state.requestId || state.subjectKey === null) return state;
      return { ...state, status: 'ready', chart: event.chart, chartKey: state.subjectKey, error: null };
    }
    case 'FAILED': {
      if (event.requestId !== state.requestId) return state;
      return { ...state, status: 'error', error: event.error };
    }
    default:
      return state;
  }
}

/** The chart that may be rendered right now, or null. */
export function visibleChart<C>(state: ChartSessionState<C>): C | null {
  if (!state.chart || state.chartKey === null) return null;
  return state.chartKey === state.subjectKey ? state.chart : null;
}
