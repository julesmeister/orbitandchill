"use client";
import React, { useState } from "react";
import { RiDownloadLine, RiFilePdfLine, RiImageLine, RiShareLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import SocialShareModal from "./SocialShareModal";
import { ShareData } from "@/utils/socialSharing";

interface ChartActionsProps {
  onDownloadSVG: () => void;
  onDownloadPNG: () => void;
  onDownloadPDF?: () => void;
  onShare?: () => void;
  onCopyLink?: () => void;
  isPDFGenerating?: boolean;
  shareData?: ShareData;
}

const tileClass = "h-auto w-full justify-start py-3 text-start";

const ChartActions: React.FC<ChartActionsProps> = ({
  onDownloadSVG,
  onDownloadPNG,
  onDownloadPDF,
  onShare,
  onCopyLink,
  isPDFGenerating = false,
  shareData
}) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const handleShareClick = () => {
    if (shareData) {
      setIsShareModalOpen(true);
    } else if (onShare) {
      onShare();
    }
  };

  const handleCopyLink = () => {
    if (onCopyLink) {
      onCopyLink();
    }
    setIsShareModalOpen(false);
  };

  return (
    <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-xs">
      <div className="mb-6 flex items-center">
        <div className="mr-3 flex size-8 items-center justify-center rounded-lg bg-text-primary">
          <RiDownloadLine aria-hidden="true" className="size-4 text-text-white" />
        </div>
        <div>
          <h4 className="text-title-3-semibold text-text-primary">Export & Share</h4>
          <p className="text-body-2-regular text-text-tertiary">Save your chart or share with others</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Button variant="secondary" className={tileClass} leadingIcon={RiDownloadLine} onClick={onDownloadSVG}>
          <span className="flex flex-col items-start text-start">
            <span className="text-body-semibold">SVG Format</span>
            <span className="text-caption-1-regular text-text-tertiary">Vector graphics</span>
          </span>
        </Button>
        <Button variant="secondary" className={tileClass} leadingIcon={RiImageLine} onClick={onDownloadPNG}>
          <span className="flex flex-col items-start text-start">
            <span className="text-body-semibold">PNG Format</span>
            <span className="text-caption-1-regular text-text-tertiary">High quality image</span>
          </span>
        </Button>
        {onDownloadPDF && (
          <Button variant="secondary" className={tileClass} leadingIcon={RiFilePdfLine} disabled={isPDFGenerating} onClick={onDownloadPDF}>
            <span className="flex flex-col items-start text-start">
              <span className="text-body-semibold">{isPDFGenerating ? "Generating..." : "PDF Format"}</span>
              <span className="text-caption-1-regular text-text-tertiary">{isPDFGenerating ? "Please wait" : "Print-ready document"}</span>
            </span>
          </Button>
        )}
        {(onShare || shareData) && (
          <Button variant="secondary" className={tileClass} leadingIcon={RiShareLine} onClick={handleShareClick}>
            <span className="flex flex-col items-start text-start">
              <span className="text-body-semibold">Share Chart</span>
              <span className="text-caption-1-regular text-text-tertiary">Send to others</span>
            </span>
          </Button>
        )}
      </div>

      {shareData && (
        <SocialShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          shareData={shareData}
          onCopyLink={handleCopyLink}
        />
      )}
    </div>
  );
};

export default ChartActions;
