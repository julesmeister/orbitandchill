"use client";
import React from "react";
import { RiBarChartBoxLine, RiFileTextLine, RiLayoutGridLine, RiSunLine } from "@remixicon/react";
import { Tabs, TabList, Tab } from "@/components/base/tabs/tabs";
import { ChartTab } from "../../store/chartStore";

interface ChartTabsProps {
  activeTab: ChartTab;
  onTabChange: (tab: ChartTab) => void;
}

const ChartTabs: React.FC<ChartTabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="mt-6 overflow-x-auto">
      <Tabs selectedKey={activeTab} onSelectionChange={(key) => onTabChange(String(key) as ChartTab)}>
        <TabList aria-label="Chart views">
          <Tab id="chart" icon={RiBarChartBoxLine}>
            Chart
          </Tab>
          <Tab id="interpretation" icon={RiFileTextLine}>
            Reading
          </Tab>
          <Tab id="transits" icon={RiSunLine}>
            Transits
          </Tab>
          <Tab id="matrix-destiny" icon={RiLayoutGridLine}>
            Matrix
          </Tab>
        </TabList>
      </Tabs>
    </div>
  );
};

export default ChartTabs;
