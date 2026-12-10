/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  RiCheckboxCircleFill,
  RiClipboardLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiEyeLine,
  RiEyeOffLine,
  RiRefreshLine,
  RiSaveLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Input } from "@/components/base/input/input";
import { Spinner } from "@/components/base/spinner/spinner";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { usePasswordToggle } from '@/hooks/usePasswordToggle';

interface ApiKeyInputProps {
  apiKey: string;
  onApiKeyChange: (apiKey: string) => void;
  onSaveToDatabase: () => void;
}

export default function ApiKeyInput({
  apiKey,
  onApiKeyChange,
  onSaveToDatabase
}: ApiKeyInputProps) {
  const { isVisible, toggleVisibility, inputType } = usePasswordToggle();
  const [showPasteNotification, setShowPasteNotification] = useState(false);
  const [savedApiKey, setSavedApiKey] = useState<string | null>(null);
  const [isCheckingDatabase, setIsCheckingDatabase] = useState(false);

  const checkDatabaseApiKey = useCallback(async () => {
    setIsCheckingDatabase(true);
    try {
      const response = await fetch('/api/admin/ai-config?type=public');
      const result = await response.json();
      
      if (result.success && result.config && result.config.apiKey) {
        setSavedApiKey(result.config.apiKey);
      } else {
        setSavedApiKey(null);
      }
    } catch (error) {
      console.error('Failed to check database API key:', error);
      setSavedApiKey(null);
    } finally {
      setIsCheckingDatabase(false);
    }
  }, []);

  useEffect(() => {
    checkDatabaseApiKey();
  }, [checkDatabaseApiKey]);

  // Debounced re-check while the key changes; the mount check above already
  // covers the initial value, so the first run is skipped.
  const skipInitialRecheck = useRef(true);
  useEffect(() => {
    if (skipInitialRecheck.current) {
      skipInitialRecheck.current = false;
      return;
    }
    if (apiKey) {
      const timer = setTimeout(() => {
        checkDatabaseApiKey();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [apiKey, checkDatabaseApiKey]);

  const handleSaveToDatabase = async () => {
    try {
      await fetch('/api/admin/create-ai-config-table', {
        method: 'POST',
      });
    } catch (error) {
      // Table might already exist - continue anyway
    }

    await onSaveToDatabase();
    
    // Recheck after the save has had time to land
    setTimeout(() => {
      checkDatabaseApiKey();
    }, 2000);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onApiKeyChange(text);
        setShowPasteNotification(true);
        setTimeout(() => setShowPasteNotification(false), 2000);
      }
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  const handleClear = () => {
    onApiKeyChange('');
  };

  const handleRestore = () => {
    if (savedApiKey) {
      onApiKeyChange(savedApiKey);
    }
  };

  const trailingActions = (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        leadingIcon={RiClipboardLine}
        onClick={handlePaste}
        aria-label="Paste from clipboard"
        title="Paste from clipboard"
      />
      {savedApiKey && savedApiKey !== apiKey && (
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={RiRefreshLine}
          onClick={handleRestore}
          aria-label="Restore saved API key"
          title="Restore saved API key from database"
        />
      )}
      {apiKey && (
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={RiCloseLine}
          onClick={handleClear}
          aria-label="Clear API key"
          title="Clear API key"
        />
      )}
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        leadingIcon={isVisible ? RiEyeOffLine : RiEyeLine}
        onClick={toggleVisibility}
        aria-label={isVisible ? "Hide API key" : "Show API key"}
        title={isVisible ? "Hide API key" : "Show API key"}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative">
        <Input
          label="API Key"
          type={inputType}
          value={apiKey}
          onChange={onApiKeyChange}
          placeholder="Enter your AI API key..."
          inputDir="ltr"
          autoComplete="off"
          trailingAddon={trailingActions}
        />
        {showPasteNotification && (
          <Chip variant="caption" color="lime" className="absolute end-0 top-0" role="status">
            API key pasted!
          </Chip>
        )}
      </div>
      {!apiKey ? (
        <p className="flex items-center gap-1 text-caption-1-medium text-text-error-primary">
          <RiErrorWarningLine className="size-3.5 shrink-0" aria-hidden />
          API key required for AI transformation
        </p>
      ) : isCheckingDatabase ? (
        <p className="flex items-center gap-1.5 text-caption-1-medium text-text-tertiary">
          <Spinner size="xs" aria-hidden />
          Checking database status...
        </p>
      ) : apiKey === savedApiKey ? (
        <p className="flex items-center gap-1 text-caption-1-medium text-status-lime-text">
          <RiCheckboxCircleFill className="size-3.5 shrink-0" aria-hidden />
          API key saved to database and ready to use
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1 text-caption-1-medium text-status-yellow-text">
            <RiErrorWarningLine className="size-3.5 shrink-0" aria-hidden />
            API key entered but not saved to database
          </p>
          <Button variant="primary" size="small" leadingIcon={RiSaveLine} onClick={handleSaveToDatabase}>
            Save to Database
          </Button>
        </div>
      )}
    </div>
  );
}
