/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { PremiumFiltersProps } from "@/types/premium";

function FilterSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-body-medium text-text-secondary">{label}</span>
      <Select
        aria-label={label}
        className="min-w-36"
        selectedKey={value}
        onSelectionChange={(key) => key != null && onChange(String(key))}
      >
        {options.map((option) => (
          <SelectItem key={option.value} id={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

export default function PremiumFilters({
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  activeSection,
  setActiveSection,
  categoryOptions,
  statusOptions,
  sectionTabs,
  onToggleAll,
}: PremiumFiltersProps) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
      <div className="overflow-x-auto">
        <SegmentedControl
          aria-label="Feature section"
          selectedKeys={[activeSection]}
          onSelectionChange={(keys) => {
            const [key] = keys;
            if (key != null) setActiveSection(String(key));
          }}
        >
          {sectionTabs.map((section) => (
            <SegmentedControlItem key={section} id={section}>
              {section}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <FilterSelect label="Category" options={categoryOptions} value={filterCategory} onChange={setFilterCategory} />
          <FilterSelect label="Status" options={statusOptions} value={filterStatus} onChange={setFilterStatus} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div role="group" aria-label="Enable all features" className="flex items-center gap-1.5">
            <span className="text-body-medium text-text-secondary">Enable</span>
            <Button variant="secondary" size="small" onClick={() => onToggleAll("isEnabled", true)}>
              All
            </Button>
            <Button variant="secondary" size="small" onClick={() => onToggleAll("isEnabled", false)}>
              None
            </Button>
          </div>
          <div role="group" aria-label="Mark all features premium" className="flex items-center gap-1.5">
            <span className="text-body-medium text-text-secondary">Premium</span>
            <Button variant="secondary" size="small" onClick={() => onToggleAll("isPremium", true)}>
              All
            </Button>
            <Button variant="secondary" size="small" onClick={() => onToggleAll("isPremium", false)}>
              None
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
