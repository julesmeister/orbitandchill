/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface ClearCacheSectionProps {
  onClearCache?: () => void;
}

export default function ClearCacheSection({ onClearCache }: ClearCacheSectionProps) {
  if (!onClearCache) return null;

  return (
    <div className="border-b border-separator-border p-2">
      <Button variant="ghost" className="w-full" leadingIcon={RiDeleteBinLine} onClick={onClearCache}>
        Clear All Caches <span className="text-text-tertiary">(Force refresh)</span>
      </Button>
    </div>
  );
}
