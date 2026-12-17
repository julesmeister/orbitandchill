/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useCallback, useState } from "react";
import { RiRefreshLine, RiSaveLine, RiSearchLine } from "@remixicon/react";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { usePremiumAdmin } from "@/hooks/usePremiumAdmin";
import { usePremiumFilters } from "@/hooks/usePremiumFilters";
import { PremiumTabProps } from "@/types/premium";
import StatusToast from "../reusable/StatusToast";
import PremiumFeatureCard from "./premium/PremiumFeatureCard";
import PremiumFilters from "./premium/PremiumFilters";
import PremiumStatsCards from "./premium/PremiumStatsCards";

type ToastStatus = "loading" | "success" | "error" | "info";

const SKELETON_ROWS = [0, 1, 2, 3];

function PremiumLoading() {
  return (
    <div aria-busy="true" aria-label="Loading premium features" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton shape="text" className="h-7 w-56" />
        <Skeleton shape="text" className="h-4 w-80" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SKELETON_ROWS.map((i) => (
          <Skeleton key={i} className="h-[132px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-28 rounded-3xl" />
      <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default p-6">
        {SKELETON_ROWS.map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton shape="text" className="h-4 w-48" />
              <Skeleton shape="text" className="h-3.5 w-3/4" />
            </div>
            <Skeleton className="h-4 w-28 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PremiumTab({ isLoading = false }: PremiumTabProps) {
  const [toast, setToast] = useState({
    isVisible: false,
    title: "",
    message: "",
    status: "info" as ToastStatus,
  });

  const showToast = useCallback((title: string, message: string, status: ToastStatus) => {
    setToast({ isVisible: true, title, message, status });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, isVisible: false }));
  }, []);

  const {
    features,
    hasChanges,
    isLoading: adminIsLoading,
    saveChanges,
    handleFeatureToggle,
    handleToggleAll,
    resetToDefaults,
  } = usePremiumAdmin(showToast);

  const {
    filterCategory,
    setFilterCategory,
    filterStatus,
    setFilterStatus,
    activeSection,
    setActiveSection,
    categoryOptions,
    statusOptions,
    sectionTabs,
    filteredFeatures,
  } = usePremiumFilters(features);

  if (isLoading || adminIsLoading) {
    return <PremiumLoading />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-semibold text-text-primary">Premium Features</h1>
          <p className="text-body-regular text-text-secondary">Control which features are available to free vs premium users</p>
        </div>

        {hasChanges && (
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="small" leadingIcon={RiRefreshLine} onClick={resetToDefaults}>
              Reset to Defaults
            </Button>
            <Button variant="primary" size="small" leadingIcon={RiSaveLine} onClick={saveChanges}>
              Save Changes
            </Button>
          </div>
        )}
      </div>

      <PremiumStatsCards features={features} />

      <PremiumFilters
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        categoryOptions={categoryOptions}
        statusOptions={statusOptions}
        sectionTabs={sectionTabs}
        onToggleAll={handleToggleAll}
      />

      <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
        <div className="flex flex-col gap-0.5 border-b border-separator-border px-4 py-4 md:px-6">
          <h3 className="flex items-center gap-2 text-title-3-semibold text-text-primary">
            Features <Counter>{filteredFeatures.length}</Counter>
          </h3>
          <p className="text-body-regular text-text-secondary">Manage which features are available to different user tiers</p>
        </div>

        {filteredFeatures.length === 0 ? (
          <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
            <RiSearchLine aria-hidden className="mb-2 size-8 text-foreground-icon-tertiary" />
            <h3 className="text-body-medium text-text-primary">No features found</h3>
            <p className="text-body-regular text-text-secondary">Try adjusting your filter criteria</p>
          </div>
        ) : (
          <div className="divide-y divide-separator-border">
            {filteredFeatures.map((feature) => (
              <PremiumFeatureCard key={feature.id} feature={feature} onToggle={handleFeatureToggle} />
            ))}
          </div>
        )}
      </div>

      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.isVisible}
        onHide={hideToast}
        duration={toast.status === "loading" ? 0 : 5000}
      />
    </div>
  );
}
