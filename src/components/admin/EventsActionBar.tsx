/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { SearchField } from '@/components/base/search-field/search-field';
import { Select, SelectItem } from '@/components/base/select/select';
import { FilterType, FilterSource } from '@/hooks/useFilterState';

interface EventsActionBarProps {
  // Form actions
  openCreateForm: () => void;

  // Selection actions
  selectedEvents: string[];
  handleBulkDelete: (selectedEvents: string[]) => Promise<void>;

  // Filter state
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedType: FilterType;
  setSelectedType: (type: FilterType) => void;
  selectedSource: FilterSource;
  setSelectedSource: (source: FilterSource) => void;
}

const TYPE_OPTIONS: ReadonlyArray<{ id: FilterType; label: string }> = [
  { id: 'all', label: 'All Types' },
  { id: 'benefic', label: 'Benefic' },
  { id: 'challenging', label: 'Challenging' },
  { id: 'neutral', label: 'Neutral' },
];

const SOURCE_OPTIONS: ReadonlyArray<{ id: FilterSource; label: string }> = [
  { id: 'all', label: 'All Sources' },
  { id: 'generated', label: 'Generated' },
  { id: 'manual', label: 'Manual' },
];

export default function EventsActionBar({
  openCreateForm,
  selectedEvents,
  handleBulkDelete,
  searchQuery,
  setSearchQuery,
  selectedType,
  setSelectedType,
  selectedSource,
  setSelectedSource
}: EventsActionBarProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" leadingIcon={RiAddLine} onClick={openCreateForm}>
          Create Event
        </Button>

        {selectedEvents.length > 0 && (
          <Button variant="danger" leadingIcon={RiDeleteBinLine} onClick={() => handleBulkDelete(selectedEvents)}>
            Delete ({selectedEvents.length})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchField
          aria-label="Search events"
          placeholder="Search events..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="w-full sm:w-64"
        />

        <Select
          aria-label="Filter by event type"
          selectedKey={selectedType}
          onSelectionChange={(key) => key != null && setSelectedType(key as FilterType)}
          triggerClassName="min-w-36"
        >
          {TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.id} id={option.id} textValue={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </Select>

        <Select
          aria-label="Filter by event source"
          selectedKey={selectedSource}
          onSelectionChange={(key) => key != null && setSelectedSource(key as FilterSource)}
          triggerClassName="min-w-36"
        >
          {SOURCE_OPTIONS.map((option) => (
            <SelectItem key={option.id} id={option.id} textValue={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );
}
