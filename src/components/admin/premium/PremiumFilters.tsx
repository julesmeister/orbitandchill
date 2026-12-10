/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import AdminDropdown from '@/components/reusable/AdminDropdown';
import { PremiumFiltersProps } from '@/types/premium';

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
  onToggleAll
}: PremiumFiltersProps) {
  return (
    <div className="bg-background-primary-default border border-separator-border">
      <div className="p-4">
        {/* Section Tabs */}
        <div className="flex gap-0 border border-separator-border mb-4 overflow-x-auto">
          {sectionTabs.map((section, index) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`relative group px-3 py-2 font-medium text-xs transition-all duration-300 whitespace-nowrap overflow-hidden ${
                activeSection === section
                  ? 'bg-text-primary text-text-white'
                  : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
              } ${index < sectionTabs.length - 1 ? 'border-r border-separator-border' : ''}`}
            >
              {/* Slide animation for inactive tabs */}
              {activeSection !== section && (
                <div className="absolute inset-0 bg-text-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
              )}
              <span className="relative z-10">{section}</span>
            </button>
          ))}
        </div>
        
        {/* Filters and Bulk Actions Row */}
        <div className="flex items-center justify-between gap-4 text-sm">
          {/* Left: Filters */}
          <div className="flex flex-wrap items-center gap-6">
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <span className=" text-xs text-text-primary font-medium">Category:</span>
              <AdminDropdown
                options={categoryOptions}
                value={filterCategory}
                onChange={setFilterCategory}
                className="w-32 text-xs"
              />
            </div>
            
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className=" text-xs text-text-primary font-medium">Status:</span>
              <AdminDropdown
                options={statusOptions}
                value={filterStatus}
                onChange={setFilterStatus}
                className="w-32 text-xs"
              />
            </div>
          </div>
          
          {/* Right: Bulk Actions */}
          <div className="flex items-center gap-4">
            {/* Enable/Disable All */}
            <div className="flex items-center gap-1">
              <span className=" text-xs text-text-primary font-medium">Enable:</span>
              <Button
                variant="primary"
                size="small"
                onClick={() => onToggleAll('isEnabled', true)}
              >
                All
              </Button>
              <Button
                variant="danger"
                size="small"
                onClick={() => onToggleAll('isEnabled', false)}
              >
                None
              </Button>
            </div>
            
            {/* Premium All/None */}
            <div className="flex items-center gap-1">
              <span className=" text-xs text-text-primary font-medium">Premium:</span>
              <Button
                variant="primary"
                size="small"
                onClick={() => onToggleAll('isPremium', true)}
              >
                All
              </Button>
              <Button
                variant="primary"
                size="small"
                onClick={() => onToggleAll('isPremium', false)}
              >
                None
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}