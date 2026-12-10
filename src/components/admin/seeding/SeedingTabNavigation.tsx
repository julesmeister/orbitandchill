/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import type { Key } from 'react-aria-components';
import { RiChat3Line, RiSparkling2Line } from '@remixicon/react';
import { Tab, TabList, Tabs } from '@/components/base/tabs/tabs';
import { SeedingTabNavigationProps } from '@/types/seeding';

const TAB_DESCRIPTIONS = {
  generation: 'Create new discussions by pasting content, processing it with AI, and generating forum discussions with replies.',
  management: 'Browse existing discussions and add AI-generated comments to enhance engagement and activity.',
} as const;

export default function SeedingTabNavigation({ activeTab, onTabChange }: SeedingTabNavigationProps) {
  const handleSelectionChange = (key: Key) => {
    if (key === 'generation' || key === 'management') onTabChange(key);
  };

  return (
    <div className="mb-6 flex flex-col gap-3">
      <Tabs selectedKey={activeTab} onSelectionChange={handleSelectionChange}>
        <TabList aria-label="Seeding sections">
          <Tab id="generation" icon={RiSparkling2Line}>Content Generation</Tab>
          <Tab id="management" icon={RiChat3Line}>Discussion Management</Tab>
        </TabList>
      </Tabs>
      <p className="text-body-2-regular text-text-secondary">{TAB_DESCRIPTIONS[activeTab]}</p>
    </div>
  );
}
