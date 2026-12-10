import React from "react";
import Link from "next/link";
import NavigationLink from "./NavigationLink";
import UserProfile from "./UserProfile";
import NotificationBell from "./NotificationBell";
import OrbitingLogo from "./OrbitingLogo";
import { BRAND } from "@/config/brand";
import { User } from "@/types/user";

interface DesktopNavProps {
  user: User | null;
  displayName: string;
  isAuthLoading: boolean;
  loadingLink: string | null;
  progressWidth: number;
  isActiveLink: (href: string) => boolean;
  onNavigate: (href: string) => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onHoverSound?: () => void;
  forceUpdate?: number;
}

const NAVIGATION_LINKS = [
  { href: "/guides", label: "Guides" },
  { href: "/chart", label: "Chart" },
  { href: "/astrocartography", label: "Astrocartography" },
  { href: "/horary", label: "Horary" },
  { href: "/electional", label: "Electional" },
  { href: "/discussions", label: "Discussions" },
  { href: "/blog", label: "Blog" },
];

const DesktopNav = React.memo(({
  user,
  displayName,
  isAuthLoading,
  loadingLink,
  progressWidth,
  isActiveLink,
  onNavigate,
  onGoogleSignIn,
  onSignOut,
  onHoverSound,
  forceUpdate = 0
}: DesktopNavProps) => {
  return (
    <div className="hidden lg:block">
      <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between px-6 xl:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center gap-3">
            <OrbitingLogo
              size="normal"
              className="text-text-primary transition-opacity group-hover:opacity-80"
            />
            <span className="whitespace-nowrap font-space-grotesk text-headline-semibold text-text-primary">
              {BRAND.name}
            </span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            {NAVIGATION_LINKS.map(({ href, label }) => (
              <NavigationLink
                key={href}
                href={href}
                isLoading={loadingLink === href}
                isActive={isActiveLink(href)}
                progressWidth={progressWidth}
                onNavigate={onNavigate}
                onHoverSound={onHoverSound}
              >
                {label}
              </NavigationLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 xl:gap-4">
          {user && <NotificationBell />}
          <UserProfile
            key={["desktop-profile", user?.id, forceUpdate].join("-")}
            user={user}
            isLoading={isAuthLoading}
            displayName={displayName}
            onGoogleSignIn={onGoogleSignIn}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </div>
  );
});

DesktopNav.displayName = "DesktopNav";

export default DesktopNav;
