/**
 * What the main chart area shows (architecture batch 4).
 * Pure function so the renderer has no hidden branching. Covered by chartView.test.ts.
 *
 * The sidebar (person selector, quick actions) is ALWAYS mounted once a user exists,
 * so switching people works while a chart is loading, failed, or not yet created.
 */

export type ChartMainView = 'profile' | 'chart' | 'error' | 'loading' | 'onboarding';

export interface ChartViewInput {
  hasUser: boolean;
  hasChart: boolean;
  hasError: boolean;
  isLoading: boolean;
  isGenerating: boolean;
}

export function chartMainView(input: ChartViewInput): ChartMainView {
  if (!input.hasUser) return 'profile';
  if (input.hasChart) return 'chart';
  if (input.hasError) return 'error';
  if (input.isLoading || input.isGenerating) return 'loading';
  return 'onboarding';
}

/** The sidebar needs a user; it never depends on whether a chart exists. */
export function showChartSidebar(view: ChartMainView): boolean {
  return view !== 'profile';
}
