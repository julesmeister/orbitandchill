import React from "react";
import { RiSearchLine } from "@remixicon/react";
import NavigationLink from "./NavigationLink";

interface MobileNavProps {
  isOpen: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClose: () => void;
  loadingLink: string | null;
  progressWidth: number;
  isActiveLink: (href: string) => boolean;
  onNavigate: (href: string) => void;
  onHoverSound?: () => void;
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

const MobileNav = React.memo(({
  isOpen,
  searchQuery,
  onSearchChange,
  onClose,
  loadingLink,
  progressWidth,
  isActiveLink,
  onNavigate,
  onHoverSound
}: MobileNavProps) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-x-0 top-full z-50 border-b border-separator-border bg-background-full shadow-dropdown">
      <div className="border-b border-separator-border p-4">
        <div className="relative">
          <RiSearchLine
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-foreground-icon-secondary"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search"
            placeholder="Search..."
            className="h-10 w-full rounded-lg border border-separator-border bg-background-full pl-10 pr-4 text-body-regular text-text-primary placeholder:text-text-placeholder focus:outline-none focus-visible:border-border-focus-ring"
          />
        </div>
      </div>
      <nav aria-label="Mobile" className="flex flex-col gap-1 p-2">
        {NAVIGATION_LINKS.map(({ href, label }) => (
          <NavigationLink
            key={href}
            href={href}
            className="flex w-full px-3 py-3"
            isLoading={loadingLink === href}
            isActive={isActiveLink(href)}
            progressWidth={progressWidth}
            onNavigate={onNavigate}
            onHoverSound={onHoverSound}
            onClick={onClose}
          >
            {label}
          </NavigationLink>
        ))}
      </nav>
    </div>
  );
});

MobileNav.displayName = "MobileNav";

export default MobileNav;
