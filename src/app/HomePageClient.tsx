"use client";

import { lazy, Suspense, useState, useMemo, useCallback } from 'react';
import { NatalChartFormData } from '@/hooks/dataHooks/useFormData';
import { useProgressiveLoad } from '@/hooks/useProgressiveLoad';
import { Skeleton } from '@/components/base/skeleton/skeleton';

import NatalChartSection from '@/components/reusable/NatalChartSection';
import StickyNavigationButtons from '@/components/reusable/StickyNavigationButtons';
import { natalChartSectionConfig } from '@/config/sectionConfigs';
import { useUserStore } from '@/store/userStore';
import { useNatalChart } from '@/hooks/useNatalChart';
import { useRouter } from 'next/navigation';
import { useStatusToast } from '@/hooks/useStatusToast';
import StatusToast from '@/components/reusable/StatusToast';
import HomePageStructuredData from '@/components/SEO/HomePageStructuredData';

const AstrologicalEvents = lazy(() => import('@/components/AstrologicalEvents'));

export default function HomePageClient() {
  const router = useRouter();
  const { shouldLoad: shouldLoadEvents, ref: eventsRef } = useProgressiveLoad({
    useIntersection: true,
    rootMargin: '400px'
  });
  const { user, hasStoredData, isProfileComplete } = useUserStore();
  const { cachedChart } = useNatalChart();
  const [showingForm, setShowingForm] = useState(false);
  const [isOpeningChart, setIsOpeningChart] = useState(false);

  // Use status toast hook
  const { toast: statusToast, showLoading, showError, hideStatus } = useStatusToast();

  // The form has already saved the birth data and selected the owner (useFormData).
  // The chart page is the only place that generates, so here we just navigate.
  const handleFormSubmit = useCallback((_formData: NatalChartFormData) => {
    if (!user) {
      showError('Profile Error', 'User profile not loaded. Please refresh the page.');
      return;
    }
    showLoading('Opening Chart', 'Taking you to your natal chart...', true);
    setIsOpeningChart(true);
    router.push('/chart');
  }, [user, showLoading, showError, router]);

  // Show chart preview if user has complete data and a cached chart
  const shouldShowChart = useMemo(() => 
    hasStoredData && isProfileComplete && cachedChart && !showingForm,
    [hasStoredData, isProfileComplete, cachedChart, showingForm]
  );

  return (
    <>
      {/* Form and Chart Section - Synapsas Style */}
      <div id="natal-chart-section">
        <h1 className="sr-only">Create your natal chart</h1>
        <NatalChartSection
          config={natalChartSectionConfig}
          user={user}
          cachedChart={cachedChart}
          shouldShowChart={shouldShowChart}
          isGenerating={isOpeningChart}
          onFormSubmit={handleFormSubmit}
          onEditData={() => setShowingForm(true)}
        />
      </div>

      {/* Astrological Events Section */}
      <div id="astrological-events-section" ref={eventsRef} className="min-h-[24rem] scroll-mt-20">
        {shouldLoadEvents && (
          <Suspense fallback={<Skeleton className="mx-auto h-96 w-full max-w-5xl rounded-3xl" />}>
            <AstrologicalEvents />
          </Suspense>
        )}
      </div>

      {/* Status Toast */}
      <StatusToast
        title={statusToast.title}
        message={statusToast.message}
        status={statusToast.status}
        isVisible={statusToast.isVisible}
        onHide={hideStatus}
        duration={statusToast.duration}
        showProgress={statusToast.showProgress}
        progress={statusToast.progress}
      />

      {/* Homepage-specific Structured Data */}
      <HomePageStructuredData />

      {/* Sticky Navigation Buttons */}
      <StickyNavigationButtons />
    </>
  );
}
