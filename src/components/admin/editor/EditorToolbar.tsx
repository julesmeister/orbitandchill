/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import {
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiBold,
  RiDoubleQuotesL,
  RiEditLine,
  RiEyeLine,
  RiH1,
  RiH2,
  RiH3,
  RiImageLine,
  RiItalic,
  RiLink,
  RiListOrdered,
  RiListUnordered,
  RiStrikethrough,
} from "@remixicon/react";
import React, { memo } from 'react';
import ToolbarButton from './ToolbarButton';

interface EditorToolbarProps {
  onExecCommand: (command: string, value?: string) => void;
  onFormatBlock: (tag: string) => void;
  onAddLink: () => void;
  onAddImage: () => void;
  onTogglePreview: () => void;
  isPreviewMode: boolean;
  showPreview?: boolean;
}

export const TOOLBAR_CLASS = "flex flex-wrap items-center gap-1 border-b border-separator-border bg-background-primary-default p-2 sm:p-3";
export const TOOLBAR_GROUP_CLASS = "flex items-center gap-0.5 border-e border-separator-border pe-1.5 me-0.5 last:border-e-0 last:pe-0 last:me-0";

const EditorToolbar: React.FC<EditorToolbarProps> = ({
  onExecCommand,
  onFormatBlock,
  onAddLink,
  onAddImage,
  onTogglePreview,
  isPreviewMode,
  showPreview = true
}) => {
  return (
    <div role="toolbar" aria-label="Formatting" className={TOOLBAR_CLASS}>
      <div className={TOOLBAR_GROUP_CLASS}>
        <ToolbarButton icon={RiBold} onClick={() => onExecCommand('bold')} title="Bold (Ctrl+B)" />
        <ToolbarButton icon={RiItalic} onClick={() => onExecCommand('italic')} title="Italic (Ctrl+I)" />
        <ToolbarButton icon={RiStrikethrough} onClick={() => onExecCommand('strikethrough')} title="Strikethrough" />
      </div>

      <div className={TOOLBAR_GROUP_CLASS}>
        <ToolbarButton icon={RiH1} onClick={() => onFormatBlock('h1')} title="Heading 1" />
        <ToolbarButton icon={RiH2} onClick={() => onFormatBlock('h2')} title="Heading 2" />
        <ToolbarButton icon={RiH3} onClick={() => onFormatBlock('h3')} title="Heading 3" />
      </div>

      <div className={TOOLBAR_GROUP_CLASS}>
        <ToolbarButton icon={RiListUnordered} onClick={() => onExecCommand('insertUnorderedList')} title="Bullet List" />
        <ToolbarButton icon={RiListOrdered} onClick={() => onExecCommand('insertOrderedList')} title="Numbered List" />
        <ToolbarButton icon={RiDoubleQuotesL} onClick={() => onFormatBlock('blockquote')} title="Quote" />
      </div>

      <div className={TOOLBAR_GROUP_CLASS}>
        <ToolbarButton icon={RiLink} onClick={onAddLink} title="Add Link" />
        <ToolbarButton icon={RiImageLine} onClick={onAddImage} title="Add Image" />
      </div>

      {showPreview && (
        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={isPreviewMode ? RiEditLine : RiEyeLine}
            onClick={onTogglePreview}
            isActive={isPreviewMode}
            title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
          />
        </div>
      )}

      <div className={TOOLBAR_GROUP_CLASS}>
        <ToolbarButton icon={RiArrowGoBackLine} onClick={() => onExecCommand('undo')} title="Undo (Ctrl+Z)" />
        <ToolbarButton icon={RiArrowGoForwardLine} onClick={() => onExecCommand('redo')} title="Redo (Ctrl+Y)" />
      </div>
    </div>
  );
};

export default memo(EditorToolbar);
