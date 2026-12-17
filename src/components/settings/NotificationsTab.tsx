/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import SettingsSection from './SettingsSection';
import SettingsItem from './SettingsItem';
import ToggleSwitch from './ToggleSwitch';

export default function NotificationsTab() {
  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-xl border border-border-button-default bg-background-secondary-default p-4 text-body-2-regular text-text-secondary">
        These notification settings are not available yet.
      </p>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      {/* Email Notifications */}
      <SettingsSection
        title="Email Notifications"
        description="Manage email preferences"
      >
        <div className="space-y-4">
          <SettingsItem
            title="Email Notifications"
            description="Receive important updates via email"
          >
            <ToggleSwitch
              label="Email Notifications"
              disabled
              enabled={true}
              onChange={(enabled) => {/* Email notifications handler */}}
            />
          </SettingsItem>

          <SettingsItem
            title="Weekly Newsletter"
            description="Get our weekly astrology insights and updates"
          >
            <ToggleSwitch
              label="Weekly Newsletter"
              disabled
              enabled={false}
              onChange={(enabled) => {/* Newsletter handler */}}
            />
          </SettingsItem>

          <SettingsItem
            title="Discussion Notifications"
            description="Get notified about replies to your discussions"
          >
            <ToggleSwitch
              label="Discussion Notifications"
              disabled
              enabled={true}
              onChange={(enabled) => {/* Discussion notifications handler */}}
            />
          </SettingsItem>

          <SettingsItem
            title="Chart Reminders"
            description="Receive reminders about astrological events"
          >
            <ToggleSwitch
              label="Chart Reminders"
              disabled
              enabled={false}
              onChange={(enabled) => {/* Chart reminders handler */}}
            />
          </SettingsItem>
        </div>
      </SettingsSection>

      {/* Browser Notifications */}
      <SettingsSection
        title="Browser Notifications"
        description="Push notification settings"
      >
        <div className="space-y-4">
          <SettingsItem
            title="Push Notifications"
            description="Enable browser push notifications"
          >
            <ToggleSwitch
              label="Push Notifications"
              disabled
              enabled={false}
              onChange={(enabled) => {/* Push notifications handler */}}
            />
          </SettingsItem>

          <SettingsItem
            title="Real-time Alerts"
            description="Instant notifications for urgent updates"
          >
            <ToggleSwitch
              label="Real-time Alerts"
              disabled
              enabled={true}
              onChange={(enabled) => {/* Real-time alerts handler */}}
            />
          </SettingsItem>

          <SettingsItem
            title="Sound Notifications"
            description="Play sound with notifications"
          >
            <ToggleSwitch
              label="Sound Notifications"
              disabled
              enabled={false}
              onChange={(enabled) => {/* Sound notifications handler */}}
            />
          </SettingsItem>
        </div>
      </SettingsSection>
      </div>
    </div>
  );
}