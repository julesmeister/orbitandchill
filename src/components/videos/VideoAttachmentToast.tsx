/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import { RiCheckLine, RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { validateVideoUrl, generateThumbnailUrl, getPlatformIcon } from "../../utils/videoSharing";

interface VideoAttachmentToastProps {
  isOpen: boolean;
  onClose: () => void;
  onVideoSelect: (url: string) => Promise<void>;
  isLoading: boolean;
}

export default function VideoAttachmentToast({ isOpen, onClose, onVideoSelect, isLoading }: VideoAttachmentToastProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [validation, setValidation] = useState<{ isValid: boolean; error?: string; platform?: string; videoId?: string }>({ isValid: false });
  const [previewThumbnail, setPreviewThumbnail] = useState<string>("");

  // Validate the URL as the user types
  useEffect(() => {
    if (!videoUrl.trim()) {
      setValidation({ isValid: false });
      setPreviewThumbnail("");
      return;
    }
    const result = validateVideoUrl(videoUrl);
    setValidation(result);
    if (result.isValid && result.platform && result.videoId) {
      setPreviewThumbnail(generateThumbnailUrl(result.platform, result.videoId));
    } else {
      setPreviewThumbnail("");
    }
  }, [videoUrl]);

  const handleSubmit = async () => {
    if (!validation.isValid || !videoUrl.trim()) {
      return;
    }
    try {
      await onVideoSelect(videoUrl.trim());
      setVideoUrl("");
      setValidation({ isValid: false });
      setPreviewThumbnail("");
    } catch (error) {
      // The parent reports the error
      console.error("Error attaching video:", error);
    }
  };

  const handleClose = () => {
    setVideoUrl("");
    setValidation({ isValid: false });
    setPreviewThumbnail("");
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
      <ModalHeader title="Add Video" description="YouTube or Vimeo" />
      <ModalBody>
        <Input
          aria-label="Video URL"
          type="url"
          placeholder="https://youtube.com/watch?v=..."
          isDisabled={isLoading}
          value={videoUrl}
          onChange={(v: string) => setVideoUrl(v)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && validation.isValid && !isLoading) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        {videoUrl && !validation.isValid && validation.error && (
          <p className="mt-2 text-caption-1-regular text-text-error-primary">{validation.error}</p>
        )}
        {validation.isValid && (
          <div className="mt-2 flex items-center gap-1 text-caption-1-regular text-state-success-text">
            <RiCheckLine aria-hidden="true" className="size-3.5" />
            Valid {validation.platform} video
          </div>
        )}

        {validation.isValid && previewThumbnail && validation.platform && (
          <div className="mt-4 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
            <div className="flex items-start gap-3">
              <img
                src={previewThumbnail}
                alt="Video thumbnail"
                className="h-12 w-16 shrink-0 rounded-lg border border-border-button-default object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-1">
                  <span className="text-body-regular">{getPlatformIcon(validation.platform as "youtube" | "vimeo")}</span>
                  <span className="text-caption-1-medium capitalize text-text-primary">{validation.platform}</span>
                </div>
                <p className="text-caption-1-regular text-text-secondary">Ready to attach</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4">
          <p className="mb-2 text-caption-1-medium text-text-primary">Supported:</p>
          <div className="flex gap-4 text-caption-1-regular text-text-secondary">
            <span>{"\u{1F4FA}"} YouTube</span>
            <span>{"\u{1F3AC}"} Vimeo</span>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={isLoading} onClick={handleClose}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!validation.isValid || isLoading} onClick={handleSubmit}>
          {isLoading ? (
            <span className="flex items-center gap-2">
              <RiLoader4Line aria-hidden="true" className="size-4 animate-spin" />
              Attaching...
            </span>
          ) : (
            "Attach"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
