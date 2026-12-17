/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { RiArrowRightLine, RiErrorWarningLine, RiShieldKeyholeLine } from "@remixicon/react";
import { useAdminStore } from "@/store/adminStore";
import { useUserStore } from "@/store/userStore";
import { BRAND } from "@/config/brand";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Spinner } from "@/components/base/spinner/spinner";

const MASTER_ADMIN_EMAIL = "orbitandchill@gmail.com";

function getInitials(name?: string) {
  return (name || "?")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminLogin() {
  const { checkCurrentUserAdmin, isAuthenticated, authLoading } = useAdminStore(
    useShallow((s) => ({
      checkCurrentUserAdmin: s.checkCurrentUserAdmin,
      isAuthenticated: s.isAuthenticated,
      authLoading: s.authLoading,
    })),
  );

  const user = useUserStore((s) => s.user);
  const [error, setError] = useState("");
  const [checkingUserAdmin, setCheckingUserAdmin] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      setCheckingUserAdmin(true);
      try {
        await checkCurrentUserAdmin();
      } catch (error) {
        console.error("Error checking admin status:", error);
      } finally {
        setCheckingUserAdmin(false);
      }
    };

    if (user && user.email && !isAuthenticated) {
      checkAdmin();
    } else {
      setCheckingUserAdmin(false);
    }
  }, [user, isAuthenticated, checkCurrentUserAdmin]);

  const handleAccessAdmin = async () => {
    if (!user?.email) {
      setError("Please sign in with Google first");
      return;
    }

    const success = await checkCurrentUserAdmin();
    if (!success) {
      setError("Admin access denied. You do not have admin privileges.");
    }
  };

  const isAdminCandidate =
    !!user?.email && (user.email === MASTER_ADMIN_EMAIL || user.role === "admin" || user.role === "moderator");
  const roleLabel =
    user?.email === MASTER_ADMIN_EMAIL
      ? "Master admin"
      : user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : "Admin";

  if (checkingUserAdmin || authLoading) {
    return (
      <div className="flex min-h-[70dvh] items-center justify-center px-4">
        <div
          role="status"
          className="flex items-center gap-3 rounded-full border border-border-button-default bg-background-primary-default px-4 py-2"
        >
          <Spinner size="sm" aria-hidden />
          <span className="text-body-medium text-text-secondary">Checking admin access…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-16">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-6 sm:p-8">
        <div className="flex flex-col gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl border border-border-button-default bg-background-secondary-default">
            <RiShieldKeyholeLine aria-hidden className="size-5 text-foreground-icon-primary" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-title-3-semibold text-text-primary">Admin access</h1>
            <p className="text-body-regular text-text-secondary">
              Manage content, users and settings for {BRAND.name}.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-border-error-default bg-background-secondary-default p-3"
          >
            <RiErrorWarningLine aria-hidden className="mt-0.5 size-4 shrink-0 text-text-error-primary" />
            <p className="text-body-medium text-text-error-primary">{error}</p>
          </div>
        )}

        {user ? (
          <div className="flex items-center gap-3 rounded-xl border border-separator-border bg-background-secondary-default p-3">
            <Avatar size="lg" src={user.profilePictureUrl} alt="" initials={getInitials(user.username)} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-medium text-text-primary">{user.username}</p>
              <p className="truncate text-caption-1-medium text-text-tertiary">
                {user.email ? `${user.email} · ` : ""}
                {isAdminCandidate ? roleLabel : "No admin privileges"}
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-separator-border bg-background-secondary-default p-3 text-body-regular text-text-secondary">
            You are not signed in. Sign in with the Google account that has admin privileges.
          </p>
        )}

        {isAdminCandidate ? (
          <Button
            variant="primary"
            trailingIcon={RiArrowRightLine}
            onClick={handleAccessAdmin}
            disabled={authLoading}
            className="w-full"
          >
            {authLoading ? "Accessing…" : "Open admin dashboard"}
          </Button>
        ) : (
          <p className="text-caption-1-medium text-text-tertiary">
            Only accounts with an admin or moderator role can open the dashboard.
          </p>
        )}
      </div>
    </div>
  );
}
