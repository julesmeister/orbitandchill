/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { AstrologicalEvent } from '../../store/eventsStore';
import { DailyAspect } from '../../hooks/useDailyAspects';
import ScoreTooltip from '../reusable/ScoreTooltip';
import { CHIP_COLORS } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";

interface AspectItemProps {
  aspect: DailyAspect;
  aspectIndex: number;
  day: Date;
}

export default function AspectItem({ aspect, aspectIndex, day }: AspectItemProps) {
  // Create a mock event for the aspect to use with ScoreTooltip
  const aspectAsEvent: AstrologicalEvent = {
    id: `aspect-${day.getTime()}-${aspectIndex}`,
    userId: '', // Mock events don't need real userId
    title: `${aspect.planets} ${aspect.aspect}`,
    description: `${aspect.interpretation} (${aspect.strength} exactness, ${aspect.significance} aspect)`,
    date: day.toISOString().split('T')[0],
    time: aspect.exactTime,
    score: aspect.type === 'harmonious' ? 7 : aspect.type === 'challenging' ? 3 : 5,
    type: aspect.type === 'harmonious' ? 'benefic' : aspect.type === 'challenging' ? 'challenging' : 'neutral',
    isBookmarked: false,
    isGenerated: true,
    aspects: [`${aspect.planets} ${aspect.aspect}`],
    planetaryPositions: [`${aspect.planets} in ${aspect.aspect} aspect at ${aspect.exactDegree}° (${aspect.strength} exactness)`],
    timeWindow: {
      startTime: aspect.exactTime,
      endTime: aspect.exactTime,
      duration: aspect.applying ? 'Applying (forming)' : 'Separating (past)'
    },
    createdAt: ''
  };

  return (
    <div key={`aspect-${aspectIndex}`} className="mt-2">
      <ScoreTooltip 
        event={aspectAsEvent} 
        position="right" 
        simplified={true} 
        onToggleBookmark={undefined}
      >
        <div className={cx("w-full rounded-lg p-2 text-start", CHIP_COLORS[aspect.type === "harmonious" ? "lime" : aspect.type === "challenging" ? "rose" : "blue"])}>
          <div className="text-caption-1-semibold">{aspect.planets} {aspect.aspect}</div>
          <div className="text-caption-1-regular">Exact: {aspect.exactTime} · {aspect.applying ? "Applying" : "Separating"}</div>
          <div className="text-caption-1-regular">{aspect.strength} · {aspect.significance}</div>
        </div>
      </ScoreTooltip>
    </div>
  );
}