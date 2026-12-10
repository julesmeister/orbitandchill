/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCloseLine, RiLoader4Line, RiMapPinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { cx } from "@/utils/cx";
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useUserStore } from '@/store/userStore';
import { approximateTimeZoneFromCoordinates } from '@/utils/timeZoneHandler';

interface LocationRequestToastProps {
  isVisible: boolean;
  onHide: () => void;
  onLocationSet: (location: LocationData) => void;
  onRequestPermission?: () => void;
}

interface LocationData {
  name: string;
  coordinates: {
    lat: string;
    lon: string;
  };
  timezone?: string;
}

interface LocationSearchResult {
  display_name: string;
  lat: string;
  lon: string;
  place_id: string;
}

export default function LocationRequestToast({ 
  isVisible, 
  onHide,
  onLocationSet,
  onRequestPermission
}: LocationRequestToastProps) {
  const { user } = useUserStore();
  const [shouldRender, setShouldRender] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'requesting' | 'failed'>('idle');
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
        setSearchQuery('');
        setSearchResults([]);
        setShowResults(false);
        setGpsStatus('idle');
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  const searchLocations = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      
      if (response.ok) {
        const results = await response.json();
        setSearchResults(results);
        setShowResults(true);
      }
    } catch (error) {
      // console.error('Location search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);

    // Clear previous timeout
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    // Debounce search
    searchTimeout.current = setTimeout(() => {
      searchLocations(value);
    }, 300);
  };

  const handleLocationSelect = async (result: LocationSearchResult) => {
    // Get timezone from coordinates
    const tzResult = approximateTimeZoneFromCoordinates(
      parseFloat(result.lat), 
      parseFloat(result.lon)
    );
    
    const locationData: LocationData = {
      name: result.display_name,
      coordinates: {
        lat: result.lat,
        lon: result.lon
      },
      timezone: tzResult.timeZone
    };

    // Save location to user database
    if (user?.id) {
      try {
        const response = await fetch('/api/users/location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            location: locationData
          })
        });

        const result = await response.json();
        
        if (result.success) {
          // console.log('✅ Location saved to database:', result.location);
          // console.log('✅ User ID:', user.id, 'Location name:', locationData.name);
        } else {
          // console.warn('⚠️ Failed to save location to database:', result.error);
        }
      } catch (error) {
        // console.error('❌ Failed to save location:', error);
      }
    }

    // Always proceed with setting location locally (for immediate use)
    onLocationSet(locationData);
    onHide();
  };

  const handleEnableGPS = async () => {
    setGpsStatus('requesting');
    
    try {
      // Try to request location permission directly
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation is not supported by this browser'));
          return;
        }

        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          { timeout: 10000, enableHighAccuracy: false }
        );
      });

      // Success! Set the location and close toast
      const tzResult = approximateTimeZoneFromCoordinates(
        position.coords.latitude,
        position.coords.longitude
      );
      
      const locationData = {
        name: `Your Current Location (${position.coords.latitude.toFixed(2)}°, ${position.coords.longitude.toFixed(2)}°)`,
        coordinates: {
          lat: position.coords.latitude.toString(),
          lon: position.coords.longitude.toString()
        },
        timezone: tzResult.timeZone
      };

      handleLocationSelect({ 
        display_name: locationData.name,
        lat: locationData.coordinates.lat,
        lon: locationData.coordinates.lon,
        place_id: 'gps_location'
      });

    } catch (error) {
      // GPS failed, show the failure status and keep toast open
      // console.log('GPS location failed:', error);
      setGpsStatus('failed');
      
      // Also call the original onRequestPermission if provided (for hook integration)
      if (onRequestPermission) {
        onRequestPermission();
      }
    }
  };

  if (!shouldRender) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 end-6 z-[9999]">
      <div 
        className={cx("pointer-events-auto w-96 max-w-[calc(100vw-3rem)] rounded-3xl border border-border-button-default bg-background-primary-default shadow-dropdown transition-all duration-300 ease-out", isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0")}
      >
        {/* Header */}
        <div className="border-b border-separator-border px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 text-text-primary">
              <RiMapPinLine aria-hidden="true" className="size-5" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-headline-semibold text-text-primary">
                Set Your Location
              </h4>
            </div>

            <Button
              variant="ghost"
              iconOnly
              leadingIcon={RiCloseLine}
              aria-label="Close"
              onClick={onHide}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {gpsStatus === 'failed' ? (
            <div className="mb-4">
              <p className="mb-2 text-body-2-regular text-text-primary">
                GPS location failed. Please search for your city below:
              </p>
              <div className="text-caption-1-regular text-text-secondary">
                💡 Try searching "Manila" or "Philippines" for better results
              </div>
            </div>
          ) : (
            <p className="mb-4 text-body-2-regular text-text-primary">
              For accurate void moon calculations, please set your location:
            </p>
          )}

          {/* GPS Enable Button */}
          {gpsStatus !== 'failed' && (
            <Button
              variant="primary"
              className="mb-3 w-full"
              onClick={handleEnableGPS}
              disabled={gpsStatus === 'requesting'}
              leadingIcon={gpsStatus === 'requesting' ? RiLoader4Line : RiMapPinLine}
            >
              {gpsStatus === 'requesting' ? 'Requesting location...' : 'Enable GPS location'}
            </Button>
          )}

          {gpsStatus !== 'failed' && (
            <div className="mb-3 text-center text-caption-1-regular text-text-tertiary">or</div>
          )}

          {/* Search Input */}
          <div className="relative">
            <Input
              aria-label="Search for your city"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search for your city..."
            />
            
            {isSearching && (
              <div className="pointer-events-none absolute end-3 top-3" role="status" aria-label="Searching locations">
                <RiLoader4Line aria-hidden="true" className="size-4 animate-spin text-foreground-icon-secondary" />
              </div>
            )}
          </div>

          {/* Search Results */}
          {showResults && searchResults.length > 0 && (
            <div className="mt-2 rounded-xl border border-border-button-default bg-background-primary-default">
              {searchResults.map((result) => (
                <Button
                  variant="ghost"
                  size="small"
                  className="w-full"
                  key={result.place_id}
                  onClick={() => handleLocationSelect(result)}
                >
                  <div className="text-text-primary truncate">
                  {result.display_name}
                  </div>
                </Button>
              ))}
            </div>
          )}

          {/* No Results */}
          {showResults && searchQuery.length >= 3 && searchResults.length === 0 && !isSearching && (
            <div className="mt-2 rounded-xl border border-border-button-default bg-background-secondary-default p-3 text-body-2-regular text-text-tertiary">
              No locations found. Try a different search term.
            </div>
          )}

          {/* Skip Option */}
          <Button
            variant="ghost"
            size="small"
            className="w-full mt-3"
            onClick={onHide}
          >
            {gpsStatus === 'failed'
            ? 'Skip and use New York as fallback'
            : 'Skip for now (uses New York as fallback)'
            }
          </Button>
        </div>
      </div>
    </div>
  );
}