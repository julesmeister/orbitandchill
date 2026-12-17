/* eslint-disable @typescript-eslint/no-unused-vars */

// Admin panel color schemes
export const synapsasColors = {
  blue: '#6bdbff',
  green: '#51bd94', 
  purple: '#ff91e9',
  yellow: '#f2e356',
  red: '#ff91e9', // Using purple as red replacement
  indigo: '#6bdbff', // Using blue as indigo replacement
  orange: '#f97316',
  gray: '#6b7280'
} as const;

export type SynapsasColor = keyof typeof synapsasColors;

// Common admin component classes
export const adminClasses = {
  // Panels and containers
  panel: 'bg-background-primary-default border border-separator-border',
  panelHeader: 'p-6 border-b border-separator-border',
  panelContent: 'p-6',
  
  // Cards
  card: 'bg-background-primary-default border border-separator-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/25',
  cardHeader: 'p-4 border-b border-separator-border',
  cardContent: 'p-4',
  
  // Buttons
  primaryButton: 'px-6 py-2 text-sm bg-black text-text-white font-semibold border-2 border-separator-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/25',
  secondaryButton: 'px-4 py-2 text-sm bg-background-primary-default text-text-primary font-semibold border-2 border-separator-border transition-all duration-300 hover:bg-background-secondary-hover',
  dangerButton: 'px-4 py-2 text-sm bg-red-600 text-text-white font-semibold border-2 border-red-600 transition-all duration-300 hover:bg-red-700',
  
  // Form elements
  input: 'w-full px-3 py-2 border border-separator-border focus:outline-none focus:border-border-focus-ring',
  select: 'w-full px-3 py-2 border border-separator-border focus:outline-none focus:border-border-focus-ring',
  textarea: 'w-full px-3 py-2 border border-separator-border focus:outline-none focus:border-border-focus-ring resize-vertical',
  
  // Status indicators
  statusSuccess: 'bg-[var(--color-brand-green)] border-border-button-default text-state-success-text',
  statusError: 'bg-background-tertiary-error border-border-error-default text-text-error-primary',
  statusWarning: 'bg-[var(--color-brand-yellow)] border-border-button-default text-text-primary',
  statusInfo: 'bg-accent-50 border-accent-200 text-accent-800',
  
  // Typography
  heading1: ' text-3xl font-bold text-text-primary mb-2',
  heading2: ' text-2xl font-bold text-text-primary mb-2',
  heading3: ' text-lg font-semibold text-text-primary mb-2',
  body: ' text-sm text-text-secondary',
  label: ' text-xs text-text-primary font-medium'
} as const;

// Helper functions for generating admin styles
export function getStatusClasses(status: 'success' | 'error' | 'warning' | 'info'): string {
  const statusMap = {
    success: adminClasses.statusSuccess,
    error: adminClasses.statusError,
    warning: adminClasses.statusWarning,
    info: adminClasses.statusInfo
  };
  return statusMap[status];
}

export function getSynapsasColorValue(color: SynapsasColor): string {
  return synapsasColors[color];
}

export function createMetricCardStyle(color: SynapsasColor): React.CSSProperties {
  return {
    backgroundColor: getSynapsasColorValue(color)
  };
}

// Tab styles for admin interfaces
export function getTabClasses(isActive: boolean, hasRightBorder: boolean = true): string {
  const baseClasses = 'px-6 py-4 font-semibold text-center transition-colors';
  const activeClasses = isActive ? 'bg-black text-text-white' : 'bg-background-primary-default text-text-primary hover:bg-background-secondary-hover';
  const borderClasses = hasRightBorder ? 'border-r border-separator-border' : '';
  
  return `${baseClasses} ${activeClasses} ${borderClasses}`.trim();
}

// Toggle switch styles
export function getToggleSwitchClasses(isActive: boolean): {
  container: string;
  slider: string;
} {
  return {
    container: `relative w-12 h-6 border-2 border-separator-border transition-colors ${
      isActive ? 'bg-black' : 'bg-background-primary-default'
    }`,
    slider: `absolute top-0.5 w-4 h-4 bg-background-primary-default border border-separator-border transition-transform ${
      isActive ? 'translate-x-5' : 'translate-x-0.5'
    }`
  };
}

// Full-width breakout utility (used in several admin pages)
export const fullWidthBreakout = 'w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]';

// Common spacing utilities for admin layouts
export const adminSpacing = {
  sectionGap: 'mb-8',
  cardGap: 'mb-6',
  elementGap: 'mb-4',
  smallGap: 'mb-2'
} as const;