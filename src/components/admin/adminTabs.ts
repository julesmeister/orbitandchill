/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ComponentType } from "react";
import {
  RiArticleLine,
  RiCalendarEventLine,
  RiDashboardLine,
  RiFileList3Line,
  RiGroupLine,
  RiSearchEyeLine,
  RiSeedlingLine,
  RiSettings3Line,
  RiVipCrown2Line,
} from "@remixicon/react";

export type AdminIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export const ADMIN_TAB_IDS = [
  "overview",
  "users",
  "posts",
  "events",
  "seo",
  "premium",
  "settings",
  "seeding",
  "audit",
] as const;

export type AdminTabId = (typeof ADMIN_TAB_IDS)[number];

export interface AdminTabMeta {
  id: AdminTabId;
  label: string;
  description: string;
  icon: AdminIcon;
  group: "Monitor" | "Content" | "Platform";
}

export const ADMIN_TABS: AdminTabMeta[] = [
  { id: "overview", label: "Overview", description: "Platform health, growth and recent activity.", icon: RiDashboardLine, group: "Monitor" },
  { id: "users", label: "Users", description: "Accounts, roles and subscriptions.", icon: RiGroupLine, group: "Monitor" },
  { id: "audit", label: "Audit logs", description: "Every administrative action, searchable.", icon: RiFileList3Line, group: "Monitor" },
  { id: "posts", label: "Posts", description: "Blog posts, forum threads and categories.", icon: RiArticleLine, group: "Content" },
  { id: "events", label: "Events", description: "Astrological events and their engagement.", icon: RiCalendarEventLine, group: "Content" },
  { id: "seeding", label: "Data seeding", description: "AI-generated discussions, personas and replies.", icon: RiSeedlingLine, group: "Content" },
  { id: "seo", label: "SEO", description: "Sitemap, robots and search metadata.", icon: RiSearchEyeLine, group: "Platform" },
  { id: "premium", label: "Premium", description: "Premium features and who can use them.", icon: RiVipCrown2Line, group: "Platform" },
  { id: "settings", label: "Settings", description: "Site-wide configuration.", icon: RiSettings3Line, group: "Platform" },
];

export const ADMIN_TAB_GROUPS = ["Monitor", "Content", "Platform"] as const;

export function isAdminTabId(value: string | null | undefined): value is AdminTabId {
  return !!value && (ADMIN_TAB_IDS as readonly string[]).includes(value);
}

/**
 * Chunk loaders for every tab. Calling one early (on hover/focus) warms the
 * webpack module cache, so the matching next/dynamic panel renders instantly.
 */
export const ADMIN_TAB_LOADERS: Record<AdminTabId, () => Promise<unknown>> = {
  overview: () => import("./OverviewTab"),
  users: () => import("./UsersTab"),
  posts: () => import("./PostsTab"),
  events: () => import("./EventsTab"),
  seo: () => import("./SEOTab"),
  premium: () => import("./PremiumTab"),
  settings: () => import("./SettingsTab"),
  seeding: () => import("./SeedingTab"),
  audit: () => import("./AuditLogsTab"),
};

export function prefetchAdminTab(id: AdminTabId) {
  ADMIN_TAB_LOADERS[id]().catch(() => {});
}
