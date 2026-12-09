/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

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
  return (
    <div className={`relative ${isFullscreen ? 'flex-1 overflow-hidden' : 'min-h-[300px] sm:min-h-[400px]'}`}>
      {isPreviewMode ? (
        /* Preview Mode */
        <div className={`p-3 sm:p-6 ${isFullscreen ? 'h-full overflow-y-auto' : 'min-h-[300px] sm:min-h-[400px]'} bg-background-secondary-default`}>
          <div className="max-w-none prose prose-sm sm:prose lg:prose-lg xl:prose-xl">
            {content ? (
              <>
                {/* DEBUG: Log editor preview content */}
                {console.log('🔍 TipTap Editor Preview DEBUG:', {
                  contentLength: content.length,
                  contentPreview: content.substring(0, 200),
                  hasHTML: content.includes('<'),
                  hasBR: content.includes('<br'),
                  hasP: content.includes('<p>')
                })}
                <div 
                  className="text-text-primary leading-relaxed [&_h1]: [&_h1]:font-bold [&_h1]:text-text-primary [&_h2]: [&_h2]:font-bold [&_h2]:text-text-primary [&_h3]: [&_h3]:font-bold [&_h3]:text-text-primary [&_p]:text-text-primary [&_p]:leading-relaxed [&_strong]:text-text-primary [&_strong]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-separator-border [&_blockquote]:bg-background-primary-default [&_blockquote]:italic [&_blockquote]:pl-4 [&_a]:text-text-primary [&_a]:underline [&_img]:rounded [&_img]:border [&_img]:border-separator-border [&_img]:max-w-full [&_img]:h-auto [&_img]:block [&_img]:mx-auto [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:pl-2 [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:pl-2 [&_li]:ml-0 [&_li]:pl-1"
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              </>
            ) : (
              <div className="text-text-tertiary italic">
                {placeholder}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Edit Mode */
        <>
          <div
            ref={editorRef}
            contentEditable
            onInput={onInput}
            onKeyDown={onKeyDown}
            className={`prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none focus:outline-none p-3 sm:p-6 ${isFullscreen ? 'h-full overflow-y-auto' : 'min-h-[300px] sm:min-h-[400px]'} [&_h1]: [&_h1]:font-bold [&_h1]:text-text-primary [&_h1]:text-2xl [&_h2]: [&_h2]:font-bold [&_h2]:text-text-primary [&_h2]:text-xl [&_h3]: [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:text-lg [&_p]:text-text-primary [&_p]:leading-relaxed [&_p]:mb-4 [&_br]:block [&_br]:mb-2 [&_strong]:text-text-primary [&_strong]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-separator-border [&_blockquote]:bg-background-secondary-default [&_blockquote]:italic [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-4 [&_a]:text-text-primary [&_a]:underline [&_img]:rounded [&_img]:border [&_img]:border-separator-border [&_img]:max-w-full [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:pl-2 [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:pl-2 [&_li]:ml-0 [&_li]:pl-1`}
            style={{ 
              minHeight: isFullscreen ? 'auto' : '300px',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.6'
            }}
            suppressContentEditableWarning={true}
          />
          {!content && (
            <div className="absolute top-3 sm:top-6 left-3 sm:left-6 text-text-tertiary pointer-events-none text-sm sm:text-base italic">
              {placeholder}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EditorContent;