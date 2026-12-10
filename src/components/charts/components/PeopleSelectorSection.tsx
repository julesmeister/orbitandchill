/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { Suspense } from 'react';
import { RiGroupLine } from '@remixicon/react';
import { Person } from '../../../types/people';
import PeopleSelector from '../../people/PeopleSelector';
import type { UsePeopleAPIReturn } from '@/hooks/usePeopleAPI';

interface PeopleSelectorSectionProps {
  peopleApi: UsePeopleAPIReturn;
  selectedPersonId?: string;
  onPersonSelect: (person: Person | null) => void;
  onSharedChartSelect: (chart: any) => void;
  onAddNew: () => void;
  onDropdownToggle?: (isOpen: boolean) => void;
}

export default function PeopleSelectorSection({
  peopleApi,
  selectedPersonId,
  onPersonSelect,
  onSharedChartSelect,
  onAddNew,
  onDropdownToggle
}: PeopleSelectorSectionProps) {
  return (
    <div className="p-4 overflow-visible">
      <div className="mb-3 flex items-center gap-2">
        <RiGroupLine aria-hidden="true" className="size-5 text-foreground-icon-secondary" />
        <h4 className="text-body-medium text-text-primary">Generate Chart For</h4>
      </div>

      <Suspense fallback={
        <div className="border border-separator-border rounded-lg p-3 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-background-tertiary-default rounded-full"></div>
              <div>
                <div className="h-4 bg-background-tertiary-default rounded w-24 mb-1"></div>
                <div className="h-3 bg-background-tertiary-default rounded w-16"></div>
              </div>
            </div>
            <div className="w-4 h-4 bg-background-tertiary-default rounded"></div>
          </div>
        </div>
      }>
        <PeopleSelector
          onPersonSelect={onPersonSelect}
          onSharedChartSelect={onSharedChartSelect}
          onAddNew={onAddNew}
          onDropdownToggle={onDropdownToggle}
          className="w-full"
          peopleApi={peopleApi}
          selectedPersonId={selectedPersonId}
        />
      </Suspense>
    </div>
  );
}