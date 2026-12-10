/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { cx } from '@/utils/cx';
import { EDITOR_CONTENT_CLASS, EDITOR_SURFACE_CLASS } from './editorStyles';

interface EditorContentProps {
  content: string;
  placeholder: string;
  isPreviewMode: boolean;
  isFullscreen: boolean;
  editorRef: React.RefObject<HTMLDivElement | null>;
  onInput: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const EditorContent: React.FC<EditorContentProps> = ({
  content,
  placeholder,
  isPreviewMode,
  isFullscreen,
  editorRef,
  onInput,
  onKeyDown
}) => {
  const heightClass = isFullscreen ? 'h-full min-h-0 overflow-y-auto sm:min-h-0' : 'min-h-[300px] sm:min-h-[400px]';

  return (
    <div className={cx('relative', isFullscreen ? 'flex-1 overflow-hidden' : 'min-h-[300px] sm:min-h-[400px]')}>
      {isPreviewMode ? (
        <div className={cx('bg-background-secondary-default p-3 sm:p-6', heightClass)}>
          {content ? (
            <div
              className={EDITOR_CONTENT_CLASS}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <p className="text-body-regular italic text-text-placeholder">{placeholder}</p>
          )}
        </div>
      ) : (
        <>
          <div
            ref={editorRef}
            contentEditable
            role="textbox"
            aria-multiline="true"
            aria-label={placeholder}
            onInput={onInput}
            onKeyDown={onKeyDown}
            className={cx(
              EDITOR_CONTENT_CLASS,
              EDITOR_SURFACE_CLASS,
              'whitespace-pre-wrap focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring',
              heightClass
            )}
            suppressContentEditableWarning={true}
          />
          {!content && (
            <div
              aria-hidden
              className="pointer-events-none absolute start-3 top-3 text-body-regular italic text-text-placeholder sm:start-6 sm:top-6"
            >
              {placeholder}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EditorContent;
