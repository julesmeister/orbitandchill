/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiArrowGoBackLine, RiArrowGoForwardLine, RiBold, RiDoubleQuotesL, RiEditLine, RiEyeLine, RiHeading, RiImageLine, RiItalic, RiLink, RiListOrdered, RiListUnordered, RiStrikethrough } from "@remixicon/react";
import React from 'react';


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
    <div className="border-b border-separator-border p-2 sm:p-3 bg-background-primary-default">
      <div className="flex flex-wrap gap-1 text-sm">
        {/* Text Formatting */}
        <div className="flex gap-1 border-r border-separator-border pr-2 sm:pr-3 mr-2 sm:mr-3">
          <ToolbarButton
            onClick={() => onExecCommand('bold')}
            title="Bold (Ctrl+B)"
          >
            <RiBold className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onExecCommand('italic')}
            title="Italic (Ctrl+I)"
          >
            <RiItalic className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onExecCommand('strikethrough')}
            title="Strikethrough"
          >
            <RiStrikethrough className="w-3 h-3" />
          </ToolbarButton>
        </div>

        {/* Headings */}
        <div className="flex gap-1 border-r border-separator-border pr-2 sm:pr-3 mr-2 sm:mr-3">
          <ToolbarButton
            onClick={() => onFormatBlock('h1')}
            title="Heading 1"
          >
            <div className="relative">
              <RiHeading className="w-3 h-3" />
              <span className="absolute -bottom-1 -right-1 text-[8px] font-bold">1</span>
            </div>
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onFormatBlock('h2')}
            title="Heading 2"
          >
            <div className="relative">
              <RiHeading className="w-3 h-3" />
              <span className="absolute -bottom-1 -right-1 text-[8px] font-bold">2</span>
            </div>
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onFormatBlock('h3')}
            title="Heading 3"
          >
            <div className="relative">
              <RiHeading className="w-3 h-3" />
              <span className="absolute -bottom-1 -right-1 text-[8px] font-bold">3</span>
            </div>
          </ToolbarButton>
        </div>

        {/* Lists & Blocks */}
        <div className="flex gap-1 border-r border-separator-border pr-2 sm:pr-3 mr-2 sm:mr-3">
          <ToolbarButton
            onClick={() => onExecCommand('insertUnorderedList')}
            title="Bullet List"
          >
            <RiListUnordered className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onExecCommand('insertOrderedList')}
            title="Numbered List"
          >
            <RiListOrdered className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onFormatBlock('blockquote')}
            title="Quote"
          >
            <RiDoubleQuotesL className="w-3 h-3" />
          </ToolbarButton>
        </div>

        {/* Media & Links */}
        <div className="flex gap-1 border-r border-separator-border pr-2 sm:pr-3 mr-2 sm:mr-3">
          <ToolbarButton
            onClick={onAddLink}
            title="Add Link"
          >
            <RiLink className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={onAddImage}
            title="Add Image"
          >
            <RiImageLine className="w-3 h-3" />
          </ToolbarButton>
        </div>

        {/* View & Actions */}
        {showPreview && (
          <div className="flex gap-1 border-r border-separator-border pr-2 sm:pr-3 mr-2 sm:mr-3">
            <ToolbarButton
              onClick={onTogglePreview}
              isActive={isPreviewMode}
              title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
            >
              {isPreviewMode ? <RiEditLine className="w-3 h-3" /> : <RiEyeLine className="w-3 h-3" />}
            </ToolbarButton>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-1">
          <ToolbarButton
            onClick={() => onExecCommand('undo')}
            title="Undo (Ctrl+Z)"
          >
            <RiArrowGoBackLine className="w-3 h-3" />
          </ToolbarButton>
          
          <ToolbarButton
            onClick={() => onExecCommand('redo')}
            title="Redo (Ctrl+Y)"
          >
            <RiArrowGoForwardLine className="w-3 h-3" />
          </ToolbarButton>
        </div>
      </div>
    </div>
  );
};

export default EditorToolbar;