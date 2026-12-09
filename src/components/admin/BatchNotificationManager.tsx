/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { useBatchNotifications, useBatchPreferences } from '@/hooks/useBatchNotifications';

interface BatchNotificationManagerProps {
  className?: string;
}

/**
 * Admin component for managing batch notifications
 */
export const BatchNotificationManager: React.FC<BatchNotificationManagerProps> = ({
  className = ''
}) => {
  const {
    batchStats,
    isLoading,
    getBatchStats,
    processAllBatches,
    clearAllBatches,
    hasPendingBatches,
    pendingCount
  } = useBatchNotifications();

  const {
    batchEnabled,
    setBatchEnabled,
    batchDelay,
    setBatchDelay,
    maxBatchSize,
    setMaxBatchSize
  } = useBatchPreferences();

  const [isProcessing, setIsProcessing] = useState(false);
  const [lastProcessed, setLastProcessed] = useState<Date | null>(null);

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
      console.error('Error processing batches:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to clear all pending batches? This will process them into notifications.')) {
      return;
    }

    setIsProcessing(true);
    try {
      await clearAllBatches();
      setLastProcessed(new Date());
    } catch (error) {
      console.error('Error clearing batches:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString();
  };

  return (
    <div className={`bg-background-primary-default rounded-lg border p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-text-primary">Batch Notification Manager</h3>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={getBatchStats}
            disabled={isLoading}
            className="px-3 py-1 text-sm bg-background-secondary-default text-text-secondary rounded hover:bg-background-tertiary-hover disabled:opacity-50"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          
          {hasPendingBatches && (
            <span className="px-2 py-1 text-xs bg-[var(--color-brand-yellow)] text-text-primary rounded-full">
              {pendingCount} pending
            </span>
          )}
        </div>
      </div>

      {/* Batch Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-accent-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-accent-600">
            {batchStats?.pendingBatches || 0}
          </div>
          <div className="text-sm text-accent-700">Active Batches</div>
        </div>
        
        <div className="bg-[var(--color-brand-yellow)] p-4 rounded-lg">
          <div className="text-2xl font-bold text-text-primary">
            {batchStats?.totalPendingNotifications || 0}
          </div>
          <div className="text-sm text-text-primary">Pending Notifications</div>
        </div>
        
        <div className="bg-[var(--color-brand-green)] p-4 rounded-lg">
          <div className="text-2xl font-bold text-state-success-text">
            {lastProcessed ? formatTime(lastProcessed) : 'Never'}
          </div>
          <div className="text-sm text-state-success-text">Last Processed</div>
        </div>
      </div>

      {/* Active Batch Details */}
      {batchStats?.activeBatchKeys && batchStats.activeBatchKeys.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-text-primary mb-3">Active Batch Keys</h4>
          <div className="bg-background-secondary-default p-3 rounded max-h-32 overflow-y-auto">
            {batchStats.activeBatchKeys.map((key, index) => (
              <div key={index} className="text-sm text-text-secondary font-mono mb-1">
                {key}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Batch Settings */}
      <div className="mb-6">
        <h4 className="font-medium text-text-primary mb-3">Batch Settings</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={batchEnabled}
                onChange={(e) => setBatchEnabled(e.target.checked)}
                className="rounded border-border-button-default text-accent-600 focus:ring-border-focus-ring"
              />
              <span className="text-sm text-text-secondary">Enable batch notifications</span>
            </label>
          </div>
          
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Batch delay (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={batchDelay}
              onChange={(e) => setBatchDelay(parseInt(e.target.value) || 5)}
              className="w-full px-3 py-1 text-sm border border-border-button-default rounded focus:ring-border-focus-ring focus:border-border-focus-ring"
            />
          </div>
          
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Max batch size
            </label>
            <input
              type="number"
              min="2"
              max="50"
              value={maxBatchSize}
              onChange={(e) => setMaxBatchSize(parseInt(e.target.value) || 10)}
              className="w-full px-3 py-1 text-sm border border-border-button-default rounded focus:ring-border-focus-ring focus:border-border-focus-ring"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="text-sm text-text-secondary">
          {hasPendingBatches 
            ? `${pendingCount} notifications waiting to be batched`
            : 'No pending batches'
          }
        </div>
        
        <div className="flex items-center space-x-3">
          {hasPendingBatches && (
            <>
              <button
                onClick={handleProcessAll}
                disabled={isProcessing}
                className="px-4 py-2 bg-accent-600 text-text-white rounded hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Process All Batches'}
              </button>
              
              <button
                onClick={handleClearAll}
                disabled={isProcessing}
                className="px-4 py-2 bg-red-600 text-text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Batch Status Indicator */}
      <div className="mt-4 p-3 rounded-lg bg-background-secondary-default">
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-secondary">Batch Processing Status</span>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${
              batchEnabled 
                ? (hasPendingBatches ? 'bg-yellow-400' : 'bg-green-400')
                : 'bg-gray-400'
            }`}></div>
            <span className="text-sm text-text-secondary">
              {!batchEnabled 
                ? 'Disabled' 
                : hasPendingBatches 
                  ? 'Active' 
                  : 'Idle'
              }
            </span>
          </div>
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-4 p-3 bg-accent-50 rounded-lg">
        <h5 className="text-sm font-medium text-text-primary mb-1">How Batch Notifications Work</h5>
        <ul className="text-sm text-accent-800 space-y-1">
          <li>• Similar notifications are grouped together to reduce spam</li>
          <li>• Batches are processed after {batchDelay} minutes or when {maxBatchSize} events are reached</li>
          <li>• High-priority notifications (mentions, warnings) are sent immediately</li>
          <li>• Users see grouped messages like "John, Sarah and 3 others liked your post"</li>
        </ul>
      </div>
    </div>
  );
};

export default BatchNotificationManager;