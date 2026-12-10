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
  
  // Use people system's selected person, or local state, or default person
  const activeSelectedPerson = peopleSelectedPerson || selectedPerson || defaultPerson;
  
  // Chart management
  const {
    generateChart,
    isGenerating,
    cachedChart,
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
  
  // Track what charts we've already generated to prevent loops
  const generatedChartsRef = useRef<Set<string>>(new Set());
  const activeRequestKeyRef = useRef<string | null>(null);

  // Load existing charts and generate ONE chart if needed (NO LOOPS)
  useEffect(() => {
    if (!user?.id) {
      activeRequestKeyRef.current = null;
      return;
    }
    if (isGenerating) {
      return;
    }

    // PRIORITY: Use user.birthData first, as it's always the freshest source
    // Only fall back to activeSelectedPerson.birthData if no user data exists
    const birthDataSource = user?.birthData || activeSelectedPerson?.birthData;
    if (!birthDataSource?.dateOfBirth || !birthDataSource.timeOfBirth || !birthDataSource.coordinates?.lat || !birthDataSource.coordinates?.lon) {
      activeRequestKeyRef.current = null;
      return;
    }
    const personKey = JSON.stringify([user.id, peopleSelectedPerson?.id || selectedPerson?.id || 'default', birthDataSource.dateOfBirth, birthDataSource.timeOfBirth, birthDataSource.locationOfBirth, birthDataSource.coordinates.lat, birthDataSource.coordinates.lon]);
    activeRequestKeyRef.current = personKey;

    // Skip if we've already generated a chart with this exact data
    if (generatedChartsRef.current.has(personKey)) {
      return;
    }

    const loadChartsOnce = async () => {
      generatedChartsRef.current.add(personKey);
      setChartError(null);
      try {
        // ALWAYS CLEAR CACHE AND GENERATE FRESH FROM API (no cache usage)
        if (cachedChart) {
          clearCache();
        }

        if (birthDataSource) {
          const pending = !peopleSelectedPerson && !selectedPerson
            ? takePendingChartGeneration(user.id, birthDataSource)
            : null;
          const chartData = await (pending || generateChart({
            name: activeSelectedPerson?.name || user?.username || 'Natal Chart',
            dateOfBirth: birthDataSource.dateOfBirth,
            timeOfBirth: birthDataSource.timeOfBirth,
            locationOfBirth: birthDataSource.locationOfBirth || 'Unknown',
            coordinates: birthDataSource.coordinates
          }, true));

          if (activeRequestKeyRef.current !== personKey || useUserStore.getState().user?.id !== user.id) return;
          if (chartData) {
            if (pending) setChart(chartData);
          } else {
            setChartError('Unable to generate your chart. Please try again.');
          }
        }
      } catch (error: any) {
        console.error('Error in controlled chart loading:', error);
        if (activeRequestKeyRef.current === personKey) {
          setChartError('Unable to generate your chart. Please try again.');
        }
      }
    };

    loadChartsOnce();
  }, [user, activeSelectedPerson, peopleSelectedPerson, selectedPerson, isGenerating, generateChart, cachedChart, clearCache, setChart, retryCount]);
  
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
    const personToUse = activeSelectedPerson;

    if (!personToUse?.birthData) {
      return;
    }

    try {
      // Clear existing chart first for clean state
      clearCache();

      const chartData = await generateChart(
        {
          name: personToUse.name || "",
          dateOfBirth: personToUse.birthData.dateOfBirth,
          timeOfBirth: personToUse.birthData.timeOfBirth,
          locationOfBirth: personToUse.birthData.locationOfBirth,
          coordinates: personToUse.birthData.coordinates,
        },
        true // forceRegenerate
      );

      trackChartGeneration('natal', {
        isRegeneration: true,
        personName: personToUse.name
      });
    } catch (error: any) {
      console.error('Chart regeneration error:', error.message);
    }
  };
  
  const handlePersonChange = async (person: Person | null) => {
    activeRequestKeyRef.current = null;
    setChartError(null);
    setSelectedPerson(person);
    setApiSelectedPerson(person?.id || null);

    // Clear existing chart when switching people
    clearCache();

    // Clear ALL generation tracking to allow regeneration with new data
    generatedChartsRef.current.clear();

    // If no person selected, stop here
    if (!person?.birthData) {
      return;
    }

    // Generate chart for the new person
    try {
      await generateChart({
        name: person.name || "",
        dateOfBirth: person.birthData.dateOfBirth,
        timeOfBirth: person.birthData.timeOfBirth,
        locationOfBirth: person.birthData.locationOfBirth,
        coordinates: person.birthData.coordinates,
      }, true); // Force regenerate to ensure fresh data
    } catch (error) {
      console.error('Error generating chart for new person:', error);
    }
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

  // PRIORITY: Always prefer fresh user.birthData first, then person data, then cached
  const birthDataToShow = user?.birthData || personToShow?.birthData || cachedChart?.metadata?.birthData;

  // Determine if user has birth data (form was submitted)
  // Check both personToShow and user birthData to catch all cases
  const hasBirthData = Boolean(
    (personToShow?.birthData?.dateOfBirth &&
     personToShow?.birthData?.timeOfBirth &&
     personToShow?.birthData?.coordinates?.lat) ||
    (user?.birthData?.dateOfBirth &&
     user?.birthData?.timeOfBirth &&
     user?.birthData?.coordinates?.lat)
  );

  // OPTIMIZED: Smarter loading state that reduces perceived loading time
  // Show loading when:
  // 1. User is loading
  // 2. No user and no cached chart
  // 3. Currently generating and no cached chart
  // 4. Has birth data but no chart yet (post-form submission)
  const isLoading = isUserLoading ||
                    (!user && !cachedChart) ||
                    (isGenerating && !cachedChart && !hasExistingChart) ||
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
      generatedChartsRef.current.clear();
      setChartError(null);
      setRetryCount((count) => count + 1);
    },
    setActiveTab,
  };
};