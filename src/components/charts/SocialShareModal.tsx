"use client";
import React, { useState } from "react";
import { RiFileCopyLine, RiShareLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { ShareData, generateSocialMediaButtons, shareToSocialMedia } from "@/utils/socialSharing";

interface SocialShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareData: ShareData;
  onCopyLink: () => void;
}

export default function SocialShareModal({ isOpen, onClose, shareData, onCopyLink }: SocialShareModalProps) {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  if (!isOpen) return null;

  const socialButtons = generateSocialMediaButtons(shareData);

  const handlePlatformShare = async (platform: string, onClick: () => Promise<boolean>) => {
    try {
      const success = await onClick();
      if (success && platform === "instagram") {
        setCopiedPlatform(platform);
        setTimeout(() => setCopiedPlatform(null), 2000);
      }
    } catch (error) {
      console.error("Error sharing to platform:", error);
    }
  };

  const handleGenericShare = async () => {
    try {
      const success = await shareToSocialMedia(shareData);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title="Share Chart" description={"Natal chart for " + shareData.subjectName} icon={RiShareLine} />
      <ModalBody>
        <div className="mb-6 grid grid-cols-2 gap-3">
          <Button variant="primary" leadingIcon={RiShareLine} onClick={handleGenericShare}>
            Share Now
          </Button>
          <Button variant="secondary" leadingIcon={RiFileCopyLine} onClick={onCopyLink}>
            Copy Link
          </Button>
        </div>

        <h4 className="mb-3 text-body-semibold text-text-primary">Share on Social Media</h4>
        <div className="grid grid-cols-2 gap-2">
          {socialButtons.map((platform) => (
            <Button key={platform.key} variant="secondary" onClick={() => handlePlatformShare(platform.key, platform.onClick)}>
              <span className="flex items-center gap-2">
                <span className="text-xl">{platform.icon}</span>
                <span>
                  <span className="block">{platform.name}</span>
                  {platform.key === "instagram" && copiedPlatform === platform.key && (
                    <span className="block text-caption-1-regular text-state-success-text">Copied to clipboard!</span>
                  )}
                </span>
              </span>
            </Button>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
          <h5 className="mb-2 text-caption-1-semibold text-text-primary">Preview Message</h5>
          <p className="text-caption-1-regular text-text-secondary">
            {socialButtons.length > 0 ? socialButtons[0].shareData.text : ""}
          </p>
        </div>
      </ModalBody>
    </Modal>
  );
}
