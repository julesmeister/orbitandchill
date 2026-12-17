/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import type { ComponentType } from "react";
import {
  RiBarChartBoxLine,
  RiMailLine,
  RiMailSendLine,
  RiSearchEyeLine,
  RiSettings3Line,
  RiShieldKeyholeLine,
} from "@remixicon/react";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Counter } from "@/components/base/badges/counter";
import { AdminSetting, CategoryInfo } from "@/types/adminSettings";
import SettingCard from "./SettingCard";

interface SettingsCategoryProps {
  category: string;
  settings: AdminSetting[];
  categoryInfo: CategoryInfo;
  isExpanded: boolean;
  editedSettings: Record<string, any>;
  showAdvanced: boolean;
  onToggle: () => void;
  onSettingChange: (key: string, value: any, type: string) => void;
  getSettingValue: (setting: AdminSetting) => any;
}

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>> = {
  newsletter: RiMailSendLine,
  seo: RiSearchEyeLine,
  analytics: RiBarChartBoxLine,
  general: RiSettings3Line,
  email: RiMailLine,
  security: RiShieldKeyholeLine,
};

export default function SettingsCategory({
  category,
  settings,
  categoryInfo,
  isExpanded,
  editedSettings,
  showAdvanced,
  onToggle,
  onSettingChange,
  getSettingValue,
}: SettingsCategoryProps) {
  return (
    <Accordion
      variant="separated"
      expandedKeys={isExpanded ? [category] : []}
      onExpandedChange={(keys) => {
        if (keys.has(category) !== isExpanded) onToggle();
      }}
    >
      <AccordionItem
        id={category}
        icon={CATEGORY_ICONS[category] ?? RiSettings3Line}
        className="rounded-3xl bg-background-primary-default shadow-none"
        title={
          <span className="flex items-center gap-2">
            {categoryInfo.name}
            <Counter>{settings.length}</Counter>
          </span>
        }
        description={categoryInfo.description}
      >
        {/* Settings only mount while their group is open. */}
        {isExpanded ? (
          <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
            {settings.map((setting) => (
              <SettingCard
                key={setting.key}
                setting={setting}
                value={getSettingValue(setting)}
                isEdited={Object.prototype.hasOwnProperty.call(editedSettings, setting.key)}
                showAdvanced={showAdvanced}
                onChange={onSettingChange}
              />
            ))}
          </div>
        ) : null}
      </AccordionItem>
    </Accordion>
  );
}
