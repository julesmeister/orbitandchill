/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect } from 'react';
import { RiDeleteBinLine, RiRobot2Line } from '@remixicon/react';
import { useAIConfiguration, AI_PROVIDERS } from '@/hooks/useAIConfiguration';
import { useAIFormState } from '@/hooks/useAIFormState';
import { AlertDialog } from '@/components/base/modal/modal';
import ModelSelector from './ModelSelector';
import CustomModelInput from './CustomModelInput';
import ApiKeyInput from './ApiKeyInput';
import ProviderSelector from './ProviderSelector';
import TemperatureControl from './TemperatureControl';
import AICapabilitiesInfo from './AICapabilitiesInfo';
import { SeedingCard, useStatusToastBridge } from './seedingUi';
import { useUserStore } from '@/store/userStore';

interface AIConfigurationFormProps {
  aiProvider: string;
  aiModel: string;
  aiApiKey: string;
  temperature: number;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  onApiKeyChange: (apiKey: string) => void;
  onTemperatureChange: (temperature: number) => void;
}

const AIConfigurationForm: React.FC<AIConfigurationFormProps> = ({
  aiProvider,
  aiModel,
  aiApiKey,
  temperature,
  onProviderChange,
  onModelChange,
  onApiKeyChange,
  onTemperatureChange,
}) => {
  const userId = useUserStore((state) => state.user?.id);
  const { getSelectedAiProvider, customModels, isLoading } = useAIConfiguration(userId);
  const [configurationLoaded, setConfigurationLoaded] = useState(false);

  // Track when configuration has been loaded (after first render with values)
  useEffect(() => {
    if (aiProvider && aiModel && !configurationLoaded) {
      setConfigurationLoaded(true);
    }
  }, [aiProvider, aiModel, configurationLoaded]);

  // Only reset the model after the saved configuration has loaded, so the
  // initial load never overwrites a persisted model.
  const handleProviderChange = (newProvider: string) => {
    onProviderChange(newProvider);
    if (configurationLoaded) {
      const provider = AI_PROVIDERS.find(p => p.id === newProvider);
      if (provider) {
        onModelChange(provider.models[0]);
      }
    }
  };
  
  const {
    toast,
    hideToast,
    confirmationState,
    hideConfirmation,
    customModelManager,
    handleSaveToDatabase
  } = useAIFormState({
    userId,
    formState: {
      aiProvider,
      aiModel,
      aiApiKey,
      temperature,
      onProviderChange,
      onModelChange,
      onApiKeyChange,
      onTemperatureChange,
    }
  });

  useStatusToastBridge({
    title: toast.title,
    message: toast.message,
    status: toast.status,
    isVisible: toast.isVisible,
    onHide: hideToast,
    duration: toast.status === 'success' ? 3000 : toast.status === 'error' ? 5000 : 0,
  });

  const {
    showCustomModel,
    setShowCustomModel,
    customModel,
    setCustomModel,
    handleAddCustomModel,
    handleDeleteCustomModel
  } = customModelManager;

  const availableModels = getSelectedAiProvider(aiProvider)?.models || [];

  return (
    <SeedingCard title="AI Configuration" icon={RiRobot2Line} bodyClassName="flex flex-col gap-5">
      <ProviderSelector
        aiProvider={aiProvider}
        onProviderChange={handleProviderChange}
        onModelChange={onModelChange}
      />

      {!showCustomModel ? (
        <ModelSelector
          availableModels={availableModels}
          customModels={customModels}
          aiProvider={aiProvider}
          aiModel={aiModel}
          onModelChange={onModelChange}
          onDeleteCustomModel={handleDeleteCustomModel}
          onShowCustomModel={() => setShowCustomModel(true)}
        />
      ) : (
        <CustomModelInput
          customModel={customModel}
          setCustomModel={setCustomModel}
          onAddModel={handleAddCustomModel}
          onCancel={() => {
            setShowCustomModel(false);
            setCustomModel('');
          }}
        />
      )}

      <ApiKeyInput
        apiKey={aiApiKey}
        onApiKeyChange={onApiKeyChange}
        onSaveToDatabase={handleSaveToDatabase}
      />

      <TemperatureControl
        temperature={temperature}
        onTemperatureChange={onTemperatureChange}
      />

      <AICapabilitiesInfo aiProvider={aiProvider} />

      <AlertDialog
        isOpen={confirmationState.isVisible}
        onOpenChange={(open) => {
          if (!open) hideConfirmation();
        }}
        title={confirmationState.title}
        description={confirmationState.message}
        icon={RiDeleteBinLine}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmationState.onConfirm}
      />
    </SeedingCard>
  );
};

export default AIConfigurationForm;
