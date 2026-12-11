/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Chip } from '@/components/base/badges/chip';
import { calculatePlanetaryHours, getTimeUntilNextHour, type PlanetaryHour } from '@/utils/planetaryHours';
import { cx } from '@/utils/cx';

const planetTones: Record<string, string> = {
  Sun: 'bg-status-yellow-background text-status-yellow-text',
  Moon: 'bg-status-blue-background text-status-blue-text',
  Mars: 'bg-status-rose-background text-status-rose-text',
  Mercury: 'bg-status-cyan-background text-status-cyan-text',
  Jupiter: 'bg-status-orange-background text-status-orange-text',
  Venus: 'bg-status-purple-background text-status-purple-text',
  Saturn: 'bg-background-tertiary-default text-text-primary',
};

function PlanetSymbol({ hour, large = false }: { hour: PlanetaryHour; large?: boolean }) {
  return (
    <span
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full',
        large ? 'size-16 text-title-1-medium' : 'size-10 text-headline-medium',
        planetTones[hour.planet] || 'bg-background-tertiary-default text-text-primary'
      )}
      aria-hidden
    >
      {hour.symbol}
    </span>
  );
}

function HourSchedule({ hours, title }: { hours: PlanetaryHour[]; title: string }) {
  return (
    <div className="space-y-4">
      <h4 className="text-body-semibold text-text-primary">{title}</h4>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hours.map((hour) => (
          <div
            key={hour.hour}
            className={cx(
              'flex items-center gap-3 rounded-xl border border-border-button-default p-4',
              hour.isCurrent ? 'border-accent-500 bg-background-secondary-default' : 'bg-background-primary-default'
            )}
          >
            <PlanetSymbol hour={hour} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-medium text-text-primary">{hour.planet}</span>
                <span className="text-caption-1-regular text-text-tertiary">Hour {hour.hour}</span>
              </div>
              <p className="text-body-2-regular text-text-secondary">{hour.timeRange}</p>
              {hour.isCurrent && <Chip variant="caption" color="blue" className="mt-2">Current</Chip>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PlanetaryHours({ location }: {
  location: { name: string; coordinates: { lat: string; lon: string } };
}) {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  const locationData = useMemo(() => ({
    lat: parseFloat(location.coordinates.lat),
    lon: parseFloat(location.coordinates.lon),
    name: location.name
  }), [location.coordinates.lat, location.coordinates.lon, location.name]);

  const result = useMemo(() => {
    try {
      return { data: calculatePlanetaryHours(locationData.lat, locationData.lon, currentTime, locationData.name), error: null };
    } catch (error) {
      console.error('Planetary hours calculation error:', error);
      return { data: null, error: 'Failed to calculate planetary hours. Please check your location settings.' };
    }
  }, [currentTime, locationData]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (result.error || !result.data) {
    return (
      <div role="alert" className="rounded-3xl border border-border-error-default bg-background-tertiary-error p-6">
        <h3 className="text-title-3-semibold text-text-error-primary">Calculation Error</h3>
        <p className="mt-2 text-body-regular text-text-error-primary">{result.error}</p>
      </div>
    );
  }

  const { hours, sunrise, sunset, currentHour, nextHour, dayRuler, location: calculatedLocation } = result.data;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-accent-500 bg-background-primary-default p-6">
        <h3 className="mb-4 text-title-3-semibold text-text-primary">
          Planetary Hours for {format(currentTime, 'EEEE, MMMM d, yyyy')}
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <h4 className="text-body-medium text-text-primary">Location</h4>
            <p className="text-body-2-regular text-text-secondary">{calculatedLocation.name || `${calculatedLocation.lat.toFixed(4)}°, ${calculatedLocation.lon.toFixed(4)}°`}</p>
          </div>
          <div>
            <h4 className="text-body-medium text-text-primary">Day Ruler</h4>
            <p className="text-body-2-regular text-text-secondary">{dayRuler} rules {format(currentTime, 'EEEE')}</p>
          </div>
          <div>
            <h4 className="text-body-medium text-text-primary">Sun Times</h4>
            <p className="text-body-2-regular text-text-secondary">{format(sunrise, 'HH:mm')} - {format(sunset, 'HH:mm')}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {currentHour && (
          <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6">
            <h3 className="mb-4 text-title-3-semibold text-text-primary">Current Planetary Hour</h3>
            <div className="flex items-center gap-4">
              <PlanetSymbol hour={currentHour} large />
              <div>
                <h4 className="text-headline-medium text-text-primary">Hour of {currentHour.planet}</h4>
                <p className="text-body-2-regular text-text-secondary">{currentHour.timeRange} &middot; {currentHour.isDayHour ? 'Day' : 'Night'} Hour</p>
                <p className="text-body-2-regular text-text-secondary">{currentHour.influence}</p>
                <p className="text-caption-1-regular text-text-tertiary">Time remaining: {getTimeUntilNextHour(currentHour)}</p>
              </div>
            </div>
          </div>
        )}
        {nextHour && (
          <div className="rounded-3xl border border-border-button-default bg-background-secondary-default p-6">
            <h3 className="mb-4 text-title-3-semibold text-text-primary">Next: Hour of {nextHour.planet}</h3>
            <div className="flex items-center gap-4">
              <PlanetSymbol hour={nextHour} large />
              <div>
                <p className="text-body-2-regular text-text-secondary">{nextHour.timeRange} &middot; {nextHour.isDayHour ? 'Day' : 'Night'} Hour</p>
                <p className="text-body-2-regular text-text-secondary">{nextHour.influence}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6 rounded-3xl border border-border-button-default bg-background-primary-default p-6">
        <h3 className="text-title-3-semibold text-text-primary">Complete 24-Hour Schedule</h3>
        <HourSchedule hours={hours.filter(hour => hour.isDayHour)} title="Day Hours (Sunrise to Sunset)" />
        <HourSchedule hours={hours.filter(hour => !hour.isDayHour)} title="Night Hours (Sunset to Sunrise)" />
      </div>

      <div className="rounded-3xl border border-border-button-default bg-background-secondary-default p-6">
        <h3 className="mb-4 text-title-3-semibold text-text-primary">About Planetary Hours</h3>
        <div className="space-y-3 text-body-2-regular text-text-secondary">
          <p>Planetary hours are an ancient timing system where each hour of the day and night is ruled by one of the seven classical planets.</p>
          <p>The hours follow the Chaldean order: Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars. Each planet brings its own energy and is considered favorable for different activities.</p>
          <p>The day begins at sunrise with the hour of the planetary ruler of that day. For example, Sunday begins with the Sun&apos;s hour, Monday with the Moon&apos;s hour, etc.</p>
          <p><strong>Important:</strong> These calculations use actual sunrise and sunset times for your location, calculated using astronomy-engine for maximum accuracy.</p>
        </div>
      </div>
    </div>
  );
}
