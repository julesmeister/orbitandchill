/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { useInterpretationSections, useChartSidebar } from '@/store/chartStore';
import { usePremiumFeatures } from '@/hooks/usePremiumFeatures';
import { useUserStore } from '@/store/userStore';
import { useDragAndDrop } from '@/hooks/uiHooks/useDragAndDrop';
import { filterVisibleSections, calculateSectionStats, isSectionAccessible } from '@/utils/helpers/sectionHelpers';
import { SidebarHeader } from './SidebarHeader';
import { SidebarSectionItem } from './SidebarSectionItem';
import { SidebarFooter } from './SidebarFooter';
import { ScrollFade, useScrollFade } from '@/components/foundations/scroll-fade/scroll-fade';
import { cx } from '@/utils/cx';

interface InterpretationSidebarProps {
  onSectionClick?: (sectionId: string) => void;
  className?: string;
}

const InterpretationSidebar: React.FC<InterpretationSidebarProps> = ({
  onSectionClick,
  className = ""
}) => {
  const { user } = useUserStore();
  const { shouldShowFeature, features } = usePremiumFeatures();
  const {
    orderedSections,
    reorderSections,
    toggleSectionVisibility,
    resetSectionsToDefault
  } = useInterpretationSections();
  const { sidebarCollapsed, toggleSidebar } = useChartSidebar();

  const [isReorderMode, setIsReorderMode] = useState(false);
  const { progress: scrollProgress, onScroll, reset: resetScrollFade } = useScrollFade();
  const userIsPremium = user?.subscriptionTier === 'premium' || false;

  React.useEffect(() => {
    if (sidebarCollapsed) resetScrollFade();
  }, [sidebarCollapsed, resetScrollFade]);

  // Force reset if needed
  React.useEffect(() => {
    if (orderedSections.length === 0) {
      resetSectionsToDefault();
    }
  }, [orderedSections.length, resetSectionsToDefault]);

  // Use the drag and drop hook
  const {
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    draggedItem,
    dragOverItem
  } = useDragAndDrop({
    items: orderedSections,
    onReorder: reorderSections,
    isEnabled: isReorderMode
  });

  // Get visible sections using the utility
  const visibleSections = useMemo(() => {
    return filterVisibleSections({
      sections: orderedSections,
      isReorderMode,
      userIsPremium,
      shouldShowFeature,
      features
    });
  }, [orderedSections, isReorderMode, userIsPremium, shouldShowFeature, features]);

  // Calculate statistics
  const stats = useMemo(() => {
    return calculateSectionStats(orderedSections, userIsPremium, shouldShowFeature);
  }, [orderedSections, userIsPremium, shouldShowFeature]);

  // Handle section click
  const handleSectionClick = useCallback((section: typeof orderedSections[0]) => {
    if (isReorderMode) return;

    if (section.isPremium && !shouldShowFeature(section.id, userIsPremium)) {
      return;
    }

    onSectionClick?.(section.id);
  }, [isReorderMode, onSectionClick, shouldShowFeature, userIsPremium]);

  // Collapsed view
  if (sidebarCollapsed) {
    return (
      <div className={cx("w-full bg-background-primary-default", className)}>
        <SidebarHeader
          isReorderMode={isReorderMode}
          onReorderToggle={() => setIsReorderMode(!isReorderMode)}
          onReset={resetSectionsToDefault}
          onToggleSidebar={toggleSidebar}
          isCollapsed={true}
        />
      </div>
    );
  }

  // Expanded view
  return (
    <div className={cx("w-full bg-background-primary-default", className)}>
      <SidebarHeader
        isReorderMode={isReorderMode}
        onReorderToggle={() => setIsReorderMode(!isReorderMode)}
        onReset={resetSectionsToDefault}
        onToggleSidebar={toggleSidebar}
        isCollapsed={false}
      />

      {/* Sections List */}
      <div className="relative bg-background-secondary-default">
        <div className="max-h-96 space-y-2 overflow-y-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring" onScroll={onScroll} tabIndex={0} role="region" aria-label="Interpretation sections">
          {visibleSections.length === 0 && (
            <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
              <p className="text-body-medium text-text-primary">No sections to show</p>
              <p className="mt-1 text-body-2-regular text-text-secondary">Customize your reading to show sections again.</p>
            </div>
          )}
          {visibleSections.map((section, index) => {
            const isAccessible = isSectionAccessible(section, userIsPremium, shouldShowFeature, features);
            const isDragging = draggedItem === section.id;
            const isDragOver = dragOverItem === section.id;

            return (
              <SidebarSectionItem
                key={section.id}
                section={section}
                index={index}
                isReorderMode={isReorderMode}
                isDragging={isDragging}
                isDragOver={isDragOver}
                isAccessible={isAccessible}
                userIsPremium={userIsPremium}
                features={features}
                shouldShowFeature={shouldShowFeature}
                onDragStart={(e) => handleDragStart(e, section.id)}
                onDragOver={(e) => handleDragOver(e, section.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, section.id)}
                onClick={() => handleSectionClick(section)}
                onToggleVisibility={toggleSectionVisibility}
              />
            );
          })}
        </div>
        <ScrollFade progress={scrollProgress} surfaceClassName="from-background-secondary-default" />
      </div>

      {/* Footer */}
      {!isReorderMode && (
        <SidebarFooter
          visibleCount={stats.visibleSections}
          totalCount={stats.totalSections}
          lockedCount={stats.lockedSections}
          userIsPremium={userIsPremium}
          features={features}
        />
      )}
    </div>
  );
};

export default InterpretationSidebar;