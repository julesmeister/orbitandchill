import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";
import React from 'react';
import { DiscussionTemp } from '../../types/threads';
import EmbeddedChartDisplay from '../charts/EmbeddedChartDisplay';
import EmbeddedVideoDisplay from '../videos/EmbeddedVideoDisplay';

// Pass first image to parent component via context or props
export interface FirstImageData {
  url: string;
  alt?: string;
}

interface DiscussionContentProps {
  discussion: DiscussionTemp;
  onFirstImageExtracted?: (imageData: FirstImageData | null) => void;
  isEditable?: boolean;
  isContentEditing?: boolean;
  editContent?: string;
  onStartEdit?: (content: string) => void;
  onSaveEdit?: () => void;
  onCancelEdit?: () => void;
  onSetEditContent?: (content: string) => void;
}

export default function DiscussionContent({ 
  discussion, 
  onFirstImageExtracted,
  isEditable = false,
  isContentEditing = false,
  editContent = '',
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onSetEditContent
}: DiscussionContentProps) {
  // Safely format date for better SEO
  const getValidDate = (dateValue: string | Date | number) => {
    try {
      // Handle Unix timestamps (from database)
      if (typeof dateValue === 'number') {
        const date = new Date(dateValue * 1000); // Convert from Unix timestamp
        return isNaN(date.getTime()) ? new Date() : date;
      }
      const date = new Date(dateValue);
      return isNaN(date.getTime()) ? new Date() : date;
    } catch {
      return new Date();
    }
  };
  
  const validDate = getValidDate(discussion.lastActivity);
  const formattedDate = validDate.toISOString();
  
  // Format for display
  const displayDate = validDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Extract first image from content
  const extractFirstImage = (content: string) => {
    if (!content) return null;
    
    // Check for HTML img tags
    const imgTagMatch = content.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
    if (imgTagMatch) {
      return imgTagMatch[1];
    }
    
    // Check for markdown images
    const markdownMatch = content.match(/!\[[^\]]*\]\(([^)]+)\)/);
    if (markdownMatch) {
      return markdownMatch[1];
    }
    
    return null;
  };

  // Remove first image from content if it exists
  const removeFirstImage = (content: string) => {
    if (!content) return content;
    
    // Find and remove the first img tag, preserving everything else
    const imgMatch = content.match(/<img[^>]+>/i);
    if (imgMatch) {
      const imgTag = imgMatch[0];
      const imgIndex = content.indexOf(imgTag);
      
      // Remove just the image tag, keeping content before and after
      const beforeImg = content.substring(0, imgIndex);
      const afterImg = content.substring(imgIndex + imgTag.length);
      
      return (beforeImg + afterImg).trim();
    }
    
    // Remove markdown image if present
    const markdownMatch = content.match(/!\[[^\]]*\]\([^)]+\)/);
    if (markdownMatch) {
      const markdownImg = markdownMatch[0];
      const imgIndex = content.indexOf(markdownImg);
      
      // Remove just the markdown image, keeping content before and after
      const beforeImg = content.substring(0, imgIndex);
      const afterImg = content.substring(imgIndex + markdownImg.length);
      
      return (beforeImg + afterImg).trim();
    }
    
    return content;
  };

  const firstImageUrl = extractFirstImage(discussion.content || '');
  const contentWithoutFirstImage = firstImageUrl ? removeFirstImage(discussion.content || '') : discussion.content;

  // Simple normalization: just reduce excessive consecutive newlines
  const normalizeContent = (content: string) => {
    if (!content) return content;
    
    // Only reduce excessive newlines, don't touch HTML structure
    return content
      // Replace 3+ consecutive newlines with just 2 (paragraph break)
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  const normalizedContent = normalizeContent(contentWithoutFirstImage || '');

  // Notify parent component about the first image
  React.useEffect(() => {
    if (onFirstImageExtracted) {
      onFirstImageExtracted(firstImageUrl ? { url: firstImageUrl } : null);
    }
  }, [firstImageUrl, onFirstImageExtracted]);
  
  return (
    <article 
      className="bg-background-primary-default p-5 sm:p-8"
      itemScope 
      itemType="https://schema.org/DiscussionForumPosting"
    >
      <header className="mb-4">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-body-2-regular text-text-secondary sm:gap-3">
          <time 
            dateTime={formattedDate}
            itemProp="datePublished"
          >
            {displayDate}
          </time>
          <span>•</span>
          <span itemProp="interactionStatistic" itemScope itemType="https://schema.org/InteractionCounter">
            <meta itemProp="interactionType" content="https://schema.org/ViewAction" />
            <span itemProp="userInteractionCount">{discussion.views}</span> views
          </span>
          <span>•</span>
          <span itemProp="interactionStatistic" itemScope itemType="https://schema.org/InteractionCounter">
            <meta itemProp="interactionType" content="https://schema.org/ReplyAction" />
            <span itemProp="userInteractionCount">{discussion.replies}</span> replies
          </span>
        </div>
        
        {/* Hidden metadata for SEO */}
        <meta itemProp="author" content={discussion.author} />
        <meta itemProp="url" content={`/discussions/${discussion.id}`} />
        {discussion.tags.length > 0 && (
          <div className="hidden">
            {discussion.tags.map((tag, index) => (
              <meta key={index} itemProp="keywords" content={tag} />
            ))}
          </div>
        )}
      </header>
      
      <div 
        className={cx("max-w-none", isEditable && !isContentEditing && "cursor-pointer rounded-xl p-2 -m-2 transition-colors hover:bg-background-secondary-hover")}
        itemProp="text"
        onClick={() => {
          if (isEditable && !isContentEditing && onStartEdit) {
            onStartEdit(normalizedContent || '');
          }
        }}
        title={isEditable && !isContentEditing ? 'Click to edit this content' : undefined}
      >
        {isContentEditing ? (
          // Editing mode for content
          <div className="relative">
            <div
              contentEditable
              suppressContentEditableWarning={true}
              className="min-h-48 whitespace-pre-wrap rounded-xl border border-border-button-default bg-background-secondary-default p-4 text-body-regular text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              onInput={(e) => onSetEditContent && onSetEditContent(e.currentTarget.textContent || '')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  e.preventDefault();
                  if (onSaveEdit) onSaveEdit();
                }
                if (e.key === 'Escape') {
                  e.preventDefault();
                  if (onCancelEdit) onCancelEdit();
                }
              }}
              onBlur={() => {
                if (editContent.trim() && editContent !== normalizedContent) {
                  if (onSaveEdit) onSaveEdit();
                } else {
                  if (onCancelEdit) onCancelEdit();
                }
              }}
              ref={(el) => {
                if (el && isContentEditing) {
                  el.textContent = editContent;
                  el.focus();
                  const range = document.createRange();
                  const sel = window.getSelection();
                  range.selectNodeContents(el);
                  range.collapse(false);
                  sel?.removeAllRanges();
                  sel?.addRange(range);
                }
              }}
            />
            <div className="mt-2 flex items-center justify-between text-caption-1-regular text-text-tertiary">
              <span>Ctrl+Enter to save, Esc to cancel, or click outside to auto-save</span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSaveEdit) onSaveEdit();
                  }}
                >
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onCancelEdit) onCancelEdit();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        ) : normalizedContent?.includes('<') ? (
          <>
            <div 
              className="whitespace-pre-wrap break-words text-body-regular text-text-primary [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-title-1-semibold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-title-2-semibold [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-title-3-semibold [&_p]:mb-3 [&_div]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_blockquote]:mb-3 [&_blockquote]:rounded-xl [&_blockquote]:border-s-4 [&_blockquote]:border-separator-border [&_blockquote]:bg-background-secondary-default [&_blockquote]:p-4 [&_blockquote]:text-text-secondary [&_code]:rounded-md [&_code]:bg-background-secondary-default [&_code]:px-1 [&_pre]:mb-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-background-secondary-default [&_pre]:p-4 [&_a]:text-text-primary [&_a]:underline [&_a]:underline-offset-4 [&_img]:mx-auto [&_img]:mb-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_table]:mb-3 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_th]:border [&_th]:border-separator-border [&_th]:bg-background-secondary-default [&_th]:p-2 [&_th]:text-start [&_td]:border [&_td]:border-separator-border [&_td]:p-2 [&_hr]:my-6 [&_hr]:border-separator-border"
              dangerouslySetInnerHTML={{ __html: normalizedContent }}
            />
          </>
        ) : (
          // Render plain text with enhanced markdown-like parsing
          <div className="space-y-3">
            {normalizedContent?.split('\n').map((paragraph, index) => {
              // Skip empty lines
              if (!paragraph.trim()) {
                return <div key={index} className="h-4" />;
              }
              
              // Headers
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={index} className="mb-3 mt-6 text-title-3-semibold text-text-primary">
                    {paragraph.slice(4)}
                  </h3>
                );
              }
              if (paragraph.startsWith('## ')) {
                return (
                  <h2 key={index} className="mb-4 mt-8 text-title-2-semibold text-text-primary">
                    {paragraph.slice(3)}
                  </h2>
                );
              }
              if (paragraph.startsWith('# ')) {
                return (
                  <h1 key={index} className="mb-6 mt-8 text-title-1-semibold text-text-primary">
                    {paragraph.slice(2)}
                  </h1>
                );
              }
              
              // Bold headings (legacy format)
              if (paragraph.startsWith('**') && paragraph.endsWith(':**')) {
                return (
                  <h3 key={index} className="mb-3 mt-6 text-title-3-semibold text-text-primary">
                    {paragraph.slice(2, -3)}
                  </h3>
                );
              }
              
              // Lists
              if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
                return (
                  <div key={index} className="mb-2 flex items-start gap-3">
                    <div className="mt-2 size-2 shrink-0 rounded-full bg-text-tertiary"></div>
                    <p className="flex-1 text-body-regular text-text-primary">{paragraph.slice(2)}</p>
                  </div>
                );
              }
              
              // Numbered lists
              if (paragraph.match(/^\d+\./)) {
                const number = paragraph.match(/^(\d+)\./)?.[1];
                const content = paragraph.replace(/^\d+\.\s*/, '');
                return (
                  <div key={index} className="mb-2 flex items-start gap-3">
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-1-semibold text-text-primary">
                      {number}
                    </div>
                    <p className="flex-1 text-body-regular text-text-primary">{content}</p>
                  </div>
                );
              }
              
              // Blockquotes
              if (paragraph.startsWith('> ')) {
                return (
                  <blockquote key={index} className="mb-3 rounded-xl border-s-4 border-separator-border bg-background-secondary-default p-4 text-body-regular text-text-secondary">
                    {paragraph.slice(2)}
                  </blockquote>
                );
              }
              
              // Regular paragraphs with basic formatting
              const formattedContent = paragraph
                .replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>')
                .replace(/\*(.*?)\*/g, '<em class="italic text-text-primary">$1</em>')
                .replace(/`(.*?)`/g, '<code class="break-words rounded-md border border-border-button-default bg-background-secondary-default px-1 py-0.5 text-body-2-regular">$1</code>');
              
              return (
                <p 
                  key={index} 
                  className="mb-3 text-body-regular text-text-primary"
                  dangerouslySetInnerHTML={{ __html: formattedContent }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Embedded Chart Display */}
      {(discussion as any).embeddedChart && (
        <div className="mt-8">
          <EmbeddedChartDisplay 
            chart={(discussion as any).embeddedChart} 
            isPreview={true}
          />
        </div>
      )}

      {/* Embedded Video Display */}
      {(discussion as any).embeddedVideo && (
        <div className="mt-8">
          <EmbeddedVideoDisplay 
            video={(discussion as any).embeddedVideo} 
            isPreview={true}
          />
        </div>
      )}
      
      {/* Tags section for better SEO */}
      {discussion.tags.length > 0 && (
        <footer className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-separator-border">
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 items-start sm:items-center">
            <span className="text-body-semibold text-text-primary">Related topics</span>
            <div className="flex flex-wrap gap-2">
              {discussion.tags.map((tag, index) => (
                <Chip
                  key={index}
                  color="soft"
                  variant="caption"
                  itemProp="keywords"
                >
                  #{tag}
                </Chip>
              ))}
            </div>
          </div>
        </footer>
      )}
    </article>
  );
}