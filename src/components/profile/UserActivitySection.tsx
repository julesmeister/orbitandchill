/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import {
  RiBarChartLine, RiBookmarkLine, RiChat3Line, RiEyeLine, RiFileListLine,
  RiFlashlightLine, RiLoginBoxLine, RiReplyLine, RiSettings3Line,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { formatRelativeTime } from "@/utils/dateFormatting";

interface UserActivity {
  id: string;
  activityType: string;
  entityType?: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string | number;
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

const activityIcons: Record<string, typeof RiBarChartLine> = {
  chart_generated: RiBarChartLine,
  chart_viewed: RiEyeLine,
  discussion_created: RiChat3Line,
  discussion_viewed: RiEyeLine,
  reply_created: RiReplyLine,
  event_bookmarked: RiBookmarkLine,
  user_login: RiLoginBoxLine,
  settings_changed: RiSettings3Line,
  page_view: RiFileListLine,
};

export default function UserActivitySection({ userId }: { userId: string }) {
  const [recentActivities, setRecentActivities] = useState<UserActivity[]>([]);
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserActivity = async () => {
      setIsLoading(true);
      setError(null);
      setSummary(null);
      try {
        const summaryResponse = await fetch(`/api/users/activity?userId=${userId}&summary=true`);
        if (summaryResponse.ok) {
          const summaryData = await summaryResponse.json();
          setSummary(summaryData.data);
        }
        const activitiesResponse = await fetch(`/api/users/activity?userId=${userId}&limit=10`);
        if (!activitiesResponse.ok) throw new Error("Failed to load activity");
        const activitiesData = await activitiesResponse.json();
        setRecentActivities(activitiesData.data.activities || []);
      } catch (error) {
        console.error("Error fetching user activity:", error);
        setRecentActivities([]);
        setError("Unable to load activity. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    if (userId) fetchUserActivity();
  }, [userId]);

  if (isLoading) {
    return <p className="p-6 text-body-2-regular text-text-secondary" aria-live="polite">Loading activity timeline...</p>;
  }

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-2-regular text-text-secondary">Platform usage and interaction timeline</p>
        {recentActivities.length > 5 && (
          <Button variant="secondary" size="small" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : "Show All"}
          </Button>
        )}
      </div>
      {summary && (
        <section>
          <h3 className="mb-3 text-headline-medium text-text-primary">Activity Summary</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Chart actions", value: summary.chartActivities },
              { label: "Discussion actions", value: summary.discussionActivities },
              { label: "Event actions", value: summary.eventActivities },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border-button-default bg-background-secondary-default p-4">
                <p className="text-title-3-semibold text-text-primary">{item.value}</p>
                <p className="text-caption-1-medium text-text-secondary">{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {error ? (
        <p role="alert" className="rounded-xl border border-border-error-default bg-background-tertiary-error p-4 text-body-2-regular text-text-error-primary">{error}</p>
      ) : recentActivities.length === 0 ? (
        <div className="rounded-2xl bg-background-secondary-default p-8 text-center">
          <RiFlashlightLine aria-hidden="true" className="mx-auto mb-3 size-6 text-foreground-icon-secondary" />
          <h3 className="text-headline-medium text-text-primary">No activity yet</h3>
          <p className="mt-1 text-body-2-regular text-text-secondary">Start using the platform to see your activity timeline here.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border-button-default divide-y divide-separator-border">
          {(showAll ? recentActivities : recentActivities.slice(0, 5)).map((activity) => {
            const Icon = activityIcons[activity.activityType] || RiFileListLine;
            return (
              <div key={activity.id} className="flex items-start gap-3 p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default">
                  <Icon aria-hidden="true" className="size-5 text-foreground-icon-secondary" />
                </div>
                <div className="min-w-0">
                  <p className="text-body-medium text-text-primary">{activity.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Chip color="soft" variant="caption">{(activity.activityType || "unknown").replace(/_/g, " ")}</Chip>
                    <span className="text-caption-1-regular text-text-secondary">{formatRelativeTime(activity.createdAt)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {summary?.lastActivity && (
        <p className="text-body-2-regular text-text-secondary">
          Last activity: <span className="text-text-primary">{new Date(summary.lastActivity).toLocaleDateString()} at {new Date(summary.lastActivity).toLocaleTimeString()}</span>
        </p>
      )}
    </div>
  );
}
