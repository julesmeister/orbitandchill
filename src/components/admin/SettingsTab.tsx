/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState } from "react";
import { RiSettings3Line } from "@remixicon/react";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { useAdminSettings } from "@/hooks/useAdminSettings";
import { useSettingsFilters } from "@/hooks/useSettingsFilters";
import { CATEGORY_INFO } from "@/utils/adminSettings";
import StatusToast from "../reusable/StatusToast";
import SettingsCategory from "./settings/SettingsCategory";
import SettingsFilters from "./settings/SettingsFilters";
import SettingsHeader from "./settings/SettingsHeader";

interface SettingsTabProps {
  isLoading?: boolean;
}

const SKELETON_GROUPS = [0, 1, 2, 3];

function SettingsGroupsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading settings" className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {SKELETON_GROUPS.map((i) => (
        <div key={i} className="flex flex-col gap-4 rounded-3xl border border-border-button-default p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-5 shrink-0 rounded-md" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton shape="text" className="h-4 w-32" />
              <Skeleton shape="text" className="h-3.5 w-56" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SettingsTab({ isLoading: externalLoading = false }: SettingsTabProps) {
  const {
    selectedCategory,
    searchQuery,
    showAdvanced,
    setSelectedCategory,
    setSearchQuery,
    setShowAdvanced,
  } = useSettingsFilters([]);

  const {
    settings,
    categories,
    editedSettings,
    expandedCategories,
    isLoading,
    isSaving,
    isResetting,
    notification,
    hasUnsavedChanges,
    editedSettingsCount,
    saveSettings,
    resetSettings,
    updateSetting,
    toggleCategory,
    getSettingValue,
    clearNotification,
  } = useAdminSettings(selectedCategory, searchQuery);

  // Searching is server-side (useAdminSettings); this only groups what came back.
  const { settingsByCategory } = useSettingsFilters(settings);

  // After the first load, refetches keep the header and filters mounted so the search field keeps focus.
  const [hasLoaded, setHasLoaded] = useState(false);
  useEffect(() => {
    if (!isLoading) setHasLoaded(true);
  }, [isLoading]);

  if (isLoading && !hasLoaded) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Skeleton shape="text" className="h-7 w-48" />
          <Skeleton shape="text" className="h-4 w-80" />
        </div>
        <Skeleton className="h-24 rounded-3xl" />
        <SettingsGroupsSkeleton />
      </div>
    );
  }

  const categoryEntries = Object.entries(settingsByCategory);

  return (
    <div className="flex flex-col gap-6">
      <SettingsHeader
        hasUnsavedChanges={hasUnsavedChanges}
        editedSettingsCount={editedSettingsCount}
        isResetting={isResetting}
        isSaving={isSaving}
        onReset={() => resetSettings(selectedCategory)}
        onSave={saveSettings}
      />

      <StatusToast
        title={notification?.type === "success" ? "Success" : "Error"}
        message={notification?.message || ""}
        status={notification?.type === "success" ? "success" : "error"}
        isVisible={!!notification}
        onHide={clearNotification}
        duration={3000}
      />

      <SettingsFilters
        categories={categories}
        categoryInfo={CATEGORY_INFO}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        showAdvanced={showAdvanced}
        onCategoryChange={setSelectedCategory}
        onSearchChange={setSearchQuery}
        onAdvancedToggle={setShowAdvanced}
      />

      {isLoading ? (
        <SettingsGroupsSkeleton />
      ) : categoryEntries.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-10 text-center">
          <RiSettings3Line aria-hidden className="mb-2 size-8 text-foreground-icon-tertiary" />
          <h3 className="text-body-medium text-text-primary">No settings found</h3>
          <p className="text-body-regular text-text-secondary">
            {searchQuery ? "Try adjusting your search criteria." : "No settings available in this category."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          {categoryEntries.map(([category, categorySettings]) => (
            <SettingsCategory
              key={category}
              category={category}
              settings={categorySettings}
              categoryInfo={CATEGORY_INFO[category] || { name: category, description: "", icon: "" }}
              isExpanded={expandedCategories.has(category)}
              editedSettings={editedSettings}
              showAdvanced={showAdvanced}
              onToggle={() => toggleCategory(category)}
              onSettingChange={updateSetting}
              getSettingValue={getSettingValue}
            />
          ))}
        </div>
      )}
    </div>
  );
}
