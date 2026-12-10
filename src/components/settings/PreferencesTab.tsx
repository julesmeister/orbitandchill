/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import SettingsSection from './SettingsSection';
import SettingsItem from './SettingsItem';
import AdminDropdown from "@/components/reusable/AdminDropdown";

export default function PreferencesTab() {
  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-xl border border-border-button-default bg-background-secondary-default p-4 text-body-2-regular text-text-secondary">
        These preferences are not available yet.
      </p>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      {/* App Preferences */}
      <SettingsSection
        title="App Preferences"
        description="Customize your experience"
      >
        <div className="space-y-6">
          <SettingsItem
            title="Default Chart Theme"
            description="Choose your preferred chart appearance"
          >
            <AdminDropdown
              disabled
              placeholder="Default chart theme"
              options={[
                { value: 'default', label: 'Default' },
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
                { value: 'colorful', label: 'Colorful' }
              ]}
              value="default"
              onChange={(value) => {/* Chart theme change handler */}}
              className="w-full sm:w-auto sm:min-w-[150px]"
            />
          </SettingsItem>

          <SettingsItem
            title="Timezone"
            description="Your local timezone for accurate calculations"
          >
            <AdminDropdown
              disabled
              placeholder="Timezone"
              options={[
                { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
                { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
                { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
                { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
                { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' }
              ]}
              value="UTC"
              onChange={(value) => {/* Timezone change handler */}}
              className="w-full sm:w-auto sm:min-w-[250px]"
            />
          </SettingsItem>

          <SettingsItem
            title="Language"
            description="Interface language preference"
          >
            <AdminDropdown
              disabled
              placeholder="Language"
              options={[
                { value: 'en', label: 'English' },
                { value: 'es', label: 'Español' },
                { value: 'fr', label: 'Français' },
                { value: 'de', label: 'Deutsch' }
              ]}
              value="en"
              onChange={(value) => {/* Language change handler */}}
              className="w-full sm:w-auto sm:min-w-[120px]"
            />
          </SettingsItem>
        </div>
      </SettingsSection>

      {/* Display Preferences */}
      <SettingsSection
        title="Display Preferences"
        description="Interface and layout options"
      >
        <div className="space-y-6">
          <SettingsItem
            title="Chart Animation Speed"
            description="Control chart rendering animations"
          >
            <AdminDropdown
              disabled
              placeholder="Chart animation speed"
              options={[
                { value: 'fast', label: 'Fast' },
                { value: 'normal', label: 'Normal' },
                { value: 'slow', label: 'Slow' },
                { value: 'none', label: 'No Animation' }
              ]}
              value="normal"
              onChange={(value) => {/* Animation speed change handler */}}
              className="w-full sm:w-auto sm:min-w-[140px]"
            />
          </SettingsItem>

          <SettingsItem
            title="Default View Mode"
            description="Preferred chart view when opening"
          >
            <AdminDropdown
              disabled
              placeholder="Default view mode"
              options={[
                { value: 'wheel', label: 'Wheel View' },
                { value: 'table', label: 'Table View' },
                { value: 'aspects', label: 'Aspects View' }
              ]}
              value="wheel"
              onChange={(value) => {/* View mode change handler */}}
              className="w-full sm:w-auto sm:min-w-[140px]"
            />
          </SettingsItem>
        </div>
      </SettingsSection>
      </div>
    </div>
  );
}