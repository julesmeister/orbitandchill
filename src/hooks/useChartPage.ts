/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUserStore } from '../store/userStore';
import { useChartTab } from '../store/chartStore';
import { useNatalChart } from './useNatalChart';
import { usePeopleAPI } from './usePeopleAPI';
import { Person } from '../types/people';
import { trackChartGeneration } from '../lib/analytics'; // Use Google Analytics
import { BRAND } from '../config/brand';
import { takePendingChartGeneration } from '@/utils/chartGenerationHandoff';
import { ChartApiService } from '@/services/chartApiService';

export const useChartPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isProfileComplete, isLoading: isUserLoading, loadProfile } = useUserStore();
  const { activeTab, setActiveTab } = useChartTab();
  const { defaultPerson, selectedPerson: peopleSelectedPerson, setSelectedPerson: setApiSelectedPerson } = usePeopleAPI();
  
  // Local state
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [sharedChartLoaded, setSharedChartLoaded] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isHandoffPending, setIsHandoffPending] = useState(false);
  
  // The chart subject is the person picked in the people list; otherwise the account owner.
  const explicitSelectedPerson = peopleSelectedPerson || selectedPerson;
  const activeSelectedPerson = explicitSelectedPerson || defaultPerson;

  // Chart management
  const {
    generateChart,
    isGenerating,
    cachedChart: hookChart,
    shareChart,
    hasExistingChart,
    clearCache,
    setChart,
  } = useNatalChart(activeSelectedPerson);

  useEffect(() => {
    const initializeData = async () => {
      if (!user && !isUserLoading) {
        await loadProfile();
      }
    };

    initializeData();
  }, [user, isUserLoading, loadProfile]);

  // Birth data of the CURRENT subject. A selected non-owner person always uses their own data.
  const isOwnerSubject = !explicitSelectedPerson || (explicitSelectedPerson.relationship === 'self' && Boolean(explicitSelectedPerson.isDefault));
  const subjectBirthData = (!isOwnerSubject ? explicitSelectedPerson?.birthData : (user?.birthData?.dateOfBirth ? user.birthData : activeSelectedPerson?.birthData)) || null;
  const subjectName = (activeSelectedPerson?.name || user?.username || 'Natal Chart').trim() || 'Natal Chart';
  const subjectReady = Boolean(
    user?.id && subjectBirthData?.dateOfBirth && subjectBirthData.timeOfBirth &&
    ((subjectBirthData.coordinates?.lat && subjectBirthData.coordinates?.lon) || subjectBirthData.locationOfBirth)
  );
  const subjectKey = subjectReady && subjectBirthData
    ? JSON.stringify([user?.id, explicitSelectedPerson?.id || 'owner', subjectName, subjectBirthData.dateOfBirth, subjectBirthData.timeOfBirth, subjectBirthData.locationOfBirth, subjectBirthData.coordinates?.lat, subjectBirthData.coordinates?.lon])
    : null;

  // The chart on screen always belongs to the key it was generated for.
  const [displayedKey, setDisplayedKey] = useState<string | null>(null);
  const cachedChart = hookChart && displayedKey !== null && displayedKey === subjectKey ? hookChart : null;

  // Latest values for the generation effect without re-triggering it.
  const generateRef = useRef(generateChart);
  generateRef.current = generateChart;
  const subjectRef = useRef({ subjectName, subjectBirthData });
  subjectRef.current = { subjectName, subjectBirthData };
  const sequenceRef = useRef(0);

  // ONE generation per subject change. Newer subjects always win; no skip-sets, no busy gates.
  useEffect(() => {
    if (!subjectKey || !user?.id) return;
    const sequence = ++sequenceRef.current;
    const ownerId = user.id;
    const { subjectName: name, subjectBirthData: birth } = subjectRef.current;
    if (!birth) return;

    console.info('[chart-subject] generating', { sequence, name, dateOfBirth: birth.dateOfBirth, timeOfBirth: birth.timeOfBirth, place: birth.locationOfBirth });
    setChartError(null);
    clearCache();

    const run = async () => {
      let handoffPending = false;
      try {
        const pending = takePendingChartGeneration(ownerId, birth);
        if (pending) {
          handoffPending = true;
          setIsHandoffPending(true);
        }
        const chartData = await (pending || generateRef.current({
          name,
          dateOfBirth: birth.dateOfBirth,
          timeOfBirth: birth.timeOfBirth,
          locationOfBirth: birth.locationOfBirth || 'Unknown',
          coordinates: birth.coordinates
        }));

        if (sequence !== sequenceRef.current || useUserStore.getState().user?.id !== ownerId) {
          console.info('[chart-subject] discarded outdated result', { sequence });
          return;
        }
        if (chartData) {
          setChart(chartData);
          setDisplayedKey(subjectKey);
          console.info('[chart-subject] showing', { sequence, name: chartData.metadata?.name, dateOfBirth: chartData.metadata?.birthData?.dateOfBirth });
        } else {
          setChartError(ChartApiService.getLastError() || 'Unable to generate this chart. Please try again.');
        }
      } catch (error: any) {
        console.error('Error in controlled chart loading:', error);
        if (sequence === sequenceRef.current) {
          setChartError(ChartApiService.getLastError() || 'Unable to generate this chart. Please try again.');
        }
      } finally {
        if (handoffPending) setIsHandoffPending(false);
      }
    };

    void run();
  }, [subjectKey, user?.id, retryCount, clearCache, setChart]);

  // Handle share token from URL
  useEffect(() => {
    const shareToken = searchParams.get('shareToken');
    if (shareToken && !sharedChartLoaded) {
      const loadSharedChart = async () => {
        try {
          const response = await fetch(`/api/charts/shared?shareToken=${shareToken}`);
          const result = await response.json();
          
          if (result.success && result.chart) {
            const sharedChart = result.chart;
            // Convert shared chart to person format
            const sharedPerson: Person = {
              id: `shared_${shareToken}`,
              userId: 'shared',
              name: sharedChart.subjectName || 'Shared Chart',
              relationship: 'other',
              birthData: {
                dateOfBirth: sharedChart.dateOfBirth,
                timeOfBirth: sharedChart.timeOfBirth,
                locationOfBirth: sharedChart.locationOfBirth,
                coordinates: {
                  lat: sharedChart.latitude?.toString() || '',
                  lon: sharedChart.longitude?.toString() || '',
                },
              },
              createdAt: new Date(sharedChart.createdAt),
              updatedAt: new Date(sharedChart.createdAt),
              notes: `Shared chart from ${new Date(sharedChart.createdAt).toLocaleDateString()}`,
            };
            
            // Set as selected person
            setSelectedPerson(sharedPerson);
            setApiSelectedPerson(sharedPerson.id);
            setSharedChartLoaded(true);
            
            // Show success message
            
            // Clean up URL by removing the share token
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('shareToken');
            router.replace(newUrl.pathname + newUrl.search);
          } else {
          }
        } catch (error) {
          console.error('Error loading shared chart:', error);
        }
      };
      
      loadSharedChart();
    }
  }, [searchParams, sharedChartLoaded, router, setApiSelectedPerson]);

  // Track page view analytics
  useEffect(() => {
    // Page view tracking handled by Google Analytics automatically
  }, []);
  
  // Handler functions
  const handleClearAllCaches = async () => {
    if (!user) return;
    
    try {
      await handleRegenerateChart();
    } catch (error) {
    }
  };
  
  const handleRegenerateChart = async () => {
    const { subjectName: name, subjectBirthData: birth } = subjectRef.current;
    if (!birth || !subjectKey) {
      return;
    }
    const sequence = ++sequenceRef.current;

    try {
      clearCache();
      const chartData = await generateChart(
        {
          name,
          dateOfBirth: birth.dateOfBirth,
          timeOfBirth: birth.timeOfBirth,
          locationOfBirth: birth.locationOfBirth,
          coordinates: birth.coordinates,
        },
        true // forceRegenerate
      );
      if (sequence === sequenceRef.current && chartData) {
        setChart(chartData);
        setDisplayedKey(subjectKey);
      }

      trackChartGeneration('natal', {
        isRegeneration: true,
        personName: name
      });
    } catch (error: any) {
      console.error('Chart regeneration error:', error.message);
    }
  };

  const handlePersonChange = (person: Person | null) => {
    setChartError(null);
    setSelectedPerson(person);
    setApiSelectedPerson(person?.id || null);
    // The generation effect reacts to the new subject key.
  };

  const handleAddPersonClick = () => {
    // This is now handled by ChartQuickActions component
  };
  
  const handleShare = async () => {
    if (cachedChart?.id) {
      const shareUrl = await shareChart(cachedChart.id);
      if (shareUrl) {
        if (navigator.share) {
          try {
            await navigator.share({
              title: `${cachedChart.metadata?.name || 'My'} Natal Chart`,
              text: `Check out ${cachedChart.metadata?.name || 'my'} natal chart from ${BRAND.name}!`,
              url: shareUrl,
            });
          } catch {
            // User cancelled sharing or sharing failed, copy to clipboard
            try {
              await navigator.clipboard.writeText(shareUrl);
            } catch (clipboardError) {
              // Fallback: try to focus the document and retry
              try {
                window.focus();
                await navigator.clipboard.writeText(shareUrl);
                } catch (retryError) {
                // Final fallback: show the URL to user
              }
            }
          }
        } else {
          // Fallback to clipboard
          try {
            await navigator.clipboard.writeText(shareUrl);
          } catch (clipboardError) {
            // Fallback: try to focus the document and retry
            try {
              window.focus();
              await navigator.clipboard.writeText(shareUrl);
            } catch (retryError) {
              // Final fallback: show the URL to user
            }
          }
        }
      }
    }
  };
  
  // Use the activeSelectedPerson which properly includes the default person with relationship: 'self'
  const personToShow = activeSelectedPerson;

  const birthDataToShow = cachedChart?.metadata?.birthData || subjectBirthData || personToShow?.birthData;

  // Determine if user has birth data (form was submitted)
  // Check both personToShow and user birthData to catch all cases
  const hasBirthData = subjectReady;

  // OPTIMIZED: Smarter loading state that reduces perceived loading time
  // Show loading when:
  // 1. User is loading
  // 2. No user and no cached chart
  // 3. Currently generating and no cached chart
  // 4. Has birth data but no chart yet (post-form submission)
  const isLoading = isUserLoading ||
                    (!user && !cachedChart) ||
                    (isGenerating && !cachedChart) ||
                    (hasBirthData && !cachedChart && !isGenerating && !chartError && Boolean(user?.id));

  const loadingTitle = isUserLoading ? 'Loading Your Profile' :
    isGenerating && !cachedChart ? 'Generating Your Chart' :
    cachedChart && isGenerating ? 'Updating Chart' :
    hasBirthData ? 'Preparing Your Chart' :
    'Loading Your Chart';

  const loadingDescription = isUserLoading ? 'Retrieving your birth data and preferences...' :
    isGenerating && !cachedChart ? 'Creating your cosmic blueprint from the stars...' :
    cachedChart && isGenerating ? 'Refreshing your chart with latest calculations...' :
    hasBirthData ? 'Calculating planetary positions and aspects...' :
    'Retrieving your cosmic blueprint...';
  
  
  return {
    // State
    router,
    user,
    selectedPerson,
    activeSelectedPerson,
    activeTab,
    cachedChart,
    personToShow,
    birthDataToShow,

    // Loading states
    isLoading,
    isGenerating,
    loadingTitle,
    loadingDescription,
    hasBirthData,
    chartError,

    // Handlers
    handleClearAllCaches,
    handleRegenerateChart,
    handlePersonChange,
    handleAddPersonClick,
    handleShare,
    retryChart: () => {
      setChartError(null);
      setRetryCount((count) => count + 1);
    },
    setActiveTab,
  };
};