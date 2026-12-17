/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Time } from "@internationalized/date";
import { TimeField } from "@/components/base/time-field/time-field";
import React, { useState, useEffect } from "react";
import { RiCheckLine } from "@remixicon/react";
import { useUserStore } from "@/store/userStore";
import { useNotifications } from "@/hooks/useNotifications";
import { ConnectionStatus } from "@/components/ui/ConnectionStatus";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import AdminDropdown from "@/components/reusable/AdminDropdown";
import { Button } from "@/components/base/buttons/button";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";

interface NotificationPreferencesProps {
  className?: string;
}

const DIGEST_OPTIONS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "never", label: "Never" },
];

function toTime(value: string): Time {
  const parts = value.split(":");
  return new Time(Number(parts[0]) || 0, Number(parts[1]) || 0);
}

function fromTime(value: Time): string {
  return String(value.hour).padStart(2, "0") + ":" + String(value.minute).padStart(2, "0");
}

const timeInputClass =
  "h-10 rounded-xl border border-border-button-default bg-background-primary-default px-3 text-body-regular text-text-primary shadow-xs outline-none focus-visible:border-border-focus-ring focus-visible:ring-2 focus-visible:ring-border-focus-ring";

type ChannelKey = "socialNotifications" | "systemNotifications" | "reminderNotifications";

/**
 * Notification preferences and settings component
 */
export const NotificationPreferences: React.FC<NotificationPreferencesProps> = ({ className = "" }) => {
  const { user } = useUserStore();
  const { preferences, isLoadingPreferences, updatePreferences } = useNotifications();
  const { connectionStatus, lastHeartbeat, connect, disconnect, isConnected } = useRealtimeNotifications({
    userId: user?.id,
    autoConnect: false,
  });

  const [localPreferences, setLocalPreferences] = useState(preferences);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setLocalPreferences(preferences);
  }, [preferences]);

  const handlePreferenceChange = (key: string, value: any) => {
    setLocalPreferences((prev) => (prev ? { ...prev, [key]: value } : null));
  };

  const handleSave = async () => {
    if (!localPreferences || !user?.id) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const success = await updatePreferences(localPreferences);
      if (success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Failed to save preferences:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRealtimeToggle = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect(user?.id);
    }
  };

  const card = cx("rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-xs", className);

  if (isLoadingPreferences) {
    return (
      <div className={card} aria-busy="true">
        <Skeleton className="mb-4 h-6 w-1/3" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!localPreferences) {
    return (
      <div className={card}>
        <h3 className="mb-2 text-title-3-semibold text-text-primary">Notification Preferences</h3>
        <p className="text-body-regular text-text-secondary">Unable to load notification preferences.</p>
      </div>
    );
  }

  const channelOn = (key: ChannelKey) => localPreferences[key]?.in_app !== false;
  const setChannel = (key: ChannelKey, selected: boolean) => {
    handlePreferenceChange(key, { ...localPreferences[key], in_app: selected });
  };

  return (
    <div className={card}>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-title-3-semibold text-text-primary">Notification Preferences</h3>
        <ConnectionStatus status={connectionStatus} lastHeartbeat={lastHeartbeat} showText={false} />
      </div>

      <div className="space-y-6">
        {/* Real-time Notifications */}
        <div className="rounded-xl bg-accent-50 p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-body-semibold text-text-primary">Real-time Notifications</h4>
              <p className="text-body-2-regular text-text-secondary">Get instant notifications without page refresh</p>
            </div>
            <Button size="small" variant={isConnected ? "primary" : "secondary"} onClick={handleRealtimeToggle}>
              {isConnected ? "Connected" : "Connect"}
            </Button>
          </div>
          <ConnectionStatus status={connectionStatus} lastHeartbeat={lastHeartbeat} showText={true} />
        </div>

        {/* Email Notifications */}
        <div>
          <h4 className="mb-3 text-body-semibold text-text-primary">Email Notifications</h4>
          <div className="space-y-3">
            <Switch size="sm" isSelected={localPreferences.enableEmail || false} onChange={(selected) => handlePreferenceChange("enableEmail", selected)}>
              Enable email notifications
            </Switch>
            <div className="ms-6">
              <Switch size="sm" isSelected={localPreferences.dailyDigest || false} isDisabled={!localPreferences.enableEmail} onChange={(selected) => handlePreferenceChange("dailyDigest", selected)}>
                Daily email digest
              </Switch>
            </div>
          </div>
        </div>

        {/* Push Notifications */}
        <div>
          <h4 className="mb-3 text-body-semibold text-text-primary">Browser Notifications</h4>
          <div className="space-y-3">
            <Switch size="sm" isSelected={localPreferences.enablePush || false} onChange={(selected) => handlePreferenceChange("enablePush", selected)}>
              Show browser notifications
            </Switch>
            <div className="ms-6">
              <Switch size="sm" isSelected={localPreferences.enableInApp || false} isDisabled={!localPreferences.enablePush} onChange={(selected) => handlePreferenceChange("enableInApp", selected)}>
                Play notification sound
              </Switch>
            </div>
          </div>
        </div>

        {/* Notification Types */}
        <div>
          <h4 className="mb-3 text-body-semibold text-text-primary">Notification Types</h4>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Switch size="sm" isSelected={channelOn("socialNotifications")} onChange={(selected) => setChannel("socialNotifications", selected)}>
              Discussion replies
            </Switch>
            <Switch size="sm" isSelected={channelOn("socialNotifications")} onChange={(selected) => setChannel("socialNotifications", selected)}>
              Likes and reactions
            </Switch>
            <Switch size="sm" isSelected={channelOn("socialNotifications")} onChange={(selected) => setChannel("socialNotifications", selected)}>
              @Mentions
            </Switch>
            <Switch size="sm" isSelected={channelOn("systemNotifications")} onChange={(selected) => setChannel("systemNotifications", selected)}>
              System announcements
            </Switch>
            <Switch size="sm" isSelected={channelOn("socialNotifications")} onChange={(selected) => setChannel("socialNotifications", selected)}>
              Chart comments
            </Switch>
            <Switch size="sm" isSelected={channelOn("reminderNotifications")} onChange={(selected) => setChannel("reminderNotifications", selected)}>
              Event reminders
            </Switch>
          </div>
        </div>

        {/* Frequency Settings */}
        <div>
          <h4 className="mb-3 text-body-semibold text-text-primary">Notification Frequency</h4>
          <div className="space-y-4">
            <div>
              <span className="mb-1 block text-body-2-regular text-text-secondary">Digest frequency</span>
              <AdminDropdown
                options={DIGEST_OPTIONS}
                value={localPreferences.weeklyDigest ? "weekly" : localPreferences.dailyDigest ? "daily" : "never"}
                placeholder="Digest frequency"
                className="w-full"
                onChange={(value) => {
                  handlePreferenceChange("dailyDigest", value === "daily");
                  handlePreferenceChange("weeklyDigest", value === "weekly");
                }}
              />
            </div>

            <div>
              <span className="mb-1 block text-body-2-regular text-text-secondary">Quiet hours (no notifications)</span>
              <div className="flex items-center gap-2">
                <TimeField aria-label="Quiet hours start" value={toTime(localPreferences.quietHoursStart || "22:00")} onChange={(t) => { if (t) handlePreferenceChange("quietHoursStart", fromTime(t)); }} />
                <span className="text-body-regular text-text-tertiary">to</span>
                <TimeField aria-label="Quiet hours end" value={toTime(localPreferences.quietHoursEnd || "08:00")} onChange={(t) => { if (t) handlePreferenceChange("quietHoursEnd", fromTime(t)); }} />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-between border-t border-separator-border pt-4">
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="flex items-center gap-1 text-body-2-regular text-state-success-text">
                <RiCheckLine aria-hidden="true" className="size-4" />
                Preferences saved successfully
              </span>
            )}
          </div>
          <Button variant="primary" disabled={isSaving} onClick={handleSave}>
            {isSaving ? "Saving..." : "Save Preferences"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;
