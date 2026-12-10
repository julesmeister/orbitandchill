/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckLine, RiLoader4Line } from "@remixicon/react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useState, useEffect } from 'react';
import { validateVideoUrl, generateThumbnailUrl, getPlatformIcon } from '../../utils/videoSharing';

interface VideoSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVideoSelect: (url: string) => Promise<void>;
  isLoading: boolean;
}

export default function VideoSelectionModal({ 
  isOpen, 
  onClose, 
  onVideoSelect, 
  isLoading 
}: VideoSelectionModalProps) {
  const [videoUrl, setVideoUrl] = useState('');
  const [validation, setValidation] = useState<{ isValid: boolean; error?: string; platform?: string; videoId?: string }>({ isValid: false });
  const [previewThumbnail, setPreviewThumbnail] = useState<string>('');

  // Validate URL as user types
  useEffect(() => {
    if (!videoUrl.trim()) {
      setValidation({ isValid: false });
      setPreviewThumbnail('');
      return;
    }

    const result = validateVideoUrl(videoUrl);
    setValidation(result);

    // Generate preview thumbnail if valid
    if (result.isValid && result.platform && result.videoId) {
      const thumbnail = generateThumbnailUrl(result.platform, result.videoId);
      setPreviewThumbnail(thumbnail);
    } else {
      setPreviewThumbnail('');
    }
  }, [videoUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validation.isValid || !videoUrl.trim()) {
      return;
    }

    try {
      await onVideoSelect(videoUrl.trim());
      // Reset form on success
      setVideoUrl('');
      setValidation({ isValid: false });
      setPreviewThumbnail('');
    } catch (error) {
      // Error handling will be done in parent component
      console.error('Error attaching video:', error);
    }
  };

  const handleClose = () => {
    setVideoUrl('');
    setValidation({ isValid: false });
    setPreviewThumbnail('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen
      isDismissable={!isLoading}
      size="md"
      onOpenChange={(open) => {
        if (!open && !isLoading) handleClose();
      }}
    >
      <ModalHeader title="Add Video" description="Add a YouTube or Vimeo video to your discussion" />
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-2">
        <ModalBody>
          <Input
            label="Video URL"
            type="url"
            isRequired
            placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
            isDisabled={isLoading}
            value={videoUrl}
            onChange={(v: string) => setVideoUrl(v)}
          />
          {videoUrl && !validation.isValid && validation.error && (
            <p className="mt-2 text-body-2-regular text-text-error-primary">{validation.error}</p>
          )}
          {validation.isValid && (
            <div className="mt-2 flex items-center gap-1 text-body-2-regular text-state-success-text">
              <RiCheckLine aria-hidden="true" className="size-4" />
              Valid {validation.platform} video detected
            </div>
          )}
          {validation.isValid && previewThumbnail && validation.platform && (
            <div className="mt-4 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
              <div className="flex items-start gap-4">
                <img
                  src={previewThumbnail}
                  alt="Video thumbnail"
                  className="h-24 w-32 shrink-0 rounded-xl border border-border-button-default object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-body-regular">{getPlatformIcon(validation.platform as "youtube" | "vimeo")}</span>
                    <span className="text-body-semibold capitalize text-text-primary">{validation.platform} Video</span>
                  </div>
                  <p className="text-body-2-regular text-text-secondary">Ready to attach to your discussion</p>
                </div>
              </div>
            </div>
          )}
          <div className="mt-6">
            <h3 className="mb-3 text-body-medium text-text-primary">Supported Platforms</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-border-button-default p-3">
                <span className="text-body-regular">{"\u{1F4FA}"}</span>
                <div>
                  <div className="text-body-medium text-text-primary">YouTube</div>
                  <div className="text-caption-1-regular text-text-tertiary">youtube.com, youtu.be</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-border-button-default p-3">
                <span className="text-body-regular">{"\u{1F3AC}"}</span>
                <div>
                  <div className="text-body-medium text-text-primary">Vimeo</div>
                  <div className="text-caption-1-regular text-text-tertiary">vimeo.com</div>
                </div>
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button type="button" variant="secondary" disabled={isLoading} onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={!validation.isValid || isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <RiLoader4Line aria-hidden="true" className="size-4 animate-spin" />
                Attaching...
              </span>
            ) : (
              "Attach Video"
            )}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}