"use client";
import React from "react";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

interface PanelHeaderProps {
  title: string;
  onClose?: () => void;
  className?: string;
}

export default function PanelHeader({ title, onClose, className = "" }: PanelHeaderProps) {
  return (
    <div className={cx("mb-4 flex items-center justify-between", className)}>
      <h3 className="text-title-3-semibold text-text-primary">{title}</h3>
      {onClose && (
        <Button type="button" variant="ghost" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Close" onClick={onClose} />
      )}
    </div>
  );
}
