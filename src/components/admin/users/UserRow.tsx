/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiDeleteBinLine, RiEditLine, RiTimeLine, RiUserLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { TableCell, TableRow } from "@/components/base/table/table";
import { formatDate, getInitials } from "@/utils/userHelpers";
import type { ActivityLevel, AdminUserData } from "./types";

interface UserRowProps {
  user: AdminUserData;
  index: number;
  isSelected: boolean;
  useApiData: boolean;
  activity: ActivityLevel;
  onToggleSelection: (userId: string) => void;
  onViewActivity: (userId: string) => void;
  onEditUser: (user: AdminUserData) => void;
  onDeleteUser: (user: AdminUserData) => void;
}

const ACTIVITY_COLORS: Record<string, ChipColor> = {
  High: "lime",
  Medium: "yellow",
  Low: "rose",
};

function UserRow({
  user,
  isSelected,
  useApiData,
  activity,
  onToggleSelection,
  onViewActivity,
  onEditUser,
  onDeleteUser,
}: UserRowProps) {
  const isAnonymous = user.authProvider === "anonymous";
  const displayName = isAnonymous ? "Anonymous User" : user.username;

  return (
    <TableRow id={user.id}>
      <TableCell>
        <div className="flex min-w-0 items-center gap-3">
          {useApiData && (
            <Checkbox
              slot={null}
              aria-label={`Select ${displayName}`}
              isSelected={isSelected}
              onChange={() => onToggleSelection(user.id)}
            />
          )}
          {isAnonymous ? (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default">
              <RiUserLine aria-hidden className="size-4 text-foreground-icon-secondary" />
            </span>
          ) : (
            <Avatar size="md" initials={getInitials(user.username)} />
          )}
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-body-medium text-text-primary">{displayName}</span>
              {isAnonymous && (
                <Chip variant="caption" color="neutral">
                  Anonymous
                </Chip>
              )}
              {user.hasNatalChart && (
                <Chip variant="caption" color="cyan">
                  Has Chart
                </Chip>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-caption-1-regular text-text-tertiary">
              <span>Joined {formatDate(user.createdAt)}</span>
              <span aria-hidden>•</span>
              <span>Last active {formatDate(user.lastActivity)}</span>
              {user.email && (
                <>
                  <span aria-hidden>•</span>
                  <span className="text-text-secondary">{user.email}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Chip variant="caption" color={ACTIVITY_COLORS[activity.level] ?? "neutral"}>
          {activity.level}
        </Chip>
      </TableCell>
      <TableCell>
        <span className="text-body-medium text-text-primary tabular-nums">{user.chartCount}</span>
      </TableCell>
      <TableCell>
        <span className="text-body-medium text-text-primary tabular-nums">{user.discussionCount}</span>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiTimeLine}
            aria-label={`View activity timeline for ${displayName}`}
            title="View Activity Timeline"
            onClick={() => onViewActivity(user.id)}
          />
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiEditLine}
            aria-label={`Edit ${displayName}`}
            title="Edit User"
            onClick={() => onEditUser(user)}
          />
          {useApiData && (
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={RiDeleteBinLine}
              aria-label={`Delete ${displayName}`}
              title="Delete User Account"
              className="text-text-error-primary"
              onClick={() => onDeleteUser(user)}
            />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function areEqual(prev: UserRowProps, next: UserRowProps) {
  return (
    prev.user === next.user &&
    prev.isSelected === next.isSelected &&
    prev.useApiData === next.useApiData &&
    prev.activity.level === next.activity.level &&
    prev.onToggleSelection === next.onToggleSelection &&
    prev.onViewActivity === next.onViewActivity &&
    prev.onEditUser === next.onEditUser &&
    prev.onDeleteUser === next.onDeleteUser
  );
}

export default memo(UserRow, areEqual);
