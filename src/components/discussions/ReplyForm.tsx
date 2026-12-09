import { ReplyFormState } from '../../types/threads';
import { useUserStore } from '../../store/userStore';
import { useUserAvatar } from '../../hooks/useUserAvatar';
import Image from 'next/image';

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
  
  // Use the same avatar pattern as DiscussionSidebar
  const { avatarSrc, initials } = useUserAvatar({
    author: displayName,
    preferredAvatar: user?.preferredAvatar,
    profilePictureUrl: user?.profilePictureUrl,
  });

  if (isLocked) return null;

  return (
    <section id="reply-form" className="bg-background-primary-default p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-title-3-semibold text-text-primary">
          {replyingTo ? `Reply to ${replyingToAuthor}` : 'Add Your Reply'}
        </h3>
        {replyingTo && (
          <button
            onClick={onCancel}
            className="rounded-xl p-2 text-text-primary transition-colors hover:bg-background-secondary-hover"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {replyingTo && (
        <div className="mb-4 rounded-xl border border-border-button-default p-3" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
          <div className="flex items-center space-x-3">
            <div className="flex size-6 items-center justify-center rounded-full bg-text-primary">
              <svg className="w-4 h-4 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </div>
            <span className="text-sm text-text-primary font-medium">Replying to {replyingToAuthor}</span>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="flex space-x-4">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-separator-border bg-background-secondary-default">
            {avatarSrc ? (
              <Image
                src={avatarSrc}
                alt={`${displayName}'s avatar`}
                width={48}
                height={48}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `<span class="text-text-primary font-bold text-sm">${initials}</span>`;
                  }
                }}
              />
            ) : (
              <span className="text-text-primary font-bold text-sm">
                {initials}
              </span>
            )}
          </div>
          <div className="flex-1">
            <textarea
              value={newReply}
              onChange={(e) => onReplyChange(e.target.value)}
              className="w-full resize-none rounded-2xl border border-border-button-default bg-background-primary-default p-4 text-body-regular text-text-primary shadow-xs outline-none placeholder:text-text-placeholder focus-visible:border-border-focus-ring focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              rows={6}
              placeholder={replyingTo ? `Reply to ${replyingToAuthor}...` : "Share your thoughts and insights..."}
            />
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-text-tertiary">
                Posting as: <span className="font-medium text-text-primary">{displayName}</span>
              </span>
              <div className="flex gap-2">
                {replyingTo && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-xl border border-border-button-default bg-background-primary-default px-5 py-2.5 text-body-medium text-text-primary shadow-xs transition-colors hover:bg-background-secondary-hover"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!newReply.trim() || isSubmitting}
                  className={`px-8 py-3 font-medium transition-all duration-300 border border-separator-border ${
                    !newReply.trim() || isSubmitting
                      ? 'bg-background-tertiary-default text-text-tertiary cursor-not-allowed'
                      : 'bg-accent-600 text-text-white hover:bg-accent-700'
                  } ${replyingTo ? 'border-l-0' : ''}`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <div className="w-1 h-1 bg-gray-400 animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-1 h-1 bg-gray-400 animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-1 h-1 bg-gray-400 animate-bounce"></div>
                      </div>
                      <span>Posting...</span>
                    </div>
                  ) : (
                    'Post Reply'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}