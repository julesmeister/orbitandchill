"use client";

import { RiArrowDownSLine, RiEditLine, RiLockLine, RiUserLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useUserStore } from '../../store/userStore';
import { getAvatarByIdentifier } from '../../utils/avatarUtils';
import NatalChartForm from '../../components/forms/NatalChartForm';
import { NatalChartFormData } from '../../hooks/dataHooks/useFormData';
import UserActivitySection from '../../components/profile/UserActivitySection';
import UserDiscussionsSection from '../../components/profile/UserDiscussionsSection';
import ProfileStelliums from '../../components/profile/ProfileStelliums';
import { detectStelliums } from '../../utils/stelliumDetection';
import { generateNatalChart } from '../../utils/natalChart';
import LoadingSpinner from '../../components/reusable/LoadingSpinner';
import { User } from '../../types/user';

interface PageProps {
  params: Promise<{
    username: string;
  }>;
}

// Avatar options (matching avatarUtils.ts)
const avatarPaths: string[] = [
  "/avatars/Avatar-1.png",
  "/avatars/Avatar-2.png",
  "/avatars/Avatar-3.png",
  "/avatars/Avatar-4.png",
  "/avatars/Avatar-5.png",
  "/avatars/Avatar-6.png",
  "/avatars/Avatar-7.png",
  "/avatars/Avatar-8.png",
  "/avatars/Avatar-9.png",
  "/avatars/Avatar-10.png",
  "/avatars/Avatar-11.png",
  "/avatars/Avatar-12.png",
  "/avatars/Avatar-13.png",
  "/avatars/Avatar-14.png",
  "/avatars/Avatar-15.png",
  "/avatars/Avatar-16.png",
  "/avatars/Avatar-17.png",
  "/avatars/Avatar-18.png",
  "/avatars/Avatar-19.png",
  "/avatars/Avatar-20.png",
  "/avatars/Avatar-21.png",
  "/avatars/Avatar-22.png",
  "/avatars/Avatar-23.png",
  "/avatars/Avatar-24.png",
  "/avatars/Avatar-25.png",
  "/avatars/Avatar-26.png",
  "/avatars/Avatar-27.png",
  "/avatars/Avatar-28.png",
  "/avatars/Avatar-29.png",
  "/avatars/Avatar-30.png",
  "/avatars/Avatar-31.png",
  "/avatars/Avatar-32.png",
  "/avatars/Avatar-33.png",
  "/avatars/Avatar-34.png",
  "/avatars/Avatar-35.png",
  "/avatars/Avatar-36.png",
];

export default function UserProfilePageClient({ params }: PageProps) {
  const resolvedParams = React.use(params);
  const username = resolvedParams?.username as string;
  const { user: currentUser, updateUser, updateBirthData } = useUserStore();
  
  // Profile user state (the user whose profile we're viewing)
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartCount, setChartCount] = useState(0);
  
  // Edit states (only for own profile)
  const [editingBirthData, setEditingBirthData] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  
  // Collapsible sections state
  const [collapsedSections, setCollapsedSections] = useState({
    account: false,
    birthData: false
  });

  // Check if this is the current user's own profile
  const isOwnProfile = currentUser && profileUser && currentUser.id === profileUser.id;

  // Detect and sync stelliums if user has birth data but missing stellium data
  const detectAndSyncStelliums = useCallback(async (user: User, forceUpdate: boolean = false) => {
    console.log('🔍 detectAndSyncStelliums called:', { 
      userId: user.id, 
      username: user.username, 
      isOwnProfile, 
      hasBirthData: !!user.birthData, 
      forceUpdate 
    });
    
    // Only sync for current user's own profile
    if (!isOwnProfile || !user.birthData) {
      console.log('❌ Skipping stellium detection:', { isOwnProfile, hasBirthData: !!user.birthData });
      return;
    }
    
    // Check if user already has stellium data (skip check if forcing update)
    if (!forceUpdate) {
      const hasStelliumData = (
        (user.stelliumSigns && user.stelliumSigns.length > 0) ||
        (user.stelliumHouses && user.stelliumHouses.length > 0) ||
        user.sunSign ||
        (user.detailedStelliums && user.detailedStelliums.length > 0)
      );
      
      console.log('📊 Current stellium data:', {
        stelliumSigns: user.stelliumSigns,
        stelliumHouses: user.stelliumHouses,
        sunSign: user.sunSign,
        detailedStelliums: user.detailedStelliums,
        hasStelliumData
      });
      
      if (hasStelliumData) {
        console.log('✅ User already has stellium data, skipping detection');
        return;
      }
    } else {
      console.log('🔄 Force update enabled, recalculating stelliums...');
    }
    
    try {
      console.log('🎯 Generating natal chart with birth data:', {
        dateOfBirth: user.birthData.dateOfBirth,
        timeOfBirth: user.birthData.timeOfBirth,
        locationOfBirth: user.birthData.locationOfBirth,
        coordinates: user.birthData.coordinates
      });
      
      // Generate chart data for stellium detection
      const chartResult = await generateNatalChart({
        name: user.username || 'User',
        dateOfBirth: user.birthData.dateOfBirth,
        timeOfBirth: user.birthData.timeOfBirth,
        locationOfBirth: user.birthData.locationOfBirth,
        coordinates: user.birthData.coordinates
      });
      
      console.log('📈 Chart generation result:', {
        hasChartResult: !!chartResult,
        hasMetadata: !!chartResult?.metadata,
        hasChartData: !!chartResult?.metadata?.chartData,
        hasPlanets: !!chartResult?.metadata?.chartData?.planets,
        planetsCount: chartResult?.metadata?.chartData?.planets?.length
      });
      
      if (chartResult && chartResult.metadata && chartResult.metadata.chartData && chartResult.metadata.chartData.planets) {
        console.log('🪐 Planets found:', chartResult.metadata.chartData.planets.map(p => ({
          name: p.name,
          sign: p.sign,
          house: p.house
        })));
        
        // Detect stelliums from chart data
        const stelliumResult = detectStelliums(chartResult.metadata.chartData);
        
        console.log('⭐ Stellium detection result:', stelliumResult);
        
        // Prepare update data
        const updateData: Partial<User> = { hasNatalChart: true };
        
        if (stelliumResult.signStelliums.length > 0) {
          updateData.stelliumSigns = stelliumResult.signStelliums;
          console.log('🌟 Adding sign stelliums:', stelliumResult.signStelliums);
        }
        
        if (stelliumResult.houseStelliums.length > 0) {
          updateData.stelliumHouses = stelliumResult.houseStelliums;
          console.log('🏠 Adding house stelliums:', stelliumResult.houseStelliums);
        }
        
        if (stelliumResult.sunSign) {
          updateData.sunSign = stelliumResult.sunSign;
          console.log('☉ Setting sun sign:', stelliumResult.sunSign);
        }
        
        if (stelliumResult.detailedStelliums && stelliumResult.detailedStelliums.length > 0) {
          updateData.detailedStelliums = stelliumResult.detailedStelliums;
          console.log('✨ Adding detailed stelliums:', stelliumResult.detailedStelliums);
        }
        
        console.log('💾 Updating user with data:', updateData);
        
        // Update user profile
        await updateUser(updateData);
        
        console.log('✅ User store updated successfully');
        
        // Update profileUser state to reflect changes immediately
        setProfileUser(prev => prev ? { ...prev, ...updateData } : prev);
        
        console.log('🔄 Profile user state updated');
      } else {
        console.warn('⚠️ Failed to generate chart data or missing planets');
      }
    } catch (error) {
      console.error('❌ Error detecting stelliums:', error);
    }
  }, [isOwnProfile, updateUser]);

  // Fetch user by username
  const fetchUserByUsername = useCallback(async (targetUsername: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/users/by-username/${encodeURIComponent(targetUsername)}`);
      const data = await response.json();
      
      if (data.success && data.user) {
        setProfileUser(data.user);
        setUsernameInput(data.user.username);
      } else {
        setError('User not found');
        setProfileUser(null);
      }
    } catch (err) {
      setError('Failed to load user profile');
      setProfileUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load user profile
  useEffect(() => {
    if (username) {
      fetchUserByUsername(username);
    }
  }, [username, fetchUserByUsername]);

  // Load user charts count
  const loadChartCount = useCallback(async () => {
    if (profileUser) {
      try {
        // Fetch charts count directly via API using the profile user's ID
        // This works for both own profile and other users' profiles
        const response = await fetch(`/api/charts/user/${profileUser.id}`);
        const data = await response.json();

        if (data.success && data.charts) {
          setChartCount(data.charts.length);
        } else {
          setChartCount(0);
        }
      } catch (error) {
        console.error('Error loading chart count:', error);
        setChartCount(0);
      }
    }
  }, [profileUser]);

  useEffect(() => {
    loadChartCount();
  }, [loadChartCount]);

  // Detect stelliums when profile user is loaded
  useEffect(() => {
    console.log('👤 Profile user changed:', { 
      hasProfileUser: !!profileUser, 
      isOwnProfile, 
      username: profileUser?.username 
    });
    
    if (profileUser && isOwnProfile) {
      console.log('🚀 Triggering stellium detection for profile user');
      detectAndSyncStelliums(profileUser);
    }
  }, [profileUser, isOwnProfile, detectAndSyncStelliums]);

  // Force recalculate stelliums (for debugging)
  const forceRecalculateStelliums = useCallback(async () => {
    if (profileUser && isOwnProfile) {
      console.log('🔄 Force recalculating stelliums for user:', profileUser.username);
      console.log('📝 Current profile user data before force update:', {
        sunSign: profileUser.sunSign,
        stelliumSigns: profileUser.stelliumSigns,
        stelliumHouses: profileUser.stelliumHouses,
        detailedStelliums: profileUser.detailedStelliums
      });
      await detectAndSyncStelliums(profileUser, true);
    }
  }, [profileUser, isOwnProfile, detectAndSyncStelliums]);

  // Handle birth data submission (only for own profile)
  const handleBirthDataSubmit = async (formData: NatalChartFormData) => {
    if (!isOwnProfile) return;
    
    const { name, ...birthData } = formData;
    await updateBirthData(birthData);
    setEditingBirthData(false);
  };

  // Handle username update (only for own profile)
  const handleUsernameUpdate = async () => {
    if (!isOwnProfile) return;
    
    if (usernameInput.trim() && usernameInput !== currentUser?.username) {
      try {
        // Update user store first
        await updateUser({ username: usernameInput.trim() });
        
        // Update profileUser state to reflect the change immediately
        setProfileUser(prev => prev ? { ...prev, username: usernameInput.trim() } : prev);
        
        // Force refresh the profile data from the API to ensure consistency
        await fetchUserByUsername(usernameInput.trim());
        
        console.log('✅ Username updated successfully');
      } catch (error) {
        console.error('❌ Failed to update username:', error);
        // Revert username input on error
        setUsernameInput(currentUser?.username || '');
      }
    }
    setEditingUsername(false);
  };

  // Handle avatar selection (only for own profile)
  const handleAvatarSelect = (avatarPath: string) => {
    setSelectedAvatar(avatarPath);
  };

  const handleAvatarSave = async () => {
    if (!isOwnProfile || !selectedAvatar) return;
    
    await updateUser({ preferredAvatar: selectedAvatar });
    // Update profileUser state to reflect the change immediately
    setProfileUser(prev => prev ? { ...prev, preferredAvatar: selectedAvatar } : prev);
    setShowAvatarModal(false);
    setSelectedAvatar(null);
  };

  const handleAvatarCancel = () => {
    setShowAvatarModal(false);
    setSelectedAvatar(null);
  };

  const toggleSection = (section: keyof typeof collapsedSections) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Get current avatar (preferred or deterministic)
  const getCurrentAvatar = () => {
    if (profileUser?.preferredAvatar) {
      return profileUser.preferredAvatar;
    }
    return profileUser?.profilePictureUrl || getAvatarByIdentifier(profileUser?.username || '');
  };

  // Loading state
  if (isLoading) {
    return (
      <LoadingSpinner
        title="Loading Profile..."
        subtitle="Fetching user information."
        size="lg"
        screenCentered={true}
      />
    );
  }

  // Error state
  if (error || !profileUser) {
    return (
      <div className="bg-background-primary-default">
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="mb-4 text-title-1-semibold text-text-primary">
              {error === 'User not found' ? 'User Not Found' : 'Profile Error'}
            </h1>
            <p className="mb-8 text-body-regular text-text-secondary">
              {error === 'User not found' 
                ? `No user found with username "${username}"`
                : 'Unable to load this profile. Please try again.'}
            </p>
            <ButtonLink href="/" variant="primary">
              Go Home
            </ButtonLink>
          </div>
        </section>
      </div>
    );
  }

  return (
    <DirectionProvider locale="en-US">
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Compact Hero Section */}
      <section>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Profile Info Section */}
            <div className="rounded-3xl border border-border-button-default bg-background-secondary-default p-6 sm:p-8 lg:col-span-3">
              <div className="mb-6 flex items-center gap-4">
                <div className="relative">
                  <div className="size-20 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default p-1">
                    <Image
                      src={getCurrentAvatar()}
                      alt={profileUser.username}
                      width={64}
                      height={64}
                      className="size-full rounded-xl object-cover"
                    />
                  </div>
                  {isOwnProfile && (
                    <Button
                      variant="primary"
                      size="small"
                      iconOnly
                      leadingIcon={RiEditLine}
                      className="absolute -bottom-2 -end-2"
                      aria-label="Change avatar"
                      onClick={() => setShowAvatarModal(true)}
                      title="Change avatar"
                    />
                  )}
                </div>
                <div>
                  <h1 className="break-words text-title-1-semibold text-text-primary" dir="auto">
                    {profileUser.username}
                  </h1>
                  <p className="text-body-regular text-text-secondary">
                    {profileUser.authProvider === 'google' ? 'Google Account' : 'Anonymous User'}
                    {isOwnProfile && <span className="ms-2">(You)</span>}
                  </p>
                </div>
              </div>
              <ProfileStelliums 
                detailedStelliums={profileUser.detailedStelliums} 
                stelliumSigns={profileUser.stelliumSigns}
                stelliumHouses={profileUser.stelliumHouses}
                sunSign={profileUser.sunSign} 
              />
            </div>
            
            {/* Quick Stats Section */}
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 lg:col-span-2">
              <h3 className="mb-4 text-headline-medium text-text-primary">
                Quick Stats
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
                  <div className="text-caption-1-medium text-text-secondary">Charts</div>
                  <div className="text-headline-medium text-text-primary">{chartCount}</div>
                </div>
                <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
                  <div className="text-caption-1-medium text-text-secondary">Joined</div>
                  <div className="text-body-medium text-text-primary">
                    {new Date(profileUser.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
                  <div className="text-caption-1-medium text-text-secondary">Status</div>
                  <div className="text-body-medium text-text-primary">
                    {profileUser.birthData ? 'Complete' : 'Incomplete'}
                  </div>
                </div>
              </div>
            </div>
          </div>
      </section>

      {/* Main Content Grid - Sidebar + Activity */}
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar - Profile Elements */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-1">
            
            {/* Account Information */}
            <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
              <div className="border-b border-separator-border bg-background-secondary-default p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-headline-medium text-text-primary">Account</h2>
                    <p className="text-caption-1-regular text-text-secondary">Personal details</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="small"
                    iconOnly
                    leadingIcon={RiArrowDownSLine}
                    onClick={() => toggleSection('account')}
                    aria-label={collapsedSections.account ? 'Expand section' : 'Collapse section'}
                    aria-expanded={!collapsedSections.account}
                  />
                </div>
              </div>
              {!collapsedSections.account && (
              <div className="flex flex-col gap-3 p-4">
                {/* Username Field */}
                <div className="rounded-xl border border-border-button-default p-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-caption-1-medium text-text-secondary">Username</div>
                    {isOwnProfile && !editingUsername && (
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => {
                          setEditingUsername(true);
                          setUsernameInput(profileUser.username);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                  </div>
                  {isOwnProfile && editingUsername ? (
                    <div className="space-y-2">
                      <Input
                        aria-label="Username"
                        value={usernameInput}
                        onChange={setUsernameInput}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUsernameUpdate();
                          if (e.key === 'Escape') setEditingUsername(false);
                        }}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          size="small"
                          onClick={handleUsernameUpdate}
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => setEditingUsername(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="break-words text-body-medium text-text-primary" dir="auto">{profileUser.username}</div>
                  )}
                </div>
                
                {/* Account Type */}
                <div className="rounded-xl border border-border-button-default p-3">
                  <div className="text-caption-1-medium text-text-secondary">Type</div>
                  <div className="text-body-medium text-text-primary capitalize">{profileUser.authProvider}</div>
                </div>

                {/* Email (only show for own profile) */}
                {isOwnProfile && profileUser.email && (
                  <div className="rounded-xl border border-border-button-default p-3">
                    <div className="text-caption-1-medium text-text-secondary">Email</div>
                    <div className="break-all text-body-2-regular text-text-primary" dir="ltr">{profileUser.email}</div>
                  </div>
                )}

                {/* Member Since */}
                <div className="rounded-xl border border-border-button-default p-3">
                  <div className="text-caption-1-medium text-text-secondary">Joined</div>
                  <div className="text-body-2-regular text-text-primary">
                    {new Date(profileUser.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* Birth Data Section */}
            <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
              <div className="border-b border-separator-border bg-background-secondary-default p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-headline-medium text-text-primary">Birth Data</h2>
                    <p className="text-caption-1-regular text-text-secondary">Astrological details</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="small"
                    iconOnly
                    leadingIcon={RiArrowDownSLine}
                    onClick={() => toggleSection('birthData')}
                    aria-label={collapsedSections.birthData ? 'Expand section' : 'Collapse section'}
                    aria-expanded={!collapsedSections.birthData}
                  />
                </div>
              </div>
              {!collapsedSections.birthData && (
                <div className="p-4">
                  <div className="mb-3">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {profileUser.birthData && (
                        <Chip color="lime" variant="caption">Complete</Chip>
                      )}
                      {isOwnProfile && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            size="small"
                            onClick={() => setEditingBirthData(!editingBirthData)}
                          >
                            {editingBirthData ? 'Cancel' : 'Edit'}
                          </Button>
                          {profileUser?.birthData && (
                            <Button
                              variant="secondary"
                              size="small"
                              onClick={forceRecalculateStelliums}
                              title="Force recalculate sun sign and stelliums"
                            >
                              Recalc
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {isOwnProfile && editingBirthData ? (
                    <NatalChartForm
                      onSubmit={handleBirthDataSubmit}
                      submitText="Save Changes"
                      showSubmitButton={true}
                    />
                  ) : (
                    <div>
                      {profileUser.birthData ? (
                        <div className="space-y-2">
                          {/* Only show birth data if user has made it public or it's own profile */}
                          {(isOwnProfile || profileUser.privacy?.showBirthInfoPublicly) && (
                            <>
                              <div className="rounded-xl border border-border-button-default p-3">
                                <div className="text-caption-1-medium text-text-secondary">Birth date</div>
                                <div className="text-body-2-regular text-text-primary">
                                  {new Date(profileUser.birthData.dateOfBirth).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </div>
                              </div>
                              
                              <div className="rounded-xl border border-border-button-default p-3">
                                <div className="text-caption-1-medium text-text-secondary">Birth time</div>
                                <div className="text-body-2-regular text-text-primary">{profileUser.birthData.timeOfBirth}</div>
                              </div>

                              <div className="rounded-xl border border-border-button-default p-3">
                                <div className="text-caption-1-medium text-text-secondary">Location</div>
                                <div className="break-words text-body-2-regular text-text-primary" dir="auto">{profileUser.birthData.locationOfBirth}</div>
                              </div>
                            </>
                          )}

                          {/* Always show sun sign if public or own profile */}
                          {(isOwnProfile || profileUser.privacy?.showZodiacPublicly) && profileUser.sunSign && (
                            <div className="rounded-xl border border-border-button-default p-3">
                              <div className="text-caption-1-medium text-text-secondary">Sun sign</div>
                              <div className="text-body-2-regular text-text-primary capitalize">{profileUser.sunSign}</div>
                            </div>
                          )}

                          {/* Show privacy message for other users */}
                          {!isOwnProfile && !profileUser.privacy?.showBirthInfoPublicly && (
                            <div className="rounded-xl bg-background-secondary-default p-4 text-center">
                              <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-lg bg-background-primary-default">
                                <RiLockLine aria-hidden="true" className="size-4 text-foreground-icon-primary" />
                              </div>
                              <p className="text-caption-1-regular text-text-secondary">This user has private birth information</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-background-secondary-default p-6 text-center">
                          <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-lg bg-background-primary-default">
                            <RiUserLine aria-hidden="true" className="size-4 text-foreground-icon-primary" />
                          </div>
                          <p className="text-caption-1-regular text-text-secondary">
                            {isOwnProfile ? 'Add your birth information to get started' : 'No birth information available'}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Actions for Own Profile */}
            {isOwnProfile && (
              <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
                <div className="border-b border-separator-border bg-background-secondary-default p-4">
                  <h2 className="text-headline-medium text-text-primary">Quick Actions</h2>
                  <p className="text-caption-1-regular text-text-secondary">Profile shortcuts</p>
                </div>
                <div className="flex flex-col gap-2 p-4">
                  <ButtonLink href="/chart" variant="secondary" className="w-full">
                    Generate Chart
                  </ButtonLink>
                  <ButtonLink href="/settings" variant="secondary" className="w-full">
                    Settings
                  </ButtonLink>
                  <ButtonLink href="/discussions" variant="secondary" className="w-full">
                    Join Discussions
                  </ButtonLink>
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area - Activity */}
          <div className="min-w-0 lg:col-span-3">
            <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
              <div className="border-b border-separator-border bg-background-secondary-default p-6">
                <h2 className="text-headline-medium text-text-primary">Activity</h2>
                <p className="text-body-2-regular text-text-secondary">Community engagement</p>
              </div>
              <Tabs defaultSelectedKey="forum" className="gap-0">
                <TabList aria-label="Profile activity" className="px-6">
                  <Tab id="forum">Forum Posts</Tab>
                  <Tab id="recent">Recent Activity</Tab>
                </TabList>
                <TabPanel id="forum">
                  <UserDiscussionsSection 
                    userId={profileUser.id} 
                  />
                </TabPanel>
                <TabPanel id="recent">
                  <UserActivitySection 
                    userId={profileUser.id} 
                  />
                </TabPanel>
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {/* Avatar Selection Modal */}
      {isOwnProfile && showAvatarModal && (
        <Modal
          isOpen
          isDismissable
          size="xl"
          onOpenChange={(open) => {
            if (!open) handleAvatarCancel();
          }}
        >
          <ModalHeader title="Choose Avatar" description="Select an avatar for your profile" />
          <ModalBody>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
              {avatarPaths.map((avatarPath, index) => (
                <button
                  type="button"
                  key={index}
                  aria-label={"Avatar " + (index + 1)}
                  aria-pressed={selectedAvatar === avatarPath}
                  onClick={() => handleAvatarSelect(avatarPath)}
                  className={cx("size-12 rounded-xl border p-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring", selectedAvatar === avatarPath ? "border-accent-600 bg-background-secondary-default" : "border-border-button-default hover:border-border-button-hover")}
                >
                  <Image src={avatarPath} alt={"Avatar " + (index + 1)} width={48} height={48} className="size-full rounded-lg object-cover" />
                </button>
              ))}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={handleAvatarCancel}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!selectedAvatar} onClick={handleAvatarSave}>
              Save Avatar
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
    </DirectionProvider>
  );
}
