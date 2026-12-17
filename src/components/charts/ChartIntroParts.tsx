"use client";
import Link from "next/link";
import { RiArrowRightLine, RiBookOpenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

const FEATURES = [
  {
    title: "Planetary Positions",
    description: "Discover where the planets were at your exact moment of birth",
    color: "var(--color-brand-lavender)",
    icon: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z",
  },
  {
    title: "House System",
    description: "Explore the 12 houses that shape different areas of your life",
    color: "var(--color-brand-sky)",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    title: "Aspects & Energy",
    description: "Understand the unique energy patterns in your cosmic design",
    color: "var(--color-brand-yellow)",
    icon: "M13 10V3L4 14h7v7l9-11h-7z",
  },
];

const HELP_LINKS = [
  {
    href: "/faq",
    label: "View FAQs",
    icon: "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    href: "/learning-center",
    label: "Learning Center",
    icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
  },
  {
    href: "/contact",
    label: "Contact Support",
    icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  },
];

export function ChartFeatureGrid() {
  return (
    <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-3">
      {FEATURES.map((feature) => (
        <div
          key={feature.title}
          className="rounded-2xl border border-border-button-default p-8"
          style={{ backgroundColor: feature.color }}
        >
          <div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-xl bg-text-primary">
            <svg aria-hidden="true" className="size-6 text-text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
            </svg>
          </div>
          <h3 className="mb-3 text-body-semibold text-text-primary">{feature.title}</h3>
          <p className="text-body-2-regular text-text-secondary">{feature.description}</p>
        </div>
      ))}
    </div>
  );
}

export function ChartIntroActions({ onCreate, onLearn }: { onCreate: () => void; onLearn: () => void }) {
  return (
    <div className="mb-12 flex flex-col justify-center gap-3 sm:flex-row">
      <Button variant="primary" trailingIcon={RiArrowRightLine} onClick={onCreate}>
        Create Your Chart
      </Button>
      <Button variant="secondary" leadingIcon={RiBookOpenLine} onClick={onLearn}>
        Learn About Charts
      </Button>
    </div>
  );
}

export function ChartHelpLinks() {
  return (
    <div className="border-t border-separator-border pt-8">
      <p className="mb-6 text-body-2-regular text-text-tertiary">Not sure where to start?</p>
      <div className="flex flex-wrap justify-center gap-8">
        {HELP_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-2 text-body-medium text-text-primary transition-colors hover:text-text-secondary"
          >
            <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={link.icon} />
            </svg>
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
