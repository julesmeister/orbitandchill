/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ChipColor } from '@/components/base/badges/chip';

export type HealthTone = 'success' | 'warning' | 'error' | 'neutral';

export const TONE_CHIP: Record<HealthTone, ChipColor> = {
  success: 'lime',
  warning: 'yellow',
  error: 'rose',
  neutral: 'neutral',
};

/** CSS colour (semantic token) for data-driven chart fills. */
export const TONE_FILL: Record<HealthTone, string> = {
  success: 'var(--color-notification-success-foreground)',
  warning: 'var(--color-chart-8-active)',
  error: 'var(--color-notification-error-foreground)',
  neutral: 'var(--color-chart-neutral)',
};

export const TONE_DOT: Record<HealthTone, string> = {
  success: 'bg-notification-success-foreground',
  warning: 'bg-chart-8-active',
  error: 'bg-notification-error-foreground',
  neutral: 'bg-chart-neutral',
};

export function statusTone(status: string): HealthTone {
  switch (status) {
    case 'healthy':
    case 'connected':
    case 'operational':
      return 'success';
    case 'degraded':
    case 'slow':
      return 'warning';
    case 'down':
    case 'disconnected':
    case 'error':
      return 'error';
    default:
      return 'neutral';
  }
}

export function memoryTone(percentage: number): HealthTone {
  if (percentage > 80) return 'error';
  if (percentage > 60) return 'warning';
  return 'success';
}

export function uptimeTone(percentage: number): HealthTone {
  if (percentage > 99) return 'success';
  if (percentage > 95) return 'warning';
  return 'error';
}
