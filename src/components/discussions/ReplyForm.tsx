import { RiCloseLine, RiReplyLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Textarea } from "@/components/base/textarea/textarea";
import { ReplyFormState } from '../../types/threads';
import { useUserStore } from '../../store/userStore';
import DiscussionAvatar from "@/components/discussions/DiscussionAvatar";

interface ReplyFormProps {
  formState: ReplyFormState;
  onReplyChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isLocked: boolean;
  isSubmitting?: boolean;
}

export default function ReplyForm({
  formState,
  onReplyChange,
  onSubmit,
  onCancel,
  isLocked,
  isSubmitting = false
}: ReplyFormProps) {
  const { user } = useUserStore();
  const { newReply, replyingTo, replyingToAuthor } = formState;
  
  // Get user display info
  const displayName = user?.username || 'Anonymous User';
  
  if (isLocked) return null;

  return (
    <section id="reply-form" className="bg-background-primary-default p-5 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-title-3-semibold text-text-primary">
          {replyingTo ? `Reply to ${replyingToAuthor}` : 'Add Your Reply'}
        </h3>
        {replyingTo && (
          <Button
            variant="ghost"
            iconOnly
            leadingIcon={RiCloseLine}
            aria-label="Close"
            onClick={onCancel}
          />
        )}
      </div>

      {replyingTo && (
        <div className="mb-4 rounded-xl bg-background-secondary-default p-3">
          <div className="flex items-center gap-2">
            <RiReplyLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
            <span className="text-body-2-medium text-text-primary">Replying to {replyingToAuthor}</span>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="flex gap-3">
          <DiscussionAvatar author={displayName} preferredAvatar={user?.preferredAvatar} profilePictureUrl={user?.profilePictureUrl} className="size-10" />
          <div className="min-w-0 flex-1">
            <Textarea
              value={newReply}
              onChange={(v: string) => onReplyChange(v)}
              rows={6}
              placeholder={replyingTo ? `Reply to ${replyingToAuthor}...` : "Share your thoughts and insights..."}
              aria-label="Reply"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-body-2-regular text-text-tertiary">
                Posting as: <span className="text-body-2-medium text-text-primary">{displayName}</span>
              </span>
              <div className="flex gap-2">
                {replyingTo && (
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={onCancel}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={!newReply.trim() || isSubmitting}
                >
                  {isSubmitting ? "Posting..." : "Post Reply"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}