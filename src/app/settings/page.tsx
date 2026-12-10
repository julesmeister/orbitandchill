"use client";

import { RiNotification3Line, RiSettings3Line, RiShieldUserLine } from "@remixicon/react";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { useUserStore } from "@/store/userStore";
import PreferencesTab from "@/components/settings/PreferencesTab";
import NotificationsTab from "@/components/settings/NotificationsTab";
import AccountTab from "@/components/settings/AccountTab";

export default function SettingsPage() {
  const { user } = useUserStore();

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl py-16 text-center">
        <h1 className="text-title-1-semibold text-text-primary">Settings not available</h1>
        <p className="mt-2 text-body-regular text-text-secondary">Please refresh the page to load your settings.</p>
      </section>
    );
  }

  return (
    <DirectionProvider locale="en-US">
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-6 sm:py-8">
      <header className="rounded-3xl border border-border-button-default bg-background-secondary-default p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-primary-default">
            <RiSettings3Line aria-hidden="true" className="size-6 text-foreground-icon-primary" />
          </div>
          <div>
            <h1 className="text-title-1-semibold text-text-primary">Settings</h1>
            <p className="mt-1 text-body-regular text-text-secondary">Manage your preferences, notifications, and account.</p>
          </div>
        </div>
      </header>

      <Tabs defaultSelectedKey="preferences">
        <TabList aria-label="Settings sections">
          <Tab id="preferences" icon={RiSettings3Line}>Preferences</Tab>
          <Tab id="notifications" icon={RiNotification3Line}>Notifications</Tab>
          <Tab id="account" icon={RiShieldUserLine}>Account</Tab>
        </TabList>
        <TabPanel id="preferences"><PreferencesTab /></TabPanel>
        <TabPanel id="notifications"><NotificationsTab /></TabPanel>
        <TabPanel id="account"><AccountTab /></TabPanel>
      </Tabs>
    </main>
    </DirectionProvider>
  );
}
