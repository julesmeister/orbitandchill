import React, { useState } from 'react';
import { ShareData, generateSocialMediaButtons, shareToSocialMedia } from '@/utils/socialSharing';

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
      if (success && platform === 'instagram') {
        setCopiedPlatform(platform);
        setTimeout(() => setCopiedPlatform(null), 2000);
      }
    } catch (error) {
      console.error('Error sharing to platform:', error);
    }
  };

  const handleGenericShare = async () => {
    try {
      const success = await shareToSocialMedia(shareData);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-text-primary bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-background-primary-default border border-separator-border max-w-md w-full">
        {/* Header */}
        <div className="border-b border-separator-border p-4">
          <div className="flex items-center justify-between">
            <h3 className=" text-lg font-bold text-text-primary">
              Share Chart
            </h3>
            <button
              onClick={onClose}
              className="text-text-primary hover:text-text-secondary transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className=" text-sm text-text-secondary mt-1">
            {shareData.subjectName}'s natal chart
          </p>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              onClick={handleGenericShare}
              className="flex items-center gap-2 p-3 border border-separator-border bg-accent-600 text-text-white hover:bg-accent-700 transition-colors rounded-xl"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
              </svg>
              <span className="font-semibold text-sm">Share Now</span>
            </button>
            
            <button
              onClick={onCopyLink}
              className="flex items-center gap-2 p-3 border border-separator-border bg-background-primary-default text-text-primary hover:bg-background-secondary-hover transition-colors rounded-xl"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="font-semibold text-sm">Copy Link</span>
            </button>
          </div>

          {/* Social Media Platforms */}
          <div>
            <h4 className=" text-sm font-bold text-text-primary mb-3">
              Share on Social Media
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {socialButtons.map((platform) => (
                <button
                  key={platform.key}
                  onClick={() => handlePlatformShare(platform.key, platform.onClick)}
                  className="flex items-center gap-3 p-3 border border-separator-border hover:border-border-button-hover transition-colors text-left rounded-xl"
                  style={{ backgroundColor: `${platform.color}08` }}
                >
                  <span className="text-xl">{platform.icon}</span>
                  <div>
                    <div className=" font-semibold text-sm text-text-primary">
                      {platform.name}
                    </div>
                    {platform.key === 'instagram' && copiedPlatform === platform.key && (
                      <div className=" text-xs text-state-success-text">
                        Copied to clipboard!
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6 p-3 bg-background-secondary-default border border-separator-border rounded-xl">
            <h5 className=" text-xs font-bold text-text-primary mb-2">
              Preview Message
            </h5>
            <p className=" text-xs text-text-secondary">
              {socialButtons[0].shareData.text}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}