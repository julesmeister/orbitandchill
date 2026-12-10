/* eslint-disable @typescript-eslint/no-unused-vars */
import { memo, useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import {
  RiBookmarkLine,
  RiBookmark3Line,
  RiCalendarEventLine,
  RiChat3Line,
  RiChatNewLine,
  RiClipboardLine,
  RiCompass3Line,
  RiEditLine,
  RiEyeLine,
  RiFileList3Line,
  RiFileTextLine,
  RiLoginBoxLine,
  RiLogoutBoxRLine,
  RiPieChartLine,
  RiReplyLine,
  RiSearchLine,
  RiSettings3Line,
  RiShareForwardLine,
  RiSparklingLine,
  RiStarLine,
  RiThumbUpLine,
  RiUserAddLine,
  RiVipCrownLine,
} from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { Select, SelectItem } from '@/components/base/select/select';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { toast } from '@/components/base/toast/toast';
import { ScrollFade, useScrollFade } from '@/components/foundations/scroll-fade/scroll-fade';
import { cx } from '@/utils/cx';
import { formatFullTimestamp } from '@/utils/dateFormatting';

interface UserActivity {
  id: string;
  activityType?: string;
  activity_type?: string;  // Support both camelCase and snake_case
  entityType?: string;
  entity_type?: string;
  entityId?: string;
  entity_id?: string;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  ip_address?: string;
  userAgent?: string;
  user_agent?: string;
  sessionId?: string;
  session_id?: string;
  pageUrl?: string;
  page_url?: string;
  referrer?: string;
  createdAt?: string;
  created_at?: string;    // Support both camelCase and snake_case
}

interface ActivitySummary {
  totalActivities: number;
  chartActivities: number;
  discussionActivities: number;
  eventActivities: number;
  lastActivity?: string;
  mostActiveDay?: string;
  activityByType: Record<string, number>;
}

interface UserActivityTimelineProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const ACTIVITY_ICONS: Record<string, IconComponent> = {
  chart_generated: RiPieChartLine,
  chart_viewed: RiEyeLine,
  chart_shared: RiShareForwardLine,
  discussion_created: RiChatNewLine,
  discussion_viewed: RiEyeLine,
  discussion_replied: RiReplyLine,
  discussion_voted: RiThumbUpLine,
  reply_created: RiChat3Line,
  reply_voted: RiStarLine,
  event_created: RiCalendarEventLine,
  event_bookmarked: RiBookmarkLine,
  event_unbookmarked: RiBookmark3Line,
  user_login: RiLoginBoxLine,
  user_logout: RiLogoutBoxRLine,
  user_registered: RiUserAddLine,
  user_updated: RiEditLine,
  settings_changed: RiSettings3Line,
  page_view: RiFileTextLine,
  navigation: RiCompass3Line,
  search_performed: RiSearchLine,
  premium_activated: RiVipCrownLine,
  premium_feature_used: RiSparklingLine
};

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'charts', label: 'Charts' },
  { id: 'discussions', label: 'Discussions' },
  { id: 'events', label: 'Events' },
  { id: 'user', label: 'User' },
] as const;

// Helpers to handle both camelCase and snake_case field names
const getActivityType = (activity: UserActivity): string => activity.activityType || activity.activity_type || '';
const getCreatedAt = (activity: UserActivity): string => activity.createdAt || activity.created_at || '';

function getActivityTone(activityType: string) {
  if (!activityType) return 'text-chart-4-active';
  if (activityType.includes('chart')) return 'text-chart-4-active';
  if (activityType.includes('discussion') || activityType.includes('reply')) return 'text-chart-2-active';
  if (activityType.includes('event')) return 'text-chart-3-active';
  if (activityType.includes('user')) return 'text-chart-8-active';
  if (activityType.includes('premium')) return 'text-foreground-icon-primary';
  return 'text-chart-4-active';
}

const ActivityRow = memo(function ActivityRow({ activity }: { activity: UserActivity }) {
  const activityType = getActivityType(activity);
  const createdAt = getCreatedAt(activity);
  const Icon = ACTIVITY_ICONS[activityType] ?? RiFileList3Line;
  return (
    <li className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-background-secondary-hover">
      <span
        className={cx(
          'flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-secondary-default',
          getActivityTone(activityType)
        )}
      >
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-body-2-medium text-text-primary">{activity.description}</p>
          <p className="shrink-0 text-caption-1-regular text-text-tertiary">
            {createdAt ? formatFullTimestamp(createdAt) : 'No date'}
          </p>
        </div>
        <Chip variant="caption" color="soft" className="self-start capitalize">
          {activityType?.replace(/_/g, ' ') || 'Unknown'}
        </Chip>
      </div>
    </li>
  );
});

export default function UserActivityTimeline({ userId, isOpen, onClose }: UserActivityTimelineProps) {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [showSummary, setShowSummary] = useState(true);
  const fade = useScrollFade();

  // Fetch user activity data
  const fetchUserActivity = async () => {
    setIsLoading(true);
    try {
      // Fetch summary
      const summaryResponse = await fetch(`/api/users/activity?userId=${userId}&summary=true`);
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        setSummary(summaryData.data);
      }

      // Fetch activities
      const activitiesResponse = await fetch(`/api/users/activity?userId=${userId}&limit=50`);
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData.data.activities || []);
      } else {
        toast.error('Failed to fetch user activity');
      }
    } catch (error) {
      console.error('Error fetching user activity:', error);
      toast.error('Failed to fetch user activity');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserActivity();
    }
  }, [isOpen, userId]);

  const filteredActivities = useMemo(() => {
    if (filter === 'all') return activities;
    return activities.filter((activity) => {
      const activityType = getActivityType(activity);
      if (!activityType) return false;
      switch (filter) {
        case 'charts':
          return activityType.includes('chart');
        case 'discussions':
          return activityType.includes('discussion') || activityType.includes('reply');
        case 'events':
          return activityType.includes('event');
        case 'user':
          return activityType.includes('user') || activityType.includes('settings');
        default:
          return true;
      }
    });
  }, [activities, filter]);

  if (!isOpen) return null;

  return (
    <div className="flex h-full flex-col bg-background-primary-default">
      <div className="border-b border-separator-border bg-background-secondary-default px-4 py-3">
        <h3 className="truncate text-body-2-semibold text-text-primary">User ID: {userId}</h3>
      </div>

      {showSummary && summary && (
        <div className="flex flex-col gap-2 border-b border-separator-border px-4 py-3">
          <div className="flex items-center justify-between">
            <h4 className="text-caption-1-semibold text-text-secondary">Summary</h4>
            <Button variant="ghost" size="xs" onClick={() => setShowSummary(!showSummary)}>
              Hide
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            <div className="flex flex-col-reverse items-center gap-0.5 rounded-xl bg-background-secondary-default p-3">
              <dt className="text-caption-1-medium text-text-tertiary">Total</dt>
              <dd className="text-headline-medium text-text-primary tabular-nums">{summary.totalActivities}</dd>
            </div>
            <div className="flex flex-col-reverse items-center gap-0.5 rounded-xl bg-background-secondary-default p-3">
              <dt className="text-caption-1-medium text-text-tertiary">Charts</dt>
              <dd className="text-headline-medium text-text-primary tabular-nums">{summary.chartActivities}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-separator-border px-4 py-2">
        <Select
          aria-label="Filter activities"
          size="sm"
          selectedKey={filter}
          onSelectionChange={(key) => key != null && setFilter(String(key))}
        >
          {FILTER_OPTIONS.map((option) => (
            <SelectItem key={option.id} id={option.id} textValue={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
        <span className="ms-auto text-caption-1-regular text-text-tertiary">{filteredActivities.length} items</span>
      </div>

      <div className="relative min-h-0 flex-1">
        <div onScroll={fade.onScroll} className="h-full overflow-y-auto">
          {isLoading ? (
            <ul aria-busy="true" className="flex flex-col gap-3 p-4">
              {Array.from({ length: 3 }, (_, index) => (
                <li key={index} className="flex items-center gap-3">
                  <Skeleton className="size-8 shrink-0" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton shape="text" className="h-3.5 w-3/4" />
                    <Skeleton shape="text" className="h-3 w-1/2" />
                  </div>
                </li>
              ))}
            </ul>
          ) : filteredActivities.length === 0 ? (
            <div className="flex flex-col items-center gap-1 p-6 text-center">
              <RiClipboardLine aria-hidden className="size-8 text-foreground-icon-tertiary" />
              <h4 className="mt-1 text-body-2-semibold text-text-primary">No activities</h4>
              <p className="text-caption-1-regular text-text-secondary">No activities found for this filter.</p>
            </div>
          ) : (
            <ul className="divide-y divide-separator-border">
              {filteredActivities.slice(0, 20).map((activity) => (
                <ActivityRow key={activity.id} activity={activity} />
              ))}
            </ul>
          )}
        </div>
        <ScrollFade progress={fade.progress} surfaceClassName="from-background-primary-default" />
      </div>
    </div>
  );
}
