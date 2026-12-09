"use client";

import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { RiArrowDownSLine, RiArrowUpSLine, RiCloseLine, RiEditLine, RiEyeLine, RiSave3Line, RiSendPlaneLine } from "@remixicon/react";
import { useState, useEffect } from 'react';
import SimpleRichTextEditor from '../admin/SimpleRichTextEditor';
import { useDiscussionForm, DiscussionFormData } from '../../hooks/useDiscussionForm';
import ValidationToast from '../reusable/ValidationToast';
import ChartAttachmentButton from '../charts/ChartAttachmentButton';
import VideoAttachmentButton from '../videos/VideoAttachmentButton';
import EmbeddedChartDisplay from '../charts/EmbeddedChartDisplay';
import EmbeddedVideoDisplay from '../videos/EmbeddedVideoDisplay';
import AuthorAutocomplete from './AuthorAutocomplete';
import { generateSlug } from '../../utils/slugify';
import { extractFirstImageFromContent } from '../../utils/extractImageFromContent';
import { useCategories } from '@/hooks/useCategories';
import { Category } from '@/types/categories';

interface DiscussionFormProps {
  initialData?: Partial<DiscussionFormData>;
  onSubmit: (data: DiscussionFormData) => void;
  onSaveDraft?: (data: DiscussionFormData) => void;
  onCancel?: () => void;
  onAdminOptionsChange?: (data: DiscussionFormData) => void;
  isLoading?: boolean;
  submitText?: string;
  showBlogPostToggle?: boolean;
  showPublishToggle?: boolean;
  showExcerpt?: boolean;
  showPinToggle?: boolean;
  showSubmitButton?: boolean; // Option to hide the large submit button
  showAuthorField?: boolean; // Option to show author name field for admin
  mode?: 'create' | 'edit';
}

interface Tag {
  id: string;
  name: string;
  description?: string;
  usageCount: number;
}

export default function DiscussionForm({
  initialData = {},
  onSubmit,
  onSaveDraft,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onCancel,
  onAdminOptionsChange,
  isLoading = false,
  submitText = 'Post Discussion',
  showBlogPostToggle = false,
  showPublishToggle = false,
  showExcerpt = false,
  showPinToggle = false,
  showSubmitButton = true,
  showAuthorField = false,
  mode = 'create'
}: DiscussionFormProps) {
  // Database-backed categories management
  const {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    fallback: categoriesFallback
  } = useCategories();
  
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isExcerptCollapsed, setIsExcerptCollapsed] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showValidationToast, setShowValidationToast] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const {
    formData,
    tagInput,
    setTagInput,
    handleInputChange,
    handleContentChange: originalHandleContentChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    updateFormData,
    validateForm,
    isEditingSlug,
    hasManuallyEditedSlug,
    handleSlugEdit,
    handleSlugBlur,
    resetSlugFromTitle,
    isEditingAuthor,
    handleAuthorEdit,
    handleAuthorBlur
  } = useDiscussionForm(initialData, onAdminOptionsChange);

  // Enhanced content change handler that extracts first image for thumbnail
  const handleContentChange = (content: string) => {
    // Call the original handler first
    originalHandleContentChange(content);
    
    // Extract first image from content to use as thumbnail
    const extractedImageUrl = extractFirstImageFromContent(content);
    
    if (extractedImageUrl) {
      updateFormData({ thumbnailUrl: extractedImageUrl });
    } else if (formData.thumbnailUrl) {
      // Only clear thumbnail if we previously had one from content extraction
      updateFormData({ thumbnailUrl: undefined });
    }

    // Auto-save content changes for edit mode (similar to handleAdminOptionChange)
    if (mode === 'edit' && onAdminOptionsChange) {
      setTimeout(() => {
        const updatedFormData = { ...formData, content };
        onAdminOptionsChange(updatedFormData);
      }, 500); // Debounce content changes with a longer delay
    }
  };

  // Fallback data in case API fails - now using centralized categories

  const getFallbackTags = (): Tag[] => [
    { id: 'natal-chart', name: 'natal-chart', usageCount: 50 },
    { id: 'mercury-retrograde', name: 'mercury-retrograde', usageCount: 45 },
    { id: 'relationships', name: 'relationships', usageCount: 40 },
    { id: 'mars', name: 'mars', usageCount: 35 },
    { id: 'synastry', name: 'synastry', usageCount: 30 },
    { id: 'transits', name: 'transits', usageCount: 28 },
    { id: 'planets', name: 'planets', usageCount: 25 },
    { id: 'houses', name: 'houses', usageCount: 22 },
    { id: 'aspects', name: 'aspects', usageCount: 20 },
    { id: 'compatibility', name: 'compatibility', usageCount: 18 },
    { id: 'venus', name: 'venus', usageCount: 15 },
    { id: 'moon', name: 'moon', usageCount: 12 }
  ];

  // Fetch tags from API (categories are handled by useCategories hook)
  useEffect(() => {
    const fetchTags = async () => {
      try {
        setLoadingData(true);

        // Fetch tags from API
        const tagsResponse = await fetch('/api/tags?popular=true&limit=20', {
          headers: { 'Accept': 'application/json' }
        }).catch(err => {
          console.error('Tags API failed:', err);
          return new Response('{}', { status: 500, headers: { 'Content-Type': 'application/json' } });
        });

        // Handle tags response
        if (tagsResponse.ok) {
          try {
            const tagsData = await tagsResponse.json();
            if (tagsData.success) {
              setPopularTags(tagsData.tags);
            } else {
              console.warn('Tags API returned error:', tagsData.error);
              setPopularTags(getFallbackTags());
            }
          } catch (parseError) {
            console.error('Failed to parse tags response:', parseError);
            setPopularTags(getFallbackTags());
          }
        } else {
          console.warn('Tags API failed with status:', tagsResponse.status);
          setPopularTags(getFallbackTags());
        }
      } catch (error) {
        console.error('Error fetching tags:', error);
        setPopularTags(getFallbackTags());
      } finally {
        setLoadingData(false);
      }
    };

    fetchTags();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Collect validation errors
    const errors: string[] = [];
    
    if (!formData.title.trim()) {
      errors.push('Title is required');
    }
    
    if (!formData.content.trim()) {
      errors.push('Content is required');
    } else {
      // Check word and character count using textStats
      const plainText = formData.content.replace(/<[^>]*>/g, ''); // Strip HTML
      const wordCount = plainText.trim().split(/\s+/).filter(word => word.length > 0).length;
      const charCount = plainText.length;
      
      if (wordCount < 10) {
        errors.push(`Content needs at least 10 words (currently ${wordCount})`);
      }
      
      if (charCount < 50) {
        errors.push(`Content needs at least 50 characters (currently ${charCount})`);
      }
    }
    
    if (!formData.category) {
      errors.push('Category selection is required');
    }
    
    if (errors.length > 0) {
      setValidationErrors(errors);
      setShowValidationToast(true);
      return;
    }
    
    // Check for publish/draft flags from PostsTab buttons
    const shouldPublish = (window as any).__shouldPublish;
    let submissionData = {
      ...formData,
      slug: formData.slug || generateSlug(formData.title)
    };
    
    // Apply publish/draft state if triggered by PostsTab buttons
    if (typeof shouldPublish === 'boolean') {
      submissionData.isPublished = shouldPublish;
      // Clear the flag
      delete (window as any).__shouldPublish;
    }
    
    
    onSubmit(submissionData);
  };

  const handleDraftSave = () => {
    if (!formData.title.trim()) {
      setValidationErrors(['Title is required to save draft']);
      setShowValidationToast(true);
      return;
    }
    if (onSaveDraft) {
      onSaveDraft(formData);
    }
  };

  // Helper function for admin options that both updates form data and auto-saves
  const handleAdminOptionChange = (updates: Partial<DiscussionFormData>) => {
    const newFormData = { ...formData, ...updates };
    updateFormData(updates);
    
    // Auto-save for edit mode
    if (mode === 'edit' && onAdminOptionsChange) {
      setTimeout(() => {
        onAdminOptionsChange(newFormData);
      }, 100); // Small delay to ensure state is updated
    }
  };

  // Disabled auto-save to prevent infinite loops - rely on manual save instead
  // useEffect(() => {
  //   if (mode === 'edit' && onAdminOptionsChange && formData.authorName && formData.authorName !== 'Unknown Author') {
  //     const timeoutId = setTimeout(() => {
  //       console.log('🔍 DiscussionForm - Auto-saving form data with authorName:', formData.authorName);
  //       onAdminOptionsChange(formData);
  //     }, 300);
  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [formData.authorName, mode, onAdminOptionsChange]);

  return (
    <div className="bg-background-primary-default">
      <form onSubmit={handleSubmit} className="space-y-0">
        <div className="">
          {/* Title Section */}
          <div className="p-6">
            <label className="mb-3 block text-body-semibold text-text-primary">
              Discussion Title <span className="text-text-error-primary">*</span>
            </label>

            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder={`What would you like to ${showBlogPostToggle ? 'write about' : 'discuss'}?`}
              className="w-full rounded-t-xl border border-b-0 border-border-button-default bg-background-primary-default px-4 py-3 text-body-regular text-text-primary placeholder:text-text-placeholder outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              required
            />
            
            {/* Slug Editor */}
            <div className="rounded-b-xl border border-border-button-default bg-background-secondary-default p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-text-tertiary">URL:</span>
                <span className="text-xs font-mono text-text-tertiary">/discussions/</span>
                {isEditingSlug ? (
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    onBlur={handleSlugBlur}
                    className="flex-1 text-xs font-mono px-2 py-1 border border-separator-border bg-background-primary-default focus:outline-none focus:ring-1 focus:ring-border-focus-ring rounded-full"
                    autoFocus
                  />
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSlugEdit}
                      className="flex-1 text-left text-xs font-mono text-text-primary hover:bg-background-secondary-hover px-2 py-1 rounded transition-colors"
                    >
                      {formData.slug || 'url-will-appear-here'}
                    </button>
                    
                    {/* Author Field (shown when not editing slug) */}
                    {showAuthorField && (
                      <>
                        {isEditingAuthor ? (
                          <>
                            <div className="min-w-[200px] ml-4">
                              <AuthorAutocomplete
                                value={formData.authorName || ''}
                                onChange={(value) => {
                                  updateFormData({ authorName: value });
                                }}
                                onBlur={handleAuthorBlur}
                                placeholder="Type to search users..."
                                className=""
                                autoFocus={true}
                              />
                            </div>
                            <span className="text-xs text-text-tertiary">Author</span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs text-text-tertiary ml-4">Author:</span>
                            <button
                              type="button"
                              onClick={handleAuthorEdit}
                              className="text-left text-xs text-text-primary hover:bg-background-secondary-hover px-2 py-1 rounded transition-colors border border-transparent"
                            >
                              {formData.authorName || 'click-to-set-author'}
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
                {hasManuallyEditedSlug && (
                  <button
                    type="button"
                    onClick={resetSlugFromTitle}
                    className="text-xs text-text-tertiary hover:text-text-primary underline ml-2"
                    title="Reset URL from title"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            {/* Admin Options - Connected to Title Field */}
            {(showBlogPostToggle || showPublishToggle || showPinToggle) && (
              <div className=" pb-6">
                <div className="rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Blog Post Toggle (Admin only) */}
                    {showBlogPostToggle && (
                      <div className="flex gap-2">
                        <Button type="button" size="small" variant={formData.isBlogPost ? "primary" : "secondary"} onClick={() => handleAdminOptionChange({ isBlogPost: true })}>
                          Blog Post
                        </Button>
                        <Button type="button" size="small" variant={!formData.isBlogPost ? "primary" : "secondary"} onClick={() => handleAdminOptionChange({ isBlogPost: false })}>
                          Forum Thread
                        </Button>
                      </div>
                    )}

                    {/* Publish Toggle (Admin only) */}
                    {showPublishToggle && (
                      <Checkbox isSelected={Boolean(formData.isPublished)} onChange={(selected) => handleAdminOptionChange({ isPublished: selected })}>
                        Publish
                      </Checkbox>
                    )}

                    {/* Pin Toggle (Admin only for blog posts) */}
                    {showPinToggle && formData.isBlogPost && (
                      <Checkbox isSelected={Boolean(formData.isPinned)} onChange={(selected) => handleAdminOptionChange({ isPinned: selected })}>
                        Feature
                      </Checkbox>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>



          {/* Content Section */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <label className="text-body-semibold text-text-primary">
                Content <span className="text-text-error-primary">*</span>
              </label>

              <div className="flex items-center gap-3">
                {/* Chart Attachment Button */}
                <ChartAttachmentButton
                  onChartAttach={(chart) => {
                    updateFormData({ embeddedChart: chart });
                  }}
                  disabled={isLoading}
                />

                {/* Video Attachment Button */}
                <VideoAttachmentButton
                  onVideoAttach={(video) => {
                    updateFormData({ embeddedVideo: video });
                  }}
                  disabled={isLoading}
                />

                {/* Preview Toggle Button */}
                <Button
                  type="button"
                  size="small"
                  variant={isPreviewMode ? "primary" : "secondary"}
                  leadingIcon={isPreviewMode ? RiEditLine : RiEyeLine}
                  onClick={() => setIsPreviewMode(!isPreviewMode)}
                >
                  {isPreviewMode ? "Edit" : "Preview"}
                </Button>

                {/* Excerpt Toggle Button */}
                {showExcerpt && (
                  <Button type="button" size="small" variant="secondary" trailingIcon={isExcerptCollapsed ? RiArrowDownSLine : RiArrowUpSLine} onClick={() => setIsExcerptCollapsed(!isExcerptCollapsed)}>
                    Excerpt
                  </Button>
                )}
              </div>
            </div>

            {isPreviewMode ? (
              /* Preview Mode */
              <div className="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
                {/* Preview Header */}
                <div className="border-b border-separator-border p-4 bg-background-secondary-default">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className=" font-bold text-text-primary">Post Preview</span>
                  </div>
                </div>
                
                {/* Preview Content */}
                <div className="p-8">
                  {/* Preview Title */}
                  {formData.title && (
                    <h1 className=" text-3xl font-bold text-text-primary mb-6 border-b border-separator-border pb-3">
                      {formData.title}
                    </h1>
                  )}
                  
                  {/* Preview Meta */}
                  <div className="flex items-center gap-3 text-sm text-text-tertiary mb-8">
                    <time>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</time>
                    <span>•</span>
                    <span>Draft</span>
                    {formData.category && (
                      <>
                        <span>•</span>
                        <span className="px-2 py-1 bg-background-secondary-default border border-separator-border text-xs rounded-full">
                          {formData.category}
                        </span>
                      </>
                    )}
                  </div>
                  
                  {/* Preview Embedded Chart */}
                  {formData.embeddedChart && (
                    <div className="mb-8 overflow-hidden rounded-2xl border border-border-button-default">
                      <div className="p-4 bg-background-secondary-default border-b border-separator-border">
                        <h3 className=" font-bold text-text-primary text-lg">
                          📊 {formData.embeddedChart.metadata.chartTitle}
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">
                          {formData.embeddedChart.chartType.charAt(0).toUpperCase() + formData.embeddedChart.chartType.slice(1)} Chart
                        </p>
                      </div>
                      <div className="p-6 bg-background-primary-default">
                        <EmbeddedChartDisplay 
                          chart={formData.embeddedChart} 
                          isPreview={true}
                          showFullDetails={false}
                        />
                      </div>
                    </div>
                  )}

                  {/* Preview Embedded Video */}
                  {formData.embeddedVideo && (
                    <div className="mb-8 overflow-hidden rounded-2xl border border-border-button-default">
                      <div className="p-4 bg-background-secondary-default border-b border-separator-border">
                        <h3 className=" font-bold text-text-primary text-lg">
                          📹 {formData.embeddedVideo.title}
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">
                          {formData.embeddedVideo.platform.charAt(0).toUpperCase() + formData.embeddedVideo.platform.slice(1)} Video
                        </p>
                      </div>
                      <div className="p-6 bg-background-primary-default">
                        <EmbeddedVideoDisplay 
                          video={formData.embeddedVideo} 
                          isPreview={true}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Preview Body */}
                  <div className="prose prose-black max-w-none">
                    {formData.content ? (
                      <div 
                        className={`
                          text-text-primary leading-relaxed text-lg
                          [&_h1]: [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-text-primary [&_h1]:mt-8 [&_h1]:mb-6 [&_h1]:border-b [&_h1]:border-separator-border [&_h1]:pb-3
                          [&_h2]: [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-text-primary [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:border-b [&_h2]:border-separator-border [&_h2]:pb-2
                          [&_h3]: [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:mt-6 [&_h3]:mb-3
                          [&_p]:text-text-primary [&_p]:leading-relaxed [&_p]:mb-6 [&_p]:text-lg
                          [&_strong]:text-text-primary [&_strong]:font-bold
                          [&_em]:text-text-primary [&_em]:italic
                          [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:pl-2 [&_ul]:mb-6 [&_ul]:space-y-2
                          [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:pl-2 [&_ol]:mb-6 [&_ol]:space-y-2
                          [&_li]:text-text-primary [&_li]:leading-relaxed [&_li]:text-lg [&_li]:ml-0 [&_li]:pl-1
                          [&_blockquote]:border-l-4 [&_blockquote]:border-separator-border [&_blockquote]:bg-background-secondary-default [&_blockquote]:pl-6 [&_blockquote]:pr-4 [&_blockquote]:py-4 [&_blockquote]:italic [&_blockquote]:mb-6 [&_blockquote]:text-text-secondary
                          [&_code]:bg-background-secondary-default [&_code]:px-2 [&_code]:py-1 [&_code]:font-mono [&_code]:text-sm [&_code]:border [&_code]:border-border-button-default [&_code]:rounded
                          [&_pre]:bg-text-primary [&_pre]:text-text-white [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:border [&_pre]:border-separator-border [&_pre]:rounded [&_pre]:mb-6 [&_pre]:overflow-x-auto
                          [&_a]:text-text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a]:font-medium hover:[&_a]:bg-text-primary hover:[&_a]:text-text-white [&_a]:transition-colors [&_a]:px-1 [&_a]:py-0.5
                          [&_img]:rounded [&_img]:border [&_img]:border-separator-border [&_img]:mb-6 [&_img]:max-w-full [&_img]:h-auto
                        `}
                        dangerouslySetInnerHTML={{ __html: formData.content }}
                      />
                    ) : (
                      <p className="text-text-tertiary italic">
                        Your post content will appear here...
                      </p>
                    )}
                  </div>
                  
                  {/* Preview Tags */}
                  {formData.tags.length > 0 && (
                    <div className="mt-12 pt-8 border-t border-separator-border">
                      <div className="flex flex-wrap gap-3 items-center">
                        <span className=" text-sm font-bold text-text-primary">Tags:</span>
                        <div className="flex flex-wrap gap-2">
                          {formData.tags.map((tag, index) => (
                            <span 
                              key={index}
                              className="inline-flex items-center px-3 py-1 bg-text-primary text-text-white text-sm border border-separator-border rounded-xl"
                            >
                              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                              </svg>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Edit Mode */
              <div>
                {/* Attached Media Indicators (Edit Mode Only) */}
                {(formData.embeddedChart || formData.embeddedVideo) && (
                  <div className="mb-4 p-3 bg-background-secondary-default border border-border-button-default rounded">
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span>
                        {formData.embeddedChart && formData.embeddedVideo 
                          ? "Chart and video attached" 
                          : formData.embeddedChart 
                            ? "Chart attached" 
                            : "Video attached"
                        }
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsPreviewMode(true)}
                        className="ms-auto rounded-md px-2 py-1 text-caption-1-medium text-accent-600 transition-colors hover:bg-background-secondary-hover"
                      >
                        View in Preview
                      </button>
                    </div>
                  </div>
                )}
                
                <SimpleRichTextEditor
                content={formData.content}
                onChange={handleContentChange}
                placeholder="Share your thoughts, questions, or insights in detail..."
                className="border border-separator-border focus-within:border-separator-border"
                showWordCount={true}
                showValidation={true}
                minWords={10}
                minCharacters={50}
                showPreview={false}
                allowFullscreen={true}
              />
              </div>
            )}

            {/* Excerpt (Admin only) - Collapsible */}
            {showExcerpt && !isExcerptCollapsed && (
              <div className="mt-6 pt-6 border-t border-separator-border">
                <label className="mb-3 block text-body-semibold text-text-primary">
                  Excerpt <span className="text-text-tertiary text-sm">(optional)</span>
                </label>

                <textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Brief description of the post..."
                  className="w-full px-4 py-3 border border-border-button-default bg-background-primary-default text-body-regular text-text-primary shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring resize-vertical placeholder:text-text-placeholder rounded-xl"
                />
              </div>
            )}
          </div>

          {/* Category Selection */}
          <div className="p-6">
            <label className="mb-3 block text-body-semibold text-text-primary">
              Category <span className="text-text-error-primary">*</span>
            </label>

            {(categoriesLoading || loadingData) ? (
              <div className="flex flex-wrap gap-2" aria-busy="true">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-16" />
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {categories.map(category => (
                  <Button
                    key={category.id}
                    type="button"
                    size="small"
                    variant={formData.category === category.name ? "primary" : "secondary"}
                    onClick={() => handleAdminOptionChange({ category: category.name })}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Tags Section */}
          <div className="p-6">
            <label className="mb-3 block text-body-semibold text-text-primary">
              Tags
            </label>

            {/* Tag Input */}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagInputKeyDown}
              placeholder="Type a tag and press Enter..."
              className="w-full px-4 py-3 border border-border-button-default bg-background-primary-default text-body-regular text-text-primary shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring placeholder:text-text-placeholder mb-4 rounded-xl"
            />

            {/* Tag Display */}
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 p-4 bg-background-primary-default border border-separator-border mb-4 rounded-2xl">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 rounded-full bg-background-secondary-default py-1 ps-3 pe-1 text-caption-1-medium text-text-primary"
                  >
                    #{tag}
                    <Button type="button" size="xs" variant="ghost" iconOnly leadingIcon={RiCloseLine} aria-label={"Remove tag " + tag} onClick={() => handleRemoveTag(tag)} />
                  </span>
                ))}
              </div>
            )}

            {/* Popular tags */}
            <div className="border border-separator-border p-4 rounded-2xl">
              <p className="text-sm font-bold text-text-primary mb-3">Popular tags:</p>
              {loadingData ? (
                <div className="flex flex-wrap gap-2" aria-busy="true">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-28" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {popularTags.slice(0, 12).map(tag => (
                    <Button key={tag.id} type="button" size="xs" variant="secondary" onClick={() => handleAddTag(tag.name)}>
                      #{tag.name}
                      {tag.usageCount > 10 && <span className="ms-1 text-text-tertiary">({tag.usageCount})</span>}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions Footer - Only show if showSubmitButton is true */}
        {showSubmitButton && (
          <div className="border-t border-separator-border p-6">
            <div className={`flex flex-wrap justify-end gap-3`}>
              {mode === 'create' && onSaveDraft && (
                <Button type="button" variant="secondary" leadingIcon={RiSave3Line} disabled={isLoading} onClick={handleDraftSave}>
                  {isLoading ? "Saving Draft..." : "Save Draft"}
                </Button>
              )}
              <Button type="submit" variant="primary" leadingIcon={RiSendPlaneLine} disabled={isLoading}>
                {isLoading ? "Publishing..." : submitText}
              </Button>
            </div>
          </div>
        )}
      </form>
      
      {/* Validation Toast */}
      <ValidationToast
        title="Required Fields Missing"
        errors={validationErrors}
        isVisible={showValidationToast}
        onClose={() => setShowValidationToast(false)}
        autoHide={true}
        autoHideDelay={6000}
      />
    </div>
  );
}