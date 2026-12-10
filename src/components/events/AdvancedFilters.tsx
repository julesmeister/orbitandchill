/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiInformationLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ADVANCED_FILTERS } from "./config/filterConfigs";
import type { FilterCounts } from "./utils/calendarUtils";

interface AdvancedFiltersProps {
  getAdvancedFilterState: (key: string) => string;
  setAdvancedFilterState: (key: string, value: string) => void;
  filterCounts: FilterCounts;
}

const countKeys: Record<string, Record<string, keyof FilterCounts>> = {
  mercuryFilter: { direct: "mercuryDirect" },
  moonPhaseFilter: { waxing: "moonWaxing", new: "moonNew", full: "moonFull", waning: "moonWaning" },
  dignityFilter: { exalted: "dignityExalted", no_debility: "dignityNoDebility" },
  maleficFilter: { no_mars_saturn: "maleficAvoid", soft_aspects: "maleficSoft" },
  scoreFilter: { "8_plus": "score8Plus", "6_plus": "score6Plus" },
  electionalFilter: { ready: "electionalReady", benefics_angular: "electionalAngular" },
  jupiterSectorFilter: { current_favored: "jupiterFavored", avoid_saturn: "jupiterAvoidSaturn" },
  magicFormulaFilter: { sun_jupiter_pluto: "magicFormulaFull", jupiter_pluto: "magicFormulaPartial" },
  voidMoonFilter: { avoid_void: "voidMoonAvoid", allow_declination: "voidMoonDeclination" },
  ingressFilter: { three_week_window: "ingressThreeWeek", exact_ingress: "ingressExact" },
  economicCycleFilter: { expansion_phase: "economicExpansion", consolidation_phase: "economicConsolidation" },
};

export default function AdvancedFilters({ getAdvancedFilterState, setAdvancedFilterState, filterCounts }: AdvancedFiltersProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {ADVANCED_FILTERS.map((filter) => {
        const label = filter.key === "electionalFilter" ? "Electional" : filter.label.replace("✨ ", "");
        return (
          <div key={filter.key} className="min-w-0">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-body-2-medium text-text-secondary">{label}</span>
              <TooltipTrigger delay={300}>
                <Button variant="ghost" size="xs" iconOnly leadingIcon={RiInformationLine} aria-label={`About ${label}`} />
                <Tooltip>{filter.tooltip}</Tooltip>
              </TooltipTrigger>
            </div>
            <Select aria-label={label} className="w-full" selectedKey={getAdvancedFilterState(filter.key)} onSelectionChange={(key) => { if (key !== null) setAdvancedFilterState(filter.key, String(key)); }}>
              {filter.options.map((option) => {
                const countKey = countKeys[filter.key]?.[option.value];
                return <SelectItem key={option.value} id={option.value}>{option.label}{countKey ? ` (${filterCounts[countKey]})` : ""}</SelectItem>;
              })}
            </Select>
          </div>
        );
      })}
    </div>
  );
}
