/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { RiArrowLeftLine, RiEarthLine } from "@remixicon/react";
import { useRouter } from 'next/navigation';
import { Person } from '../../../types/people';

interface AstrocartographyHeaderProps {
  currentPerson: Person | null;
  hasAstroData: boolean;
  isCalculating: boolean;
  visibleLineTypes: {
    MC: boolean;
    IC: boolean;
    AC: boolean;
    DC: boolean;
  };
  onToggleLineType: (lineType: 'MC' | 'IC' | 'AC' | 'DC') => void;
}

export default function AstrocartographyHeader({
  currentPerson,
  hasAstroData,
  isCalculating,
  visibleLineTypes,
  onToggleLineType
}: AstrocartographyHeaderProps) {
  const router = useRouter();

  return (
    <header className="px-6 pb-2 pt-5 md:px-12 lg:px-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default">
              <RiEarthLine aria-hidden="true" className="size-5 text-foreground-icon-secondary" />
            </div>
            <div className="min-w-0">
              <h1 className="text-title-1-semibold text-text-primary">Astrocartography Explorer</h1>
              <p className="text-body-2-regular text-text-secondary">
                Explore how your birth chart connects to places around the world.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentPerson && (
              <span className="rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium text-text-secondary">
                Viewing: <bdi>{currentPerson.name}</bdi>
              </span>
            )}
            <Button variant="secondary" size="small" leadingIcon={RiArrowLeftLine} onClick={() => router.push('/chart')}>
              {currentPerson ? 'Back to chart' : 'Choose a person'}
            </Button>
          </div>
        </div>
        {(hasAstroData || isCalculating) && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Line types">
            <span className="text-body-2-medium text-text-secondary">Line types</span>
            {Object.entries(visibleLineTypes).map(([lineType, isVisible]) => (
              <Button
                variant={isVisible ? "primary" : "secondary"}
                size="small"
                key={lineType}
                aria-pressed={isVisible}
                onClick={() => onToggleLineType(lineType as 'MC' | 'IC' | 'AC' | 'DC')}
              >
                {lineType} {lineType === 'MC' ? '(Career)' : lineType === 'IC' ? '(Home)' : lineType === 'AC' ? '(Identity)' : '(Relationships)'}
              </Button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}