/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { cx } from "@/utils/cx";

interface StatItem {
  label: string;
  value: string;
  color: string;
}

interface CommunityStatsProps {
  className?: string;
}

const COLORS = {
  members: "var(--color-brand-sky-strong)",
  discussions: "var(--color-brand-green-strong)",
  replies: "var(--color-brand-pink-strong)",
  views: "var(--color-brand-yellow-strong)",
  week: "var(--color-text-primary)",
};

function buildStats(members: string, discussions: string, replies: string, views: string, week: string): StatItem[] {
  return [
    { label: "Active Members", value: members, color: COLORS.members },
    { label: "Discussions", value: discussions, color: COLORS.discussions },
    { label: "Total Replies", value: replies, color: COLORS.replies },
    { label: "Total Views", value: views, color: COLORS.views },
    { label: "This Week", value: week, color: COLORS.week },
  ];
}

function toDate(raw: any): Date {
  if (typeof raw === "number") {
    return new Date(raw > 1000000000000 ? raw : raw * 1000);
  }
  return new Date(raw);
}

export default function CommunityStats({ className = "" }: CommunityStatsProps) {
  const [stats, setStats] = useState<StatItem[]>(buildStats("...", "...", "...", "...", "..."));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/discussions?limit=1000&sortBy=recent");
        const data = await response.json();
        let repliesData: any = { success: false, replies: [] };
        try {
          const repliesResponse = await fetch("/api/discussions/replies?limit=1000");
          if (repliesResponse.ok) {
            repliesData = await repliesResponse.json();
          }
        } catch (error) {
          console.log("Replies API not available, will use discussion data only");
        }
        if (data.success && data.discussions) {
          const discussions: any[] = data.discussions;
          const discussionAuthors = discussions.map((d: any) => d.authorId || d.author).filter(Boolean);
          const replyAuthors =
            repliesData.success && repliesData.replies
              ? repliesData.replies.map((r: any) => r.authorId || r.author).filter(Boolean)
              : [];
          const uniqueAuthors = new Set([...discussionAuthors, ...replyAuthors]);
          const totalReplies =
            repliesData.success && repliesData.replies
              ? repliesData.replies.length
              : discussions.reduce((sum: number, d: any) => sum + (d.replies || 0), 0);
          const totalViews = discussions.reduce((sum: number, d: any) => sum + (d.views || 0), 0);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          const recent = discussions.filter((d: any) => toDate(d.createdAt || d.lastActivity || d.updatedAt) > weekAgo).length;
          setStats(
            buildStats(String(uniqueAuthors.size), String(discussions.length), String(totalReplies), String(totalViews), String(recent))
          );
        } else {
          setStats(buildStats("1", "1", "10", "9", "0"));
        }
      } catch (error) {
        console.error("Error fetching community stats:", error);
        setStats(buildStats("1", "1", "10", "9", "0"));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className={cx("border-t border-separator-border", className)}>
      <div className="px-4 py-3">
        <h3 className="text-body-semibold text-text-primary">Community Stats</h3>
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 pb-3">
        {stats.map((stat, index) => {
          const span = index === stats.length - 1 && stats.length % 2 === 1;
          return (
            <div
              key={stat.label + "-" + index}
              className={cx(
                "rounded-xl border border-border-button-default bg-background-secondary-default p-3",
                span && "col-span-2",
                loading && "animate-pulse"
              )}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: stat.color }} />
                <span className="text-caption-1-regular text-text-secondary">{stat.label}</span>
              </div>
              <div
                className={cx(
                  "mt-1 text-title-3-semibold text-text-primary",
                  loading && "rounded bg-background-tertiary-default text-transparent"
                )}
              >
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
