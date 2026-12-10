/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { AstrologicalEvent } from '../../store/eventsStore';
import { DailyAspect } from '../../hooks/useDailyAspects';
import { CalendarDay as CalendarDayType, applyFiltersToEvents } from './utils/calendarUtils';
import { AdvancedFilterState } from './EventsCalendarFilters';
import CalendarDay from './CalendarDay';

interface CalendarGridProps {
  currentDate: Date;
  events: AstrologicalEvent[];
  filters: {
    hideChallengingDates: boolean;
    showCombosOnly: boolean;
    showHousesOnly: boolean;
    showAspectsOnly: boolean;
    showElectionalOnly: boolean;
  };
  advancedFilters: AdvancedFilterState;
  showAspects: boolean;
  generateDailyAspects: (date: Date, options?: { 
    timeOfDay?: 'morning' | 'noon' | 'evening' | 'custom';
    customHour?: number;
    showOnlyAllDay?: boolean;
  }) => DailyAspect[];
  aspectTimeOfDay: 'morning' | 'noon' | 'evening' | 'custom';
  customHour: number;
  showOnlyAllDay: boolean;
  handleEventClick: (event: AstrologicalEvent) => void;
  toggleBookmark: (eventId: string) => void;
}

export default function CalendarGrid({
  currentDate,
  events,
  filters,
  advancedFilters,
  showAspects,
  generateDailyAspects,
  aspectTimeOfDay,
  customHour,
  showOnlyAllDay,
  handleEventClick,
  toggleBookmark
}: CalendarGridProps) {
  
  const calendarDays = React.useMemo((): CalendarDayType[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days: CalendarDayType[] = [];
    const currentDay = new Date(startDate);
    
    const eventsByDay = new Map<string, AstrologicalEvent[]>();
    for (const event of events) {
      const key = new Date(event.date).toDateString();
      const existing = eventsByDay.get(key);
      if (existing) existing.push(event);
      else eventsByDay.set(key, [event]);
    }
    for (let i = 0; i < 42; i++) {
      const dayEvents = applyFiltersToEvents(
        eventsByDay.get(currentDay.toDateString()) || [],
        filters,
        advancedFilters,
        currentDay.toDateString()
      );

      const averageScore = dayEvents.length > 0 
        ? dayEvents.reduce((sum, event) => sum + event.score, 0) / dayEvents.length 
        : 0;
        
      days.push({
        date: new Date(currentDay),
        score: averageScore,
        isCurrentMonth: currentDay.getMonth() === month,
        events: dayEvents,
        hasOptimalTiming: averageScore >= 8,
        dailyAspects: showAspects ? generateDailyAspects(new Date(currentDay), {
          timeOfDay: aspectTimeOfDay,
          customHour: aspectTimeOfDay === 'custom' ? customHour : undefined,
          showOnlyAllDay
        }) : []
      });
      
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return days;
  }, [currentDate, events, filters, advancedFilters, showAspects, generateDailyAspects, aspectTimeOfDay, customHour, showOnlyAllDay]);

  return (
    <div className="overflow-x-auto p-4 sm:p-6">
      <div className="min-w-[56rem]">
      {/* Calendar Header */}
      <div className="grid grid-cols-7 gap-0 rounded-t-xl border border-border-table bg-background-secondary-default">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-3 text-center text-caption-1-semibold text-text-secondary">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-0 border-x border-border-table">
        {calendarDays.map((day, index) => (
          <CalendarDay
            key={index}
            day={day}
            index={index}
            showAspects={showAspects}
            handleEventClick={handleEventClick}
            toggleBookmark={toggleBookmark}
          />
        ))}
      </div>
      </div>
    </div>
  );
}