/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import {
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiBold,
  RiCodeBoxLine,
  RiDoubleQuotesL,
  RiEditLine,
  RiEyeLine,
  RiFullscreenExitLine,
  RiFullscreenLine,
  RiH1,
  RiH2,
  RiH3,
  RiImageLine,
  RiItalic,
  RiLink,
  RiListOrdered,
  RiListUnordered,
  RiMarkPenLine,
  RiStrikethrough,
} from "@remixicon/react";
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Blockquote from '@tiptap/extension-blockquote';
import { useCallback, useMemo, useState, useEffect } from 'react';
import { getTextStats, validateTextLength } from '@/utils/textUtils';
import { cx } from '@/utils/cx';
import ToolbarButton from './editor/ToolbarButton';
import EditorStats from './editor/EditorStats';
import { TOOLBAR_CLASS, TOOLBAR_GROUP_CLASS } from './editor/EditorToolbar';
import { EDITOR_CONTENT_CLASS, EDITOR_SURFACE_CLASS } from './editor/editorStyles';

import ImageUploadModal from '../editor/ImageUploadModal';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  className?: string;
  showWordCount?: boolean;
  showValidation?: boolean;
  minWords?: number;
  minCharacters?: number;
  showPreview?: boolean;
  allowFullscreen?: boolean;
}

export default function RichTextEditor({ 
  content, 
  onChange, 
  placeholder = "Start writing your post...", 
  className = "",
  showWordCount = true,
  showValidation = false,
  minWords = 10,
  minCharacters = 50,
  showPreview = true,
  allowFullscreen = true
}: RichTextEditorProps) {
  
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [savedSelection, setSavedSelection] = useState<number | null>(null);
  const [editorText, setEditorText] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false, // Disable default heading to use custom one
        blockquote: false, // Use custom blockquote
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Heading.configure({
        levels: [1, 2, 3],
        HTMLAttributes: {
          class: 'prose-heading',
        },
      }),
      Blockquote.configure({
        HTMLAttributes: {
          class: 'prose-blockquote',
        },
      }),
      Highlight.configure({ 
        multicolor: true,
        HTMLAttributes: {
          class: 'prose-highlight',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      FontFamily,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'prose-link',
        },
      }),
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: 'prose-image',
        },
      }),
    ],
    content: content || '<p></p>',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      setEditorText(editor.getText()); // Triggers text stats recalculation
    },
    editorProps: {
      attributes: {
        class: cx(EDITOR_CONTENT_CLASS, EDITOR_SURFACE_CLASS, 'max-w-none'),
      },
      handleKeyDown: (view) => {
        // Auto-focus editor when typing
        if (!view.hasFocus()) {
          view.focus();
        }
        return false;
      },
    },
    autofocus: 'end',
    editable: true,
    injectCSS: false,
    immediatelyRender: false,
  });

  const handleImageSelect = useCallback((src: string, alt: string) => {
    if (!editor) return;
    
    // Restore the saved cursor position if we have one, otherwise insert at current position
    if (savedSelection !== null) {
      editor.commands.focus();
      editor.commands.setTextSelection(savedSelection);
    } else {
      editor.commands.focus();
    }
    
    editor.chain().focus().setImage({ 
      src, 
      alt,
      title: alt 
    }).run();
    
    setShowImageModal(false);
    setSavedSelection(null);
  }, [editor, savedSelection]);

  const closeImageModal = useCallback(() => setShowImageModal(false), []);

  const setLink = useCallback(() => {
    if (editor) {
      const previousUrl = editor.getAttributes('link').href;
      const url = window.prompt('URL', previousUrl);
      
      if (url === null) {
        return;
      }
      
      if (url === '') {
        editor.chain().focus().extendMarkRange('link').unsetLink().run();
        return;
      }
      
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  }, [editor]);

  // Initialize editorText when editor is ready
  useEffect(() => {
    if (editor) {
      setEditorText(editor.getText());
    }
  }, [editor, content]);

  const textStats = useMemo(() => {
    if (!editorText) {
      return { characters: 0, words: 0, readingTime: 0 };
    }
    return getTextStats(editorText);
  }, [editorText]);

  const validation = useMemo(() => {
    if (!showValidation || !editorText) return { isValid: true, errors: [] };
    return validateTextLength(editorText, minWords, minCharacters);
  }, [editorText, showValidation, minWords, minCharacters]);

  if (!editor) {
    return null;
  }

  const toggleHeading = (level: 1 | 2 | 3) => {
    if (editor.isActive('heading', { level })) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().setHeading({ level }).run();
    }
    editor.commands.focus();
  };

  return (
    <div
      className={cx(
        'overflow-hidden rounded-xl border border-border-button-default bg-background-primary-default',
        className,
        isFullscreen && 'fixed inset-0 z-50 flex flex-col rounded-none'
      )}
    >
      <div role="toolbar" aria-label="Formatting" className={TOOLBAR_CLASS}>
        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={RiBold}
            onClick={() => {
              editor.chain().focus().toggleBold().run();
              // Keep focus on editor after formatting
              setTimeout(() => editor.commands.focus(), 10);
            }}
            isActive={editor.isActive('bold')}
            title="Bold (Ctrl+B)"
          />
          <ToolbarButton
            icon={RiItalic}
            onClick={() => {
              editor.chain().focus().toggleItalic().run();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            isActive={editor.isActive('italic')}
            title="Italic (Ctrl+I)"
          />
          <ToolbarButton
            icon={RiStrikethrough}
            onClick={() => {
              editor.chain().focus().toggleStrike().run();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            isActive={editor.isActive('strike')}
            title="Strikethrough"
          />
          <ToolbarButton
            icon={RiMarkPenLine}
            onClick={() => {
              editor.chain().focus().toggleHighlight().run();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            isActive={editor.isActive('highlight')}
            title="Highlight"
          />
        </div>

        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={RiH1}
            onClick={() => toggleHeading(1)}
            isActive={editor.isActive('heading', { level: 1 })}
            title="Heading 1 (Ctrl+Alt+1)"
          />
          <ToolbarButton
            icon={RiH2}
            onClick={() => toggleHeading(2)}
            isActive={editor.isActive('heading', { level: 2 })}
            title="Heading 2 (Ctrl+Alt+2)"
          />
          <ToolbarButton
            icon={RiH3}
            onClick={() => toggleHeading(3)}
            isActive={editor.isActive('heading', { level: 3 })}
            title="Heading 3 (Ctrl+Alt+3)"
          />
        </div>

        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={RiListUnordered}
            onClick={() => {
              editor.chain().focus().toggleBulletList().run();
              editor.commands.focus();
            }}
            isActive={editor.isActive('bulletList')}
            title="Bullet List (Ctrl+Shift+8)"
          />
          <ToolbarButton
            icon={RiListOrdered}
            onClick={() => {
              editor.chain().focus().toggleOrderedList().run();
              editor.commands.focus();
            }}
            isActive={editor.isActive('orderedList')}
            title="Numbered List (Ctrl+Shift+7)"
          />
          <ToolbarButton
            icon={RiDoubleQuotesL}
            onClick={() => {
              if (editor.isActive('blockquote')) {
                editor.chain().focus().lift('blockquote').run();
              } else {
                editor.chain().focus().setBlockquote().run();
              }
              editor.commands.focus();
            }}
            isActive={editor.isActive('blockquote')}
            title="Quote (Ctrl+Shift+B)"
          />
          <ToolbarButton
            icon={RiCodeBoxLine}
            onClick={() => {
              if (editor.isActive('codeBlock')) {
                editor.chain().focus().setParagraph().run();
              } else {
                editor.chain().focus().setCodeBlock().run();
              }
              editor.commands.focus();
            }}
            isActive={editor.isActive('codeBlock')}
            title="Code Block (Ctrl+Alt+C)"
          />
        </div>

        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={RiLink}
            onClick={() => {
              setLink();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            isActive={editor.isActive('link')}
            title="Add Link (Ctrl+K)"
          />
          <ToolbarButton
            icon={RiImageLine}
            onClick={() => {
              // Save current cursor position before opening modal
              const { from } = editor.state.selection;
              setSavedSelection(from);
              setShowImageModal(true);
            }}
            title="Add Image"
          />
        </div>

        {(showPreview || allowFullscreen) && (
          <div className={TOOLBAR_GROUP_CLASS}>
            {showPreview && (
              <ToolbarButton
                icon={isPreviewMode ? RiEditLine : RiEyeLine}
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                isActive={isPreviewMode}
                title={isPreviewMode ? "Edit Mode" : "Preview Mode"}
              />
            )}
            {allowFullscreen && (
              <ToolbarButton
                icon={isFullscreen ? RiFullscreenExitLine : RiFullscreenLine}
                onClick={() => setIsFullscreen(!isFullscreen)}
                isActive={isFullscreen}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              />
            )}
          </div>
        )}

        <div className={TOOLBAR_GROUP_CLASS}>
          <ToolbarButton
            icon={RiArrowGoBackLine}
            onClick={() => {
              editor.chain().focus().undo().run();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            disabled={!editor.can().undo()}
            title="Undo (Ctrl+Z)"
          />
          <ToolbarButton
            icon={RiArrowGoForwardLine}
            onClick={() => {
              editor.chain().focus().redo().run();
              setTimeout(() => editor.commands.focus(), 10);
            }}
            disabled={!editor.can().redo()}
            title="Redo (Ctrl+Y)"
          />
        </div>
      </div>

      <div className={cx('relative', isFullscreen ? 'flex-1 overflow-hidden' : 'min-h-[400px]')}>
        {isPreviewMode ? (
          <div className={cx('bg-background-secondary-default p-6', isFullscreen ? 'h-full overflow-y-auto' : 'min-h-[400px]')}>
            {content ? (
              <div className={EDITOR_CONTENT_CLASS} dangerouslySetInnerHTML={{ __html: content }} />
            ) : (
              <p className="text-body-regular italic text-text-placeholder">{placeholder}</p>
            )}
          </div>
        ) : (
          <>
            <EditorContent
              editor={editor}
              className={cx(
                'max-w-none focus-within:ring-2 focus-within:ring-inset focus-within:ring-border-focus-ring',
                isFullscreen && 'h-full overflow-y-auto'
              )}
            />
            {content === '' && (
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

      {showWordCount && (
        <EditorStats
          textStats={textStats}
          validation={validation}
          showValidation={showValidation}
          minWords={minWords}
          minCharacters={minCharacters}
        />
      )}

      <ImageUploadModal
        isOpen={showImageModal}
        onClose={closeImageModal}
        onImageSelect={handleImageSelect}
      />
    </div>
  );
}
