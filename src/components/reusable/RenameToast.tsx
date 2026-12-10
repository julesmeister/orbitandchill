"use client";

import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import React, { useState, useEffect } from 'react';

interface RenameToastProps {
  isVisible: boolean;
  currentTitle: string;
  eventId: string;
  onRename: (eventId: string, newTitle: string) => void;
  onCancel: () => void;
}

export default function RenameToast({
  isVisible,
  currentTitle,
  eventId,
  onRename,
  onCancel
}: RenameToastProps) {
  const [newTitle, setNewTitle] = useState(currentTitle);

  useEffect(() => {
    if (isVisible) {
      setNewTitle(currentTitle);
    }
  }, [isVisible, currentTitle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim() && newTitle.trim() !== currentTitle) {
      onRename(eventId, newTitle.trim());
    } else {
      onCancel();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 end-6 z-[9999]">
      <div className="w-80 max-w-[calc(100vw-3rem)] rounded-3xl border border-border-button-default bg-background-primary-default shadow-dropdown">
        <div className="border-b border-separator-border px-4 py-3">
          <h3 className="text-headline-semibold text-text-primary">
            Rename Event
          </h3>
        </div>
        
        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="p-4">
          <div className="mb-4">
            <Input
              label="Event title"
              value={newTitle}
              onChange={setNewTitle}
              placeholder="Enter new event title"
              autoFocus
              maxLength={100}
            />
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="small"
              className="flex-1"
              type="submit"
              disabled={!newTitle.trim() || newTitle.trim() === currentTitle}
            >
              Rename
            </Button>
            <Button
              variant="secondary"
              size="small"
              className="flex-1"
              type="button"
              onClick={onCancel}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}