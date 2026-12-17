/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import type { Key } from 'react-aria-components';
import { RiChat1Line, RiFileTextLine, RiLightbulbLine, RiSendPlaneLine } from '@remixicon/react';
import { Button } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Textarea } from '@/components/base/textarea/textarea';
import { Callout, SeedingCard, SpinnerIcon } from './seedingUi';

interface ContentInputFormProps {
  pastedContent: string;
  onContentChange: (content: string) => void;
  onProcessComments?: (comments: string) => void;
}

const CONTENT_PLACEHOLDER = `Paste Reddit discussions or any content here...

Example:
Understanding Saturn Return

I'm 28 and hearing about Saturn return everywhere. Can someone explain what this means? I've been going through major life changes lately...

[More content can be pasted here]`;

const COMMENTS_PLACEHOLDER = `Paste individual Reddit comments here, one per line or separated by blank lines...

Example:
Saturn return hit me like a truck! Everything changed when I turned 28.

I'm going through this right now and it's been the most challenging but transformative time of my life.

My therapist explained that Saturn return is like a cosmic reality check where you have to face who you really are.

Can confirm - lost my job, ended a toxic relationship, and moved cities all during my Saturn return. Best thing that ever happened to me though!`;

const CONTENT_TIPS = [
  'Paste entire Reddit threads or individual posts',
  'Separate multiple discussions with double line breaks',
  'Include titles, content, and comments if available',
  'AI will automatically reorganize and rephrase',
];

const COMMENT_FEATURES = [
  'AI will rephrase each comment to make it unique',
  'Random personas will be assigned to each comment',
  'Comments will be organized as replies to a discussion',
  'Perfect for quick reply generation',
];

const ContentInputForm: React.FC<ContentInputFormProps> = ({
  pastedContent,
  onContentChange,
  onProcessComments,
}) => {
  const [commentsMode, setCommentsMode] = React.useState(false);
  const [commentsText, setCommentsText] = React.useState('');
  const [processingComments, setProcessingComments] = React.useState(false);
  const handleProcessComments = async () => {
    if (onProcessComments && commentsText.trim()) {
      setProcessingComments(true);
      try {
        await onProcessComments(commentsText);
      } finally {
        setProcessingComments(false);
      }
    }
  };

  const handleModeChange = (keys: Set<Key>) => {
    const [key] = keys;
    if (key !== undefined) setCommentsMode(key === 'comments');
  };

  return (
    <SeedingCard
      title="Content Input"
      icon={RiFileTextLine}
      actions={
        onProcessComments && (
          <SegmentedControl
            aria-label="Input mode"
            selectedKeys={[commentsMode ? 'comments' : 'full']}
            onSelectionChange={handleModeChange}
          >
            <SegmentedControlItem id="full">Full Content</SegmentedControlItem>
            <SegmentedControlItem id="comments">Comments Only</SegmentedControlItem>
          </SegmentedControl>
        )
      }
      bodyClassName="flex flex-col gap-4"
    >
      {!commentsMode ? (
        <>
          <Textarea
            label="Reddit Content"
            value={pastedContent}
            onChange={onContentChange}
            placeholder={CONTENT_PLACEHOLDER}
            rows={12}
            resize="none"
            hint={`Character count: ${pastedContent.length}`}
          />
          <Callout tone="neutral" icon={RiLightbulbLine} title="Tips">
            <ul className="flex list-disc flex-col gap-1 ps-5">
              {CONTENT_TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </Callout>
        </>
      ) : (
        <>
          <Textarea
            label="Reddit Comments"
            value={commentsText}
            onChange={setCommentsText}
            placeholder={COMMENTS_PLACEHOLDER}
            rows={12}
            resize="none"
            hint={`Character count: ${commentsText.length}`}
          />

          <Callout tone="success" icon={RiChat1Line} title="Comments Mode Features">
            <ul className="flex list-disc flex-col gap-1 ps-5">
              {COMMENT_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </Callout>

          <div>
            <Button
              variant="primary"
              leadingIcon={processingComments ? SpinnerIcon : RiSendPlaneLine}
              onClick={handleProcessComments}
              disabled={!commentsText.trim() || processingComments}
              aria-busy={processingComments || undefined}
            >
              {processingComments ? 'Processing...' : 'Process Comments'}
            </Button>
          </div>
        </>
      )}
    </SeedingCard>
  );
};

export default ContentInputForm;
