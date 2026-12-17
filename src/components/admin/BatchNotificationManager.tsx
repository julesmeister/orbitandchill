/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useState } from "react";
import { RiDeleteBinLine, RiPlayLine, RiRefreshLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import { AlertDialog } from "@/components/base/modal/modal";
import { NumberField } from "@/components/base/number-field/number-field";
import { Switch } from "@/components/base/switch/switch";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useBatchNotifications, useBatchPreferences } from "@/hooks/useBatchNotifications";
import { cx } from "@/utils/cx";

interface BatchNotificationManagerProps {
  className?: string;
}

function StatTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-2xl bg-background-secondary-default p-4">
      <dt className="text-body-medium text-text-secondary">{label}</dt>
      <dd className="text-title-2-semibold text-text-primary tabular-nums">{value}</dd>
    </div>
  );
}

/**
 * Admin component for managing batch notifications
 */
export const BatchNotificationManager: React.FC<BatchNotificationManagerProps> = ({ className = "" }) => {
  const { batchStats, isLoading, getBatchStats, processAllBatches, clearAllBatches, hasPendingBatches, pendingCount } =
    useBatchNotifications();

  const { batchEnabled, setBatchEnabled, batchDelay, setBatchDelay, maxBatchSize, setMaxBatchSize } = useBatchPreferences();

  const [isProcessing, setIsProcessing] = useState(false);
  const [lastProcessed, setLastProcessed] = useState<Date | null>(null);
  const [isClearOpen, setIsClearOpen] = useState(false);
  const keysFade = useScrollFade();

  // Auto-refresh stats every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      getBatchStats();
    }, 30000);

    return () => clearInterval(interval);
  }, [getBatchStats]);

  const handleProcessAll = async () => {
    setIsProcessing(true);
    try {
      const success = await processAllBatches();
      if (success) {
        setLastProcessed(new Date());
      }
    } catch (error) {
      console.error("Error processing batches:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearAll = async () => {
    setIsProcessing(true);
    try {
      await clearAllBatches();
      setLastProcessed(new Date());
    } catch (error) {
      console.error("Error clearing batches:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const statusLabel = !batchEnabled ? "Disabled" : hasPendingBatches ? "Active" : "Idle";
  const activeKeys = batchStats?.activeBatchKeys ?? [];

  return (
    <div className={cx("flex flex-col gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-4 md:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-title-3-semibold text-text-primary">Batch Notification Manager</h3>
        <div className="flex items-center gap-2">
          {hasPendingBatches && (
            <Chip variant="caption" color="yellow">
              {pendingCount} pending
            </Chip>
          )}
          <Button variant="ghost" size="small" leadingIcon={RiRefreshLine} onClick={getBatchStats} disabled={isLoading}>
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Active Batches" value={batchStats?.pendingBatches || 0} />
        <StatTile label="Pending Notifications" value={batchStats?.totalPendingNotifications || 0} />
        <StatTile label="Last Processed" value={lastProcessed ? lastProcessed.toLocaleTimeString() : "Never"} />
      </dl>

      {activeKeys.length > 0 && (
        <section className="flex flex-col gap-2">
          <h4 className="text-headline-medium text-text-primary">Active Batch Keys</h4>
          <div className="relative overflow-hidden rounded-xl bg-background-secondary-default">
            <ul onScroll={keysFade.onScroll} className="flex max-h-32 flex-col gap-1 overflow-y-auto overscroll-contain p-3">
              {activeKeys.map((key, index) => (
                <li key={index} dir="ltr" className="font-mono text-body-2-regular text-text-secondary">
                  {key}
                </li>
              ))}
            </ul>
            <ScrollFade progress={keysFade.progress} surfaceClassName="from-background-secondary-default" />
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h4 className="text-headline-medium text-text-primary">Batch Settings</h4>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          <div className="flex h-9 items-center">
            <Switch isSelected={batchEnabled} onChange={setBatchEnabled}>
              Enable batch notifications
            </Switch>
          </div>
          <NumberField
            label="Batch delay (minutes)"
            minValue={1}
            maxValue={60}
            value={batchDelay}
            onChange={(v) => setBatchDelay(Number.isNaN(v) || !v ? 5 : Math.trunc(v))}
          />
          <NumberField
            label="Max batch size"
            minValue={2}
            maxValue={50}
            value={maxBatchSize}
            onChange={(v) => setMaxBatchSize(Number.isNaN(v) || !v ? 10 : Math.trunc(v))}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-4">
        <p className="text-body-regular text-text-secondary">
          {hasPendingBatches ? `${pendingCount} notifications waiting to be batched` : "No pending batches"}
        </p>
        {hasPendingBatches && (
          <div className="flex items-center gap-2">
            <Button variant="primary" leadingIcon={RiPlayLine} onClick={handleProcessAll} disabled={isProcessing}>
              {isProcessing ? "Processing..." : "Process All Batches"}
            </Button>
            <Button variant="danger" leadingIcon={RiDeleteBinLine} onClick={() => setIsClearOpen(true)} disabled={isProcessing}>
              Clear All
            </Button>
          </div>
        )}
      </div>

      <AlertDialog
        isOpen={isClearOpen}
        onOpenChange={setIsClearOpen}
        title="Clear all pending batches?"
        description="Are you sure you want to clear all pending batches? This will process them into notifications."
        confirmLabel="Clear All"
        pendingLabel="Clearing..."
        onConfirm={handleClearAll}
      />

      <div className="flex items-center justify-between gap-3 rounded-xl bg-background-secondary-default p-3">
        <span className="text-body-regular text-text-secondary">Batch Processing Status</span>
        <span className="flex items-center gap-2 text-body-medium text-text-primary" role="status">
          {batchEnabled ? (
            <StatusDot color={hasPendingBatches ? "yellow" : "green"} />
          ) : (
            <span aria-hidden className="size-1.5 rounded-full bg-foreground-icon-quaternary" />
          )}
          {statusLabel}
        </span>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-accent-50 p-4">
        <h5 className="text-body-medium text-text-primary">How Batch Notifications Work</h5>
        <ul className="flex list-disc flex-col gap-1 ps-5 text-body-2-regular text-text-secondary">
          <li>Similar notifications are grouped together to reduce spam</li>
          <li>
            Batches are processed after {batchDelay} minutes or when {maxBatchSize} events are reached
          </li>
          <li>High-priority notifications (mentions, warnings) are sent immediately</li>
          <li>Users see grouped messages like &quot;John, Sarah and 3 others liked your post&quot;</li>
        </ul>
      </div>
    </div>
  );
};

export default BatchNotificationManager;
