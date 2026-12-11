/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  type AstrologicalEvent, detectMoonPhases, detectVoidMoon, detectMoonSignChanges,
  detectRetrogrades, detectConjunctions, detectStelliums, detectGrandTrines,
  detectCurrentPlanetaryPositions, detectUpcomingPlanetarySignChanges,
} from '@/utils/astrologicalEventDetection';

export async function scanAstrologicalEvents(location: { latitude?: number; longitude?: number }, onProgress: (events: AstrologicalEvent[]) => void): Promise<AstrologicalEvent[]> {
    const events: AstrologicalEvent[] = [];
    const retrogradeEvents: AstrologicalEvent[] = [];
    const today = new Date();
    
    // Scan the near-term events first, so they can be displayed while the year-long scan continues.
    const currentYear = today.getFullYear();
    const yearStart = new Date(currentYear, 0, 1); // January 1st
    const yearEnd = new Date(currentYear, 11, 31); // December 31st
    const daysInYear = Math.floor((yearEnd.getTime() - yearStart.getTime()) / (1000 * 60 * 60 * 24));
    
    for (let i = 0; i <= 90; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      
      try {
        // Use comprehensive detection with smart frequency
        // Check at different intervals based on event types
        if (i === 0 || i % 14 === 0) {
          // Every 14 days: Check grand trines (very slow)
          const grandTrineEvents = await detectGrandTrines(date);
          events.push(...grandTrineEvents);
        }
        
        if (i === 0 || i % 5 === 0) {
          // Every 5 days: Check stelliums (they can change with fast planets)
          const stelliumEvents = await detectStelliums(date);
          events.push(...stelliumEvents);
        }
        
        if (i === 0 || i % 7 === 0) {
          // Every 7 days: Check conjunctions
          const conjunctionEvents = await detectConjunctions(date);
          events.push(...conjunctionEvents);
        }
        
        // Check for upcoming planetary sign changes daily (to catch all ingresses)
        const upcomingSignChanges = await detectUpcomingPlanetarySignChanges(date);
        events.push(...upcomingSignChanges);
        
        // Check moon events daily (they are precise astronomical events)
        const moonEvents = await Promise.all([
          detectMoonPhases(date),
          detectVoidMoon(date), 
          detectMoonSignChanges(date)
        ]);
        events.push(...moonEvents.flat());
      } catch (error) {
        throw new Error(`Error calculating events for ${date.toDateString()}`, { cause: error });
      }

      if (i === 0) {
        onProgress(deduplicateEvents(events));
        events.push(...await detectCurrentPlanetaryPositions(date));
        onProgress(deduplicateEvents(events));
      } else if (i === 7 || i === 30 || i === 90) {
        onProgress(deduplicateEvents(events));
      }
    }

    for (let i = 0; i <= daysInYear; i += 7) {
      const date = new Date(yearStart);
      date.setDate(date.getDate() + i);
      try {
        retrogradeEvents.push(...await detectRetrogrades(date, location.latitude ?? 0, location.longitude ?? 0));
      } catch (error) {
        throw new Error(`Error checking retrogrades for ${date.toDateString()}`, { cause: error });
      }
    }
    
    return deduplicateEvents([...retrogradeEvents, ...events]);
}


export function deduplicateEvents(events: AstrologicalEvent[]): AstrologicalEvent[] {
    // Deduplicate events more intelligently
    const uniqueEvents = events.filter((event, index, array) => {
      // First check for exact ID duplicates (most strict)
      const exactIdDuplicate = array.some((e, i) => 
        i < index && e.id === event.id
      );
      if (exactIdDuplicate) {
        return false;
      }

      // For ongoing events (retrogrades, conjunctions, stelliums), only show the first occurrence
      if (event.type === 'retrograde') {
        // Retrogrades last weeks/months - dedupe within their full duration
        const getDedupeDays = (eventName: string) => {
          if (eventName.toLowerCase().includes('mercury')) return 21; // 3 weeks
          if (eventName.toLowerCase().includes('venus')) return 42; // 6 weeks  
          if (eventName.toLowerCase().includes('mars')) return 70; // 10 weeks
          if (eventName.toLowerCase().includes('jupiter')) return 112; // 16 weeks
          if (eventName.toLowerCase().includes('saturn')) return 140; // 20 weeks
          if (eventName.toLowerCase().includes('uranus')) return 140; // 20 weeks
          if (eventName.toLowerCase().includes('neptune')) return 161; // 23 weeks
          if (eventName.toLowerCase().includes('pluto')) return 147; // 21 weeks
          return 21; // Default 3 weeks
        };
        
        const dedupeDays = getDedupeDays(event.name);
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          Math.abs(e.date.getTime() - event.date.getTime()) < dedupeDays * 24 * 60 * 60 * 1000
        );
        return !isDuplicate;
      }
      
      if (event.type === 'conjunction') {
        // Longer deduplication window for conjunctions (they can last weeks for slow planets)
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          Math.abs(e.date.getTime() - event.date.getTime()) < 21 * 24 * 60 * 60 * 1000 // 3 weeks
        );
        return !isDuplicate;
      }
      
      if (event.type === 'stellium') {
        // Stelliums can change composition, so be more lenient with deduplication
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          Math.abs(e.date.getTime() - event.date.getTime()) < 7 * 24 * 60 * 60 * 1000 // 1 week
        );
        return !isDuplicate;
      }
      
      if (event.type === 'planetInSign') {
        // Current planetary positions - only show once per planet/sign combination
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          e.type === 'planetInSign'
        );
        return !isDuplicate;
      }
      
      if (event.type === 'planetSignChange') {
        // Upcoming sign changes - avoid duplicates within same day
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          e.type === 'planetSignChange' &&
          Math.abs(e.date.getTime() - event.date.getTime()) < 24 * 60 * 60 * 1000 // same day
        );
        return !isDuplicate;
      }
      
      // For moon events and other short-term events, check by exact name and day
      // But be more lenient with moon phases since they're distinct events
      if (event.type === 'moonPhase') {
        // Allow different moon phases on the same day, but not identical ones
        const isDuplicate = array.some((e, i) => 
          i < index && 
          e.name === event.name && 
          Math.abs(e.date.getTime() - event.date.getTime()) < 12 * 60 * 60 * 1000 // 12 hours
        );
        return !isDuplicate;
      }
      
      // For other events, use 1-day deduplication
      const dayMs = 24 * 60 * 60 * 1000;
      const isDuplicate = array.some((e, i) => 
        i < index && 
        e.name === event.name && 
        Math.abs(e.date.getTime() - event.date.getTime()) < dayMs
      );
      return !isDuplicate;
    });
    
    return uniqueEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
}
