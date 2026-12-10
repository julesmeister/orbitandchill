"use client";

import React, { useEffect, useCallback, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { RiFileList3Line } from '@remixicon/react';
import { Skeleton, SkeletonText } from '@/components/base/skeleton/skeleton';
import { useSeedingPersistence } from '@/hooks/useSeedingPersistence';
import { useSeedingOperations } from '@/hooks/useSeedingOperations';
import { usePersonaManagement } from '@/hooks/usePersonaManagement';
import { useSeedingContent } from '@/hooks/useSeedingContent';
import { useReplyManagement } from '@/hooks/useReplyManagement';
import { useToastNotifications } from '@/hooks/useToastNotifications';
import { useAvatarPathsStatus } from '@/hooks/useAvatarPathsStatus';
import { useSeedingTab } from '@/hooks/useSeedingTab';

import SeedingTabHeader from '@/components/admin/seeding/SeedingTabHeader';
import SeedingTabNavigation from '@/components/admin/seeding/SeedingTabNavigation';
import SeedingStatusSection from '@/components/admin/seeding/SeedingStatusSection';
import SeedingControlPanel from '@/components/admin/seeding/SeedingControlPanel';
import SeedingContentSection from '@/components/admin/seeding/SeedingContentSection';
import SeedingToastsContainer from '@/components/admin/seeding/SeedingToastsContainer';

import PreviewContentDisplay from '@/components/admin/seeding/PreviewContentDisplay';
import ProcessSteps from '@/components/admin/seeding/ProcessSteps';
import PersonaSelector from '@/components/admin/seeding/PersonaSelector';
import StickyScrollButtons from '@/components/reusable/StickyScrollButtons';

import { useCommentProcessing } from '@/hooks/useCommentProcessing';
import { useAvatarPathsHandler } from '@/hooks/useAvatarPathsHandler';
import { useReplyHandlers } from '@/hooks/useReplyHandlers';
import { useThreadGenerator } from '@/hooks/useThreadGenerator';
import type { PreviewReply } from '@/lib/seeding/harness/adapters';

import { SeedingTabProps } from '@/types/seeding';

function ManagementSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading discussion management">
      <div className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <Skeleton className="h-9 w-full" />
        <Skeleton shape="text" className="h-3.5 w-32" />
      </div>
      <div className="flex flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        {Array.from({ length: 3 }, (_, i) => (
          <SkeletonText key={i} lines={3} />
        ))}
      </div>
    </div>
  );
}

// The discussion browser is only shown after switching sub-tabs, so its code
// (list, filters, actions, reply hooks) loads on demand.
const ManagementTabContent = dynamic(() => import('@/components/admin/seeding/ManagementTabContent'), {
  ssr: false,
  loading: () => <ManagementSkeleton />,
});

const PROCESS_STEPS = [
  {
    number: 1,
    title: "Paste Content",
    description: "Copy and paste Reddit discussions or any content",
  },
  {
    number: 2,
    title: "AI Transform",
    description: "AI rephrases, reformats, and makes content unique",
  },
  {
    number: 3,
    title: "Generate Forum",
    description: "Create discussions with replies and voting patterns",
  }
];

function SeedingTabSkeleton() {
  return (
    <div className="flex flex-col gap-6 px-6 py-8" aria-busy="true" aria-label="Loading Discussion Seeding Tools">
      <div className="flex flex-col gap-2">
        <Skeleton shape="text" className="h-7 w-80" />
        <Skeleton shape="text" className="h-4 w-full max-w-xl" />
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PROCESS_STEPS.map((step) => (
          <Skeleton key={step.number} className="h-28 rounded-3xl" />
        ))}
      </div>
      <Skeleton className="h-24 rounded-3xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}

const SeedingTab: React.FC<SeedingTabProps> = ({ isLoading = false }) => {
  const {
    pastedContent,
    scrapedContent,
    previewContent,
    seedingResults,
    aiProvider,
    aiModel,
    aiApiKey,
    temperature,
    activePersonas,
    setPastedContent,
    setScrapedContent,
    setPreviewContent,
    setSeedingResults,
    setAiModel,
    setActivePersonas,
    handleApiKeyChange,
    handleProviderChange,
    handleModelChange,
    handleTemperatureChange,
    togglePersonaActive,
    setAllPersonasActive,
    clearAllContent,
    clearAIConfiguration,
  } = useSeedingPersistence();

  const {
    seedingInProgress,
    seedingProgress,
    seedUsersInitialized,
    seedUsersStatus,
    generatingReplyForIndex,
    selectedMoodForIndex,
    expandedReplies,
    setSelectedMoodForIndex,
    setExpandedReplies,
  } = useSeedingOperations();

  const { allPersonasComplete, createAllPersonas } = usePersonaManagement(seedUsersInitialized);
  
  const {
    processContentWrapper,
    processWithAIWrapper,
    executeSeedingWrapper,
    initializeSeedUsersWrapper,
    checkSeedUsersStatus,
    
    // Main seeding operation toast properties
    toastVisible: seedingToastVisible,
    toastTitle: seedingToastTitle,
    toastMessage: seedingToastMessage,
    toastStatus: seedingToastStatus,
    hideToast: hideSeedingToast,
  } = useSeedingContent();

  const {
    addReplyWithToast,
    deleteReplyWithToast,
    toastVisible: replyToastVisible,
    toastTitle: replyToastTitle,
    toastMessage: replyToastMessage,
    toastStatus: replyToastStatus,
    hideToast: hideReplyToast,
  } = useReplyManagement();

  // Additional toast notifications for main seeding operations
  const {
    showLoadingToast,
    showSuccessToast,
    showErrorToast,
    ...mainToastProps
  } = useToastNotifications();

  // The toast hook returns fresh functions each render. Stable wrappers let the
  // lazily loaded management view and its memoized hooks skip needless work.
  const toastFnsRef = useRef({ showLoadingToast, showSuccessToast, showErrorToast });
  useEffect(() => {
    toastFnsRef.current = { showLoadingToast, showSuccessToast, showErrorToast };
  });
  const stableShowLoadingToast = useCallback(
    (title: string, message: string) => toastFnsRef.current.showLoadingToast(title, message),
    [],
  );
  const stableShowSuccessToast = useCallback(
    (title: string, message: string) => toastFnsRef.current.showSuccessToast(title, message),
    [],
  );
  const stableShowErrorToast = useCallback(
    (title: string, message: string) => toastFnsRef.current.showErrorToast(title, message),
    [],
  );

  // Avatar paths status
  const { 
    totalUsers, 
    usersNeedingFix, 
    isLoading: avatarStatusLoading, 
    refetch: refetchAvatarStatus 
  } = useAvatarPathsStatus();

  // Use the custom tab hook
  const {
    activeTab,
    setActiveTab,
    isControlPanelCollapsed,
    setIsControlPanelCollapsed,
    areConfigSectionsHidden,
    setAreConfigSectionsHidden,
    generationSettings,
    selectedUsers,
    setSelectedUsers,
    editingUser,
    setEditingUser,
    personasExpanded,
    setPersonasExpanded,
    showPersonasCompleteMessage,
    setShowPersonasCompleteMessage,
    toggleUserSelection,
    updateGenerationSetting
  } = useSeedingTab();

  // Destructure generation settings for easier access
  const { discussionsToGenerate, repliesPerDiscussion, maxNestingDepth, contentVariation } = generationSettings;

  // Show message when personas are first completed
  useEffect(() => {
    if (seedUsersInitialized && allPersonasComplete) {
      setShowPersonasCompleteMessage(true);
    }
  }, [seedUsersInitialized, allPersonasComplete]);

  // Auto-hide personas complete message after 5 seconds
  useEffect(() => {
    if (seedUsersInitialized && allPersonasComplete && showPersonasCompleteMessage) {
      const timer = setTimeout(() => {
        setShowPersonasCompleteMessage(false);
      }, 5000); // Hide after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [seedUsersInitialized, allPersonasComplete, showPersonasCompleteMessage]);

  // Wrapper functions for hook operations
  const handleProcessContentWrapper = async () => {
    const result = await processContentWrapper(pastedContent, discussionsToGenerate, setSeedingResults);
    if (result.success) {
      setScrapedContent(result.data);
    }
  };

  const handleProcessWithAIWrapper = async () => {
    // Show loading toast
    showLoadingToast('Transforming Content', 'AI is processing and rephrasing your content...');
    
    const result = await processWithAIWrapper(
      scrapedContent,
      aiProvider,
      aiModel,
      aiApiKey,
      temperature,
      generationSettings,
      setSeedingResults,
      setPreviewContent,
      setExpandedReplies
    );
    
    // Show error toast if AI transformation failed
    if (result && !result.success && result.error) {
      console.error('🔄 AI transformation failed, showing error toast:', result.error);
      
      // Extract clean error message for user display
      let userFriendlyError = result.error;
      if (result.error.includes('Developer instruction is not enabled')) {
        userFriendlyError = 'The selected AI model does not support system prompts. Please try a different model like Claude or GPT.';
      } else if (result.error.includes('OpenRouter API error')) {
        // Extract the actual API error message
        const match = result.error.match(/OpenRouter API error: \d+ .+ - (.+)/);
        if (match) {
          userFriendlyError = match[1];
        }
      }
      
      // Show error toast using the toast notification system
      showErrorToast('AI Transformation Failed', userFriendlyError);
    } else if (result && result.success) {
      // Show success toast when AI transformation succeeds
      showSuccessToast('AI Transformation Complete', 'Content has been successfully transformed and is ready for preview!');
    }
  };

  const handleExecuteSeedingWrapper = async () => {
    await executeSeedingWrapper(
      previewContent,
      seedingResults?.batchId,
      generationSettings,
      selectedUsers,
      setSeedingResults
    );
  };

  // Note: toggleUserSelection is now provided by useSeedingTab hook

  const handleInitializeSeedUsers = async () => {
    await initializeSeedUsersWrapper(setSeedingResults);
  };

  const handleCompleteAllPersonas = async () => {
    const result = await createAllPersonas();
    setSeedingResults(result);
    
    if (result.success) {
      await checkSeedUsersStatus();
    }
  };

  // Use avatar paths handler hook
  const { handleFixAvatarPaths } = useAvatarPathsHandler({
    setSeedingResults,
    refetchAvatarStatus,
    showLoadingToast,
    showSuccessToast,
    showErrorToast
  });

  // Use comment processing hook
  const { handleProcessComments } = useCommentProcessing({
    aiProvider,
    aiModel,
    aiApiKey,
    temperature,
    previewContent,
    setPreviewContent,
    setSeedingResults,
    showLoadingToast,
    showSuccessToast,
    showErrorToast
  });

  // Use reply handlers hook
  const {
    handleAddReplyWrapper,
    handleDeleteReply,
    handleClearReplies,
    handleUpdateReply,
    handleUpdateDiscussion
  } = useReplyHandlers({
    previewContent,
    selectedMoodForIndex,
    aiProvider,
    aiModel,
    aiApiKey,
    temperature,
    activePersonas,
    setPreviewContent,
    setSeedingResults,
    addReplyWithToast,
    deleteReplyWithToast
  });

  // Harness thread generator: replies stream into previewContent (persisted by useSeedingPersistence).
  const threadAiConfig = useMemo(
    () => ({ provider: aiProvider, model: aiModel, apiKey: aiApiKey, temperature }),
    [aiProvider, aiModel, aiApiKey, temperature],
  );

  const handlePreviewReply = useCallback((discussionIndex: number, reply: PreviewReply) => {
    setPreviewContent(prev => prev.map((item, index) => {
      if (index !== discussionIndex) return item;
      const replies = [...(item.replies || []), reply];
      return { ...item, replies, actualReplyCount: replies.length };
    }));
  }, [setPreviewContent]);

  const threadGenerator = useThreadGenerator({
    aiConfig: threadAiConfig,
    activePersonas,
    maxDepth: maxNestingDepth,
    repliesPerDiscussion,
    onPreviewReply: handlePreviewReply,
  });
  const { runs: threadRuns, cancelAll: cancelAllThreads, clearRun: clearThreadRun } = threadGenerator;

  // Runs are keyed by preview index, so clearing the preview stops and forgets them.
  const handleClearAll = useCallback(() => {
    cancelAllThreads();
    Object.keys(threadRuns).forEach(clearThreadRun);
    clearAllContent();
  }, [cancelAllThreads, threadRuns, clearThreadRun, clearAllContent]);
  const handleMoodSelect = useCallback((index: number, mood: string) => {
    setSelectedMoodForIndex(prev => ({ ...prev, [index]: mood }));
  }, [setSelectedMoodForIndex]);

  const handleToggleExpandReplies = useCallback((index: number) => {
    setExpandedReplies(prev => ({ ...prev, [index]: !prev[index] }));
  }, [setExpandedReplies]);

  if (isLoading) {
    return <SeedingTabSkeleton />;
  }

  return (
    <div>
      <div>
        <SeedingTabHeader activeTab={activeTab} />

        <SeedingTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === 'generation' && (
          <React.Fragment>
            {!areConfigSectionsHidden && (
              <ProcessSteps steps={PROCESS_STEPS} className="mb-6" />
            )}

            <SeedingStatusSection
              seedUsersInitialized={seedUsersInitialized}
              allPersonasComplete={allPersonasComplete}
              showPersonasCompleteMessage={showPersonasCompleteMessage}
              usersNeedingFix={usersNeedingFix}
              totalUsers={totalUsers}
              avatarStatusLoading={avatarStatusLoading}
              seedingInProgress={seedingInProgress}
              onInitializeSeedUsers={handleInitializeSeedUsers}
              onCompleteAllPersonas={handleCompleteAllPersonas}
              onFixAvatarPaths={handleFixAvatarPaths}
            />

            <SeedingControlPanel
              isControlPanelCollapsed={isControlPanelCollapsed}
              onToggleCollapsed={() => setIsControlPanelCollapsed(!isControlPanelCollapsed)}
              seedingInProgress={seedingInProgress}
              seedingProgress={seedingProgress}
              seedingResults={seedingResults}
              pastedContent={pastedContent}
              scrapedContent={scrapedContent}
              previewContent={previewContent}
              aiApiKey={aiApiKey}
              seedUsersInitialized={seedUsersInitialized}
              areConfigSectionsHidden={areConfigSectionsHidden}
              onProcessContent={handleProcessContentWrapper}
              onProcessWithAI={handleProcessWithAIWrapper}
              onExecuteSeeding={handleExecuteSeedingWrapper}
              onClearAll={handleClearAll}
              onToggleConfigSections={() => setAreConfigSectionsHidden(!areConfigSectionsHidden)}
            />

            <SeedingContentSection
              pastedContent={pastedContent}
              onContentChange={setPastedContent}
              onProcessComments={handleProcessComments}
              aiProvider={aiProvider}
              aiModel={aiModel}
              aiApiKey={aiApiKey}
              temperature={temperature}
              onProviderChange={handleProviderChange}
              onModelChange={handleModelChange}
              onApiKeyChange={handleApiKeyChange}
              onTemperatureChange={handleTemperatureChange}
              generationSettings={generationSettings}
              onUpdateGenerationSetting={updateGenerationSetting}
              selectedUsers={selectedUsers}
              personasExpanded={personasExpanded}
              editingUser={editingUser}
              onToggleUserSelection={toggleUserSelection}
              onTogglePersonasExpanded={() => setPersonasExpanded(!personasExpanded)}
              onEditUser={setEditingUser}
              areConfigSectionsHidden={areConfigSectionsHidden}
            />

            <PreviewContentDisplay
              previewContent={previewContent}
              selectedMoodForIndex={selectedMoodForIndex}
              generatingReplyForIndex={generatingReplyForIndex}
              expandedReplies={expandedReplies}
              aiApiKey={aiApiKey}
              onAddReply={handleAddReplyWrapper}
              onDeleteReply={handleDeleteReply}
              onClearReplies={handleClearReplies}
              onUpdateReply={handleUpdateReply}
              onUpdateDiscussion={handleUpdateDiscussion}
              onMoodSelect={handleMoodSelect}
              onToggleExpandReplies={handleToggleExpandReplies}
              threadGenerator={threadGenerator}
              repliesRange={repliesPerDiscussion}
            />

            {/* Placed after the content preview so personas are picked with the replies in view */}
            {!areConfigSectionsHidden && (
              <PersonaSelector
                activePersonas={activePersonas}
                onTogglePersona={togglePersonaActive}
                onSetAllActive={setAllPersonasActive}
                className="mb-6"
              />
            )}

            {!areConfigSectionsHidden && (
              <div className="mt-6 flex items-center gap-2 rounded-xl bg-background-secondary-default p-4 text-body-2-regular text-text-secondary">
                <RiFileList3Line className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                <span>
                  For detailed technical specifications, see{' '}
                  <code dir="ltr" className="rounded-md bg-background-tertiary-default px-1.5 py-0.5 text-caption-1-medium text-text-primary">
                    DISCUSSIONS_SEEDING_PLAN.md
                  </code>
                </span>
              </div>
            )}
          </React.Fragment>
        )}

        {activeTab === 'management' && (
          <ManagementTabContent
            showLoadingToast={stableShowLoadingToast}
            showSuccessToast={stableShowSuccessToast}
            showErrorToast={stableShowErrorToast}
            aiProvider={aiProvider}
            aiModel={aiModel}
            aiApiKey={aiApiKey}
            temperature={temperature}
            activePersonas={activePersonas}
            repliesPerDiscussion={repliesPerDiscussion}
            maxNestingDepth={maxNestingDepth}
          />
        )}

        <SeedingToastsContainer
          replyToastTitle={replyToastTitle}
          replyToastMessage={replyToastMessage}
          replyToastStatus={replyToastStatus}
          replyToastVisible={replyToastVisible}
          onHideReplyToast={hideReplyToast}
          seedingToastTitle={seedingToastTitle}
          seedingToastMessage={seedingToastMessage}
          seedingToastStatus={seedingToastStatus}
          seedingToastVisible={seedingToastVisible}
          onHideSeedingToast={hideSeedingToast}
          mainToastTitle={mainToastProps.toastTitle}
          mainToastMessage={mainToastProps.toastMessage}
          mainToastStatus={mainToastProps.toastStatus}
          mainToastVisible={mainToastProps.toastVisible}
          onHideMainToast={mainToastProps.hideToast}
        />

        <StickyScrollButtons />
      </div>
    </div>
  );
};

export default SeedingTab;
