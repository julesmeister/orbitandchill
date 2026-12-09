"use client";
import React, { useMemo, useState } from "react";
import type { ComponentType } from "react";
import { useRouter } from "next/navigation";
import {
  RiArrowDownSLine,
  RiBarChartBoxLine,
  RiCalendarLine,
  RiEqualizerLine,
  RiGoogleFill,
  RiLogoutBoxRLine,
  RiQuestionLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiUserLine,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import {
  Dropdown,
  DropdownDivider,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { User } from "@/types/user";
import { getAvatarByIdentifier } from "@/utils/avatarUtils";
import { getUserInitials } from "@/utils/usernameGenerator";
import { cx } from "@/utils/cx";

interface UserProfileProps {
  user: User | null;
  isLoading: boolean;
  displayName: string;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  isMobile?: boolean;
  onHoverSound?: () => void;
}

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
type MenuLink = { label: string; href: string; icon: IconType };

const MASTER_ADMIN_EMAILS = ["orbitandchill@gmail.com", "orbitchill@gmail.com"];
const MASTER_ADMIN_USER_IDS = ["113425479876942125321"];

function MenuRow({ icon: Icon, label }: { icon: IconType; label: string }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <Icon aria-hidden="true" className="size-5 shrink-0 text-foreground-icon-secondary" />
      <span className="truncate text-body-medium text-text-primary">{label}</span>
    </span>
  );
}

const UserProfile = ({
  user,
  isLoading,
  displayName,
  onGoogleSignIn,
  onSignOut,
  isMobile = false
}: UserProfileProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const userInitials = getUserInitials(displayName);
  const isAnonymousUser = user?.authProvider === "anonymous";
  const avatarSrc = user?.preferredAvatar || user?.profilePictureUrl || getAvatarByIdentifier(displayName);

  const links = useMemo(() => {
    const items: MenuLink[] = [
      { label: "My Profile", href: "/" + (user?.username || "profile"), icon: RiUserLine },
      { label: "My Charts", href: "/chart", icon: RiBarChartBoxLine },
      { label: "Generate", href: "/generate", icon: RiEqualizerLine },
      { label: "Electional Astrology", href: "/electional", icon: RiCalendarLine },
      { label: "Horary Astrology", href: "/horary", icon: RiQuestionLine },
      { label: "Settings", href: "/settings", icon: RiSettings3Line },
    ];
    return items;
  }, [user?.username]);

  const isAdmin = useMemo(() => {
    const email = user?.email || "";
    const id = user?.id || "";
    const byRole = user?.role === "admin" || user?.role === "moderator";
    const byEmail = email !== "" && MASTER_ADMIN_EMAILS.includes(email);
    const byId = id !== "" && MASTER_ADMIN_USER_IDS.includes(id);
    const byName = user?.username === "Orbit Chill" && user?.authProvider === "google";
    return byRole || byEmail || byId || byName;
  }, [user?.role, user?.email, user?.id, user?.username, user?.authProvider]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const signInOrOut = () => {
    setOpen(false);
    if (isAnonymousUser) {
      if (!isLoading) onGoogleSignIn();
    } else {
      onSignOut();
    }
  };

  const authLabel = isAnonymousUser ? (isLoading ? "Signing in..." : "Sign in with Google") : "Sign Out";
  const authIcon: IconType = isAnonymousUser ? RiGoogleFill : RiLogoutBoxRLine;

  const popover = (
    <DropdownPopover aria-label={"User menu for " + displayName} placement="bottom end">
      <div className="flex items-center gap-2 px-2 pt-1">
        <Avatar size="md" src={avatarSrc} alt={displayName} initials={userInitials} />
        <div className="min-w-0">
          <div className="truncate text-body-semibold text-text-primary">{displayName}</div>
          <div className="text-caption-1-regular text-text-tertiary">
            {isAnonymousUser ? "Anonymous session" : "Signed in with Google"}
          </div>
        </div>
      </div>
      <DropdownDivider />
      <DropdownGroup>
        {links.map((link) => (
          <DropdownItem key={link.href} onSelect={() => go(link.href)}>
            <MenuRow icon={link.icon} label={link.label} />
          </DropdownItem>
        ))}
        {isAdmin && (
          <DropdownItem key="admin" onSelect={() => go("/admin")}>
            <MenuRow icon={RiShieldCheckLine} label="Admin Dashboard" />
          </DropdownItem>
        )}
      </DropdownGroup>
      <DropdownDivider />
      <DropdownGroup>
        <DropdownItem onSelect={signInOrOut}>
          <MenuRow icon={authIcon} label={authLabel} />
        </DropdownItem>
      </DropdownGroup>
    </DropdownPopover>
  );

  const triggerClass = "flex items-center gap-2 rounded-xl p-1 outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring";

  if (isMobile) {
    return (
      <Dropdown isOpen={open} onOpenChange={setOpen}>
        <DropdownTrigger aria-label={"User menu for " + displayName} className={triggerClass}>
          <Avatar size="md" src={avatarSrc} alt={displayName} initials={userInitials} />
          <RiArrowDownSLine
            aria-hidden="true"
            className={cx("size-4 text-foreground-icon-secondary transition-transform duration-200", open && "rotate-180")}
          />
        </DropdownTrigger>
        {popover}
      </Dropdown>
    );
  }

  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger aria-label={"User menu for " + displayName} className={triggerClass}>
        <span className="hidden text-end xl:block">
          <span className="block text-caption-1-regular text-text-tertiary">Welcome</span>
          <span className="block text-body-medium text-text-primary">{displayName}</span>
        </span>
        <Avatar size="lg" src={avatarSrc} alt={"Profile picture for " + displayName} initials={userInitials} />
        <RiArrowDownSLine
          aria-hidden="true"
          className={cx("size-4 text-foreground-icon-secondary transition-transform duration-200", open && "rotate-180")}
        />
      </DropdownTrigger>
      {popover}
    </Dropdown>
  );
};

export default UserProfile;
