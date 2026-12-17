/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * Custom hook for managing astrological events
 * 
 * This hook handles event generation, caching, and organization for the
 * AstrologicalEvents component. It provides a clean interface for accessing
 * real-time astronomical event data.
 */

import { useState, useEffect } from 'react';
import React from 'react';
import { differenceInDays } from 'date-fns';
import type { AstrologicalEvent } from '../utils/astrologicalEventDetection';

type ScanMessage =
  | { type: 'progress' | 'complete'; events: AstrologicalEvent[] }
  | { type: 'error'; message: string };

let cachedScan: { key: string; events: AstrologicalEvent[]; completedAt: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000;
const EMPTY_EVENTS: AstrologicalEvent[] = [];

interface UseAstrologicalEventsResult {
  // Raw event data
  allEvents: AstrologicalEvent[];
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;

  // Processed event data
  upcomingEvents: AstrologicalEvent[];
  eventsByType: Record<string, AstrologicalEvent[]>;
  sortedEvents: AstrologicalEvent[];

  // Statistics
  totalEventCount: number;
  mostCommonEventType: string | null;
  nextMajorEvent: AstrologicalEvent | null;

  // Actions
  refreshEvents: () => void;
}

interface LocationData {
  latitude?: number;
  longitude?: number;
}

interface UseAstrologicalEventsOptions {
  location?: LocationData;
  /**
   * If true, delays event calculation to prevent blocking initial render
   * Events will load in background after component mount
   * Default: false
   */
  delayLoad?: boolean;
  /**
   * Delay in ms before starting event calculation
   * Only used if delayLoad is true
   * Default: 100ms
   */
  delayMs?: number;
}

export const useAstrologicalEvents = (options: UseAstrologicalEventsOptions = {}): UseAstrologicalEventsResult => {
  const { location, delayLoad = false, delayMs = 100 } = options;
  const latitude = location?.latitude ?? 0;
  const longitude = location?.longitude ?? 0;
  const key = `${new Date().toDateString()}:${latitude}:${longitude}`;
  const [scan, setScan] = useState<{
    key: string; events: AstrologicalEvent[]; isUpdating: boolean; hasResults: boolean; error: string | null;
  }>({ key, events: [], isUpdating: true, hasResults: false, error: null });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (revision === 0 && cachedScan?.key === key && Date.now() - cachedScan.completedAt < CACHE_DURATION) {
      setScan({ key, events: cachedScan.events, isUpdating: false, hasResults: true, error: null });
      return;
    }

    let worker: Worker | undefined;
    let cancelled = false;
    setScan({ key, events: [], isUpdating: true, hasResults: false, error: null });
    const start = () => {
      try {
        worker = new Worker(new URL('./astrologicalEvents.worker.ts', import.meta.url));
        worker.onmessage = ({ data }: MessageEvent<ScanMessage>) => {
          if (cancelled) return;
          if (data.type === 'error') {
            setScan(previous => ({ ...previous, isUpdating: false, error: data.message }));
            worker?.terminate();
            return;
          }
          if (data.type === 'complete') {
            cachedScan = { key, events: data.events, completedAt: Date.now() };
          }
          setScan({ key, events: data.events, isUpdating: data.type !== 'complete', hasResults: true, error: null });
          if (data.type === 'complete') worker?.terminate();
        };
        worker.onerror = (error) => {
          if (cancelled) return;
          console.error('Astrological events worker failed:', error);
          setScan(previous => ({ ...previous, isUpdating: false, error: 'Unable to calculate all events. Please try again.' }));
          worker?.terminate();
        };
        worker.postMessage({ latitude, longitude });
      } catch (error) {
        console.error('Unable to start astrological events worker:', error);
        setScan(previous => ({ ...previous, isUpdating: false, error: 'Unable to start event calculations. Please try again.' }));
      }
    };
    const timer = setTimeout(start, delayLoad ? delayMs : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [key, latitude, longitude, delayLoad, delayMs, revision]);

  const realTimeEvents = scan.key === key ? scan.events : EMPTY_EVENTS;
  const isLoading = scan.key !== key || (!scan.hasResults && scan.isUpdating);
  const isUpdating = scan.key !== key || scan.isUpdating;
  const error = scan.key === key ? scan.error : null;

  // Memoize sorted events using real-time data with smart sorting
  const sortedEvents = React.useMemo(() => 
    [...realTimeEvents].sort((a, b) => {
      const now = new Date();
      const aTime = a.date.getTime();
      const bTime = b.date.getTime();
      const nowTime = now.getTime();
      
      // Categorize events by time status
      const getTimeStatus = (eventTime: number) => {
        const diff = Math.abs(eventTime - nowTime);
        if (diff < 60000) return 'now'; // Within 1 minute = ongoing
        if (eventTime > nowTime) return 'future';
        return 'past';
      };
      
      const aStatus = getTimeStatus(aTime);
      const bStatus = getTimeStatus(bTime);
      
      // Priority order: now > future > past
      const statusOrder = { now: 0, future: 1, past: 2 };
      
      if (aStatus !== bStatus) {
        return statusOrder[aStatus] - statusOrder[bStatus];
      }
      
      // Within same status, sort by time
      if (aStatus === 'future') {
        return aTime - bTime; // Future: earliest first
      } else {
        return bTime - aTime; // Now/Past: most recent first
      }
    }),
    [realTimeEvents]
  );

  // Memoize upcoming events (next 90 days + current ongoing events + all year retrogrades)
  const upcomingEvents = React.useMemo(() => 
    sortedEvents.filter(event => {
      const today = new Date();
      const daysUntil = differenceInDays(event.date, today);
      
      // Include current ongoing planetary positions (happening now)
      if (event.type === 'planetInSign' && daysUntil >= -1 && daysUntil <= 1) {
        return true;
      }
      
      // Include all retrogrades from current year (past and future)
      if (event.type === 'retrograde') {
        const eventYear = event.date.getFullYear();
        const currentYear = today.getFullYear();
        return eventYear === currentYear;
      }
      
      // Include upcoming events within 90 days
      return daysUntil >= 0 && daysUntil <= 90;
    }),
    [sortedEvents]
  );

  // Memoize events by type (combine planetary sign events)
  const eventsByType = React.useMemo(() => 
    realTimeEvents.reduce((acc, event) => {
      // Combine planetInSign and planetSignChange into one category
      const eventType = (event.type === 'planetInSign' || event.type === 'planetSignChange') 
        ? 'planetarySigns' 
        : event.type;
      
      if (!acc[eventType]) acc[eventType] = [];
      acc[eventType].push(event);
      return acc;
    }, {} as Record<string, AstrologicalEvent[]>),
    [realTimeEvents]
  );

  // Memoize statistics
  const statistics = React.useMemo(() => {
    const totalEventCount = realTimeEvents.length;
    
    // Find most common event type
    const mostCommonEventType = Object.entries(eventsByType).length > 0 
      ? Object.entries(eventsByType)
          .sort(([,a], [,b]) => b.length - a.length)[0]?.[0] || null
      : null;
    
    // Find next major event
    const nextMajorEvent = upcomingEvents.length > 0 ? upcomingEvents[0] : null;
    
    return {
      totalEventCount,
      mostCommonEventType,
      nextMajorEvent
    };
  }, [realTimeEvents, eventsByType, upcomingEvents]);

  return {
    // Raw data
    allEvents: realTimeEvents,
    isLoading,
    isUpdating,
    error,
    
    // Processed data
    upcomingEvents,
    eventsByType,
    sortedEvents,
    
    // Statistics
    totalEventCount: statistics.totalEventCount,
    mostCommonEventType: statistics.mostCommonEventType,
    nextMajorEvent: statistics.nextMajorEvent,
    
    // Actions
    refreshEvents: () => setRevision(value => value + 1)
  };
};