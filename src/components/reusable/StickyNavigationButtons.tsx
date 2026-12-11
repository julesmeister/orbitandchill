/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import { Focusable } from "react-aria-components";
import { RiArrowDownSLine, RiArrowUpSLine, RiCalendarEventLine, RiSparklingLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useDirection } from "@/components/foundations/direction/direction";
import { homepageSections } from "@/config/sectionConfigs";
import { cx } from "@/utils/cx";

interface StickyNavigationButtonsProps {
  className?: string;
}

const navigationSections = [
  ...homepageSections.map(({ id, sectionId, title }) => ({ id, sectionId, title, icon: RiSparklingLine })),
  { id: "astrological-events", sectionId: "astrological-events-section", title: "Celestial Events", icon: RiCalendarEventLine },
];

export default function StickyNavigationButtons({ className }: StickyNavigationButtonsProps) {
  const [showButtons, setShowButtons] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const direction = useDirection();

  useEffect(() => {
    const updatePosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const scrollableHeight = Math.max(0, scrollHeight - clientHeight);
      setShowButtons(scrollTop > 100);
      setIsAtBottom(scrollTop + clientHeight >= scrollHeight - 50);
      setProgress(scrollableHeight ? Math.min(100, Math.max(0, Math.round((scrollTop / scrollableHeight) * 100))) : 0);

      const current = navigationSections.find((section) => {
        const rect = document.getElementById(section.sectionId)?.getBoundingClientRect();
        return rect && rect.top <= 200 && rect.bottom >= 200;
      });
      setActiveSection(current?.id ?? null);
    };

    const observer = new ResizeObserver(updatePosition);
    observer.observe(document.documentElement);
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);
    updatePosition();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, []);

  const scrollBehavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  if (!showButtons) return null;

  const placement = direction === "rtl" ? "right" : "left";

  return (
    <nav
      aria-label="Home page navigation"
      className={cx("fixed end-4 top-1/2 z-50 flex -translate-y-1/2 flex-col items-center gap-1 rounded-2xl border border-border-button-default bg-background-primary-default p-1.5 shadow-dropdown sm:end-6", className)}
    >
      <TooltipTrigger delay={300}>
        <Focusable>
          <Button variant="ghost" iconOnly leadingIcon={RiArrowUpSLine} aria-label="Scroll to top" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })} />
        </Focusable>
        <Tooltip placement={placement}>Scroll to top</Tooltip>
      </TooltipTrigger>

      <div aria-hidden="true" className="h-px w-full bg-separator-border" />

      {navigationSections.map((section) => (
        <TooltipTrigger key={section.id} delay={300}>
          <Focusable>
            <Button
              variant={activeSection === section.id ? "secondary" : "ghost"}
              iconOnly
              leadingIcon={section.icon}
              aria-label={`Go to ${section.title}`}
              aria-current={activeSection === section.id ? "location" : undefined}
              onClick={() => document.getElementById(section.sectionId)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" })}
            />
          </Focusable>
          <Tooltip placement={placement}>{section.title}</Tooltip>
        </TooltipTrigger>
      ))}

      <div aria-hidden="true" className="h-px w-full bg-separator-border" />

      <TooltipTrigger delay={300}>
        <Focusable>
          <Button variant="ghost" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Scroll to bottom" onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })} disabled={isAtBottom} />
        </Focusable>
        <Tooltip placement={placement}>Scroll to bottom</Tooltip>
      </TooltipTrigger>

      <ProgressBar aria-label="Page scroll progress" value={progress} size="sm" className="w-full px-1 pb-1" />
    </nav>
  );
}
