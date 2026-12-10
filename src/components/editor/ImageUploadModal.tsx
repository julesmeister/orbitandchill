/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useCallback } from "react";
import { RiExternalLinkLine, RiImageLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSelect: (src: string, alt: string) => void;
}

export default function ImageUploadModal({ isOpen, onClose, onImageSelect }: ImageUploadModalProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleUrlSubmit = useCallback(() => {
    if (!imageUrl.trim()) {
      setError("Please enter an image URL");
      return;
    }
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        setError("Please enter a valid HTTP or HTTPS URL");
        return;
      }
      const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".bmp"];
      const hasImageExtension = imageExtensions.some((ext) => url.pathname.toLowerCase().endsWith(ext));
      const knownImageHosts = ["imgur.com", "cloudinary.com", "unsplash.com", "pexels.com", "imgbb.com", "i.ibb.co", "cdn.discordapp.com"];
      const isKnownHost = knownImageHosts.some((host) => url.hostname.includes(host));
      if (!hasImageExtension && !isKnownHost) {
        setError("URL does not appear to be an image. Common formats: .jpg, .png, .gif");
        return;
      }
      onImageSelect(imageUrl, imageAlt || "Image");
      onClose();
    } catch {
      setError("Please enter a valid URL");
    }
  }, [imageUrl, imageAlt, onImageSelect, onClose]);

  const handleClose = useCallback(() => {
    setImageUrl("");
    setImageAlt("");
    setError(null);
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <Modal
      isOpen
      isDismissable
      size="md"
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <ModalHeader title="Add Image" description="Paste a link to an image that is hosted online." icon={RiImageLine} />
      <ModalBody>
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-border-button-default p-4" style={{ backgroundColor: "var(--color-brand-sky)" }}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-primary-default">
            <RiExternalLinkLine aria-hidden="true" className="size-5 text-accent-600" />
          </span>
          <div className="min-w-0">
            <h4 className="text-body-semibold text-text-primary">Need to upload an image?</h4>
            <p className="mb-3 text-body-2-regular text-text-secondary">
              Upload your image to ImgBB first to get a permanent URL that works everywhere.
            </p>
            <a
              href="https://imgbb.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-accent-600 px-4 text-body-medium text-text-white transition-colors hover:bg-accent-700"
            >
              Go to ImgBB.com
              <RiExternalLinkLine aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-border-error-default bg-background-tertiary-error p-3 text-body-2-regular text-text-error-primary">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <Input
            id="imageUrl"
            label="Image URL"
            type="url"
            isRequired
            placeholder="https://i.ibb.co/example/image.jpg"
            value={imageUrl}
            onChange={(v: string) => {
              setImageUrl(v);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleUrlSubmit();
            }}
          />
          <Input
            id="imageAlt"
            label="Alt Text (optional)"
            placeholder="Describe the image"
            value={imageAlt}
            onChange={(v: string) => setImageAlt(v)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleUrlSubmit();
            }}
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleUrlSubmit}>
          Add Image
        </Button>
      </ModalFooter>
    </Modal>
  );
}
