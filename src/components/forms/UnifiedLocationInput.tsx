/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { cx } from "@/utils/cx";

interface LocationOption {
  place_id: string;
  display_name: string;
  lat: string;
  lon: string;
}

interface UnifiedLocationInputProps {
  locationQuery: string;
  locationOptions: LocationOption[];
  showLocationDropdown: boolean;
  isLoadingLocations: boolean;
  onLocationInputChange: (value: string) => void;
  onLocationSelect: (location: LocationOption) => void;
  onFocus: () => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  compact?: boolean;
  required?: boolean;
  className?: string;
}

export const UnifiedLocationInput: React.FC<UnifiedLocationInputProps> = ({
  locationQuery,
  locationOptions,
  showLocationDropdown,
  isLoadingLocations,
  onLocationInputChange,
  onLocationSelect,
  onFocus,
  onBlur,
  compact = false,
  required = true,
  className = "",
}) => {
  return (
    <div
      className={cx("relative", compact && "border-b border-separator-border p-4", className)}
      style={{ zIndex: showLocationDropdown ? 1500 : 30, isolation: "isolate", transform: "translateZ(0)" }}
    >
      <Input
        id="location-input"
        label="Location of Birth"
        isRequired={required}
        placeholder="e.g., New York, NY, USA"
        autoComplete="off"
        value={locationQuery}
        onChange={(v: string) => onLocationInputChange(v)}
        onFocus={() => onFocus()}
        onBlur={(e) => onBlur(e as unknown as React.FocusEvent<HTMLInputElement>)}
      />

      {showLocationDropdown && (
        <div
          aria-label="Location suggestions"
          className="absolute inset-x-0 top-full z-[9999] mt-1 max-h-60 overflow-y-auto rounded-2xl border border-border-button-default bg-background-primary-default p-1 shadow-dropdown"
        >
          {isLoadingLocations ? (
            <div className="flex items-center justify-center gap-2 p-4 text-body-2-regular text-text-tertiary">
              <RiLoader4Line aria-hidden="true" className="size-4 animate-spin" />
              Searching...
            </div>
          ) : locationOptions.length === 0 ? (
            <div className="p-4 text-center text-body-2-regular text-text-tertiary">No locations found</div>
          ) : (
            locationOptions.map((location) => (
              <Button
                key={location.place_id}
                variant="ghost"
                className="h-auto w-full justify-start whitespace-normal py-2 text-start"
                aria-label={"Select location: " + location.display_name}
                onClick={() => onLocationSelect(location)}
              >
                {location.display_name}
              </Button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default UnifiedLocationInput;
