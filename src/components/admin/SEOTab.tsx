/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RiBarChartBoxLine,
  RiFileList3Line,
  RiGlobalLine,
  RiPagesLine,
  RiRefreshLine,
  RiSaveLine,
  RiSettings3Line,
  RiToolsLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import AnalyticsSection from "./seo/AnalyticsSection";
import GlobalMetaSection from "./seo/GlobalMetaSection";
import PageSettingsSection from "./seo/PageSettingsSection";
import SchemaSection from "./seo/SchemaSection";
import SEOToolsSection from "./seo/SEOToolsSection";
import TechnicalSEOSection from "./seo/TechnicalSEOSection";
import { createDefaultSEOSettings, setIn } from "./seo/types";
import type { SEOSettings } from "./seo/types";

interface SEOTabProps {
  isLoading: boolean;
}

const SECTIONS = [
  { id: "global", label: "Global Meta", icon: RiGlobalLine },
  { id: "schema", label: "Schema.org", icon: RiFileList3Line },
  { id: "technical", label: "Technical SEO", icon: RiSettings3Line },
  { id: "analytics", label: "Analytics", icon: RiBarChartBoxLine },
  { id: "pages", label: "Page Settings", icon: RiPagesLine },
  { id: "tools", label: "SEO Tools", icon: RiToolsLine },
] as const;

async function postAction(url: string, label: string) {
  try {
    const response = await fetch(url, { method: "POST" });
    const result = await response.json();
    if (result.success) {
      console.log(`✅ ${label} generated successfully`);
    } else {
      console.error(`❌ Failed to generate ${label}:`, result.error);
    }
  } catch (error) {
    console.error(`Error generating ${label}:`, error);
  }
}

function SEOLoading() {
  return (
    <div aria-busy="true" aria-label="Loading SEO settings" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton shape="text" className="h-7 w-44" />
        <Skeleton shape="text" className="h-4 w-80" />
      </div>
      <Skeleton className="h-10 w-full rounded-xl" />
      <div className="flex flex-col gap-5 rounded-3xl border border-border-button-default p-6">
        <Skeleton shape="text" className="h-4 w-32" />
        <Skeleton className="h-9 w-full rounded-2lg" />
        <Skeleton shape="text" className="h-4 w-40" />
        <Skeleton className="h-9 w-full rounded-2lg" />
        <SkeletonText lines={3} />
      </div>
    </div>
  );
}

export default function SEOTab({ isLoading }: SEOTabProps) {
  const [activeSection, setActiveSection] = useState<string>("global");
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [seoSettings, setSeoSettings] = useState<SEOSettings>(createDefaultSEOSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  useEffect(() => {
    const loadSeoSettings = async () => {
      try {
        const response = await fetch("/api/admin/seo-settings");
        const result = await response.json();

        if (result.success && result.settings) {
          setSeoSettings((prev) => ({ ...prev, ...result.settings }));
          console.log("✅ SEO settings loaded successfully");
        }
      } catch (error) {
        console.warn("Failed to load SEO settings, using defaults:", error);
      } finally {
        setIsLoadingSettings(false);
      }
    };

    loadSeoSettings();
  }, []);

  const updateSettings = useCallback((path: string, value: any) => {
    setSeoSettings((prev) => setIn(prev, path, value));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/seo-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seoSettings),
      });
      const result = await response.json();

      if (result.success) {
        console.log("✅ SEO settings saved successfully");
      } else {
        console.error("❌ Failed to save SEO settings:", result.error);
      }
    } catch (error) {
      console.error("Error saving SEO settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const generateSitemap = useCallback(() => postAction("/api/admin/generate-sitemap", "Sitemap"), []);
  const generateRobotsTxt = useCallback(() => postAction("/api/admin/generate-robots", "Robots.txt"), []);

  const handleReset = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/seo-settings", { method: "DELETE" });
      const result = await response.json();

      if (result.success) {
        console.log("✅ SEO settings reset successfully");
        window.location.reload();
      } else {
        console.error("❌ Failed to reset SEO settings:", result.error);
      }
    } catch (error) {
      console.error("Error resetting SEO settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const canonicalBaseURL = seoSettings.canonicalBaseURL;
  const testStructuredData = useCallback(() => {
    try {
      window.open(`https://search.google.com/test/rich-results?url=${encodeURIComponent(canonicalBaseURL)}`, "_blank");
    } catch (error) {
      console.error("Error opening structured data test:", error);
    }
  }, [canonicalBaseURL]);

  if (isLoading || isLoadingSettings) {
    return <SEOLoading />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-title-1-semibold text-text-primary">SEO Settings</h2>
          <p className="text-body-regular text-text-secondary">Manage search engine optimization and analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="small" leadingIcon={RiRefreshLine} onClick={() => setIsResetOpen(true)} disabled={isSaving}>
            Reset to Defaults
          </Button>
          <Button variant="primary" size="small" leadingIcon={RiSaveLine} onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <AlertDialog
        isOpen={isResetOpen}
        onOpenChange={setIsResetOpen}
        title="Reset SEO settings?"
        description="Are you sure you want to reset all SEO settings to defaults? This action cannot be undone."
        confirmLabel="Reset to Defaults"
        pendingLabel="Resetting..."
        onConfirm={handleReset}
      />

      <Tabs selectedKey={activeSection} onSelectionChange={(key) => setActiveSection(String(key))}>
        <div className="overflow-x-auto">
          <TabList aria-label="SEO sections" className="min-w-max">
            {SECTIONS.map((section) => (
              <Tab key={section.id} id={section.id} icon={section.icon}>
                {section.label}
              </Tab>
            ))}
          </TabList>
        </div>

        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-6">
          <TabPanel id="global">
            <GlobalMetaSection settings={seoSettings} update={updateSettings} />
          </TabPanel>
          <TabPanel id="schema">
            <SchemaSection settings={seoSettings} update={updateSettings} />
          </TabPanel>
          <TabPanel id="technical">
            <TechnicalSEOSection
              settings={seoSettings}
              update={updateSettings}
              onGenerateSitemap={generateSitemap}
              onGenerateRobots={generateRobotsTxt}
            />
          </TabPanel>
          <TabPanel id="analytics">
            <AnalyticsSection settings={seoSettings} update={updateSettings} />
          </TabPanel>
          <TabPanel id="pages">
            <PageSettingsSection settings={seoSettings} update={updateSettings} />
          </TabPanel>
          <TabPanel id="tools">
            <SEOToolsSection onGenerateSitemap={generateSitemap} onTestStructuredData={testStructuredData} />
          </TabPanel>
        </div>
      </Tabs>
    </div>
  );
}
