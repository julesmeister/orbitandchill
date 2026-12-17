import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { chartMainView, showChartSidebar } from './chartView';

const base = { hasUser: true, hasChart: false, hasError: false, isLoading: false, isGenerating: false };

test('no user means the profile is still loading and there is no sidebar', () => {
  const v = chartMainView({ ...base, hasUser: false, hasChart: true });
  assert.equal(v, 'profile');
  assert.equal(showChartSidebar(v), false);
});

test('the sidebar stays mounted while generating, on error, and before any chart', () => {
  for (const input of [
    { ...base, isGenerating: true },
    { ...base, isLoading: true },
    { ...base, hasError: true },
    base,
  ]) {
    assert.equal(showChartSidebar(chartMainView(input)), true);
  }
});

test('a visible chart wins over a later regeneration error', () => {
  assert.equal(chartMainView({ ...base, hasChart: true, hasError: true }), 'chart');
});

test('an error without a chart shows the error, not an endless loader', () => {
  assert.equal(chartMainView({ ...base, hasError: true, isLoading: true }), 'error');
});

test('nothing to show and nothing loading is onboarding', () => {
  assert.equal(chartMainView(base), 'onboarding');
  assert.equal(chartMainView({ ...base, isGenerating: true }), 'loading');
});
