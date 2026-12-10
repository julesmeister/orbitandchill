/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiExternalLinkLine, RiOrganizationChart, RiTestTubeLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { SEOPanel } from "./fields";

const ANALYSIS = [
  { value: "85", label: "SEO Score" },
  { value: "24", label: "Indexed Pages" },
  { value: "156", label: "Backlinks" },
  { value: "3.2s", label: "Page Speed" },
] as const;

interface SEOToolsSectionProps {
  onGenerateSitemap: () => void;
  onTestStructuredData: () => void;
}

function SEOToolsSection({ onGenerateSitemap, onTestStructuredData }: SEOToolsSectionProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SEOPanel title="Sitemap Management" description="Generate and manage your XML sitemap for better search engine crawling.">
          <div className="flex flex-col gap-2">
            <Button variant="primary" leadingIcon={RiOrganizationChart} className="w-full" onClick={onGenerateSitemap}>
              Generate Sitemap
            </Button>
            <ButtonLink href="/sitemap.xml" target="_blank" variant="secondary" trailingIcon={RiExternalLinkLine} className="w-full">
              View Current Sitemap
            </ButtonLink>
          </div>
        </SEOPanel>

        <SEOPanel title="Schema Testing" description="Test your structured data with Google's Rich Results Test.">
          <div className="flex flex-col gap-2">
            <Button variant="primary" leadingIcon={RiTestTubeLine} className="w-full" onClick={onTestStructuredData}>
              Test Structured Data
            </Button>
            <ButtonLink
              href="https://search.google.com/test/rich-results"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              trailingIcon={RiExternalLinkLine}
              className="w-full"
            >
              Open Testing Tool
            </ButtonLink>
          </div>
        </SEOPanel>
      </div>

      <SEOPanel title="SEO Analysis">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {ANALYSIS.map((item) => (
            <div
              key={item.label}
              className="flex flex-col-reverse items-center gap-0.5 rounded-xl border border-border-button-default bg-background-primary-default p-4"
            >
              <dt className="text-body-2-regular text-text-secondary">{item.label}</dt>
              <dd className="text-title-2-semibold text-text-primary tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </SEOPanel>
    </div>
  );
}

export default memo(SEOToolsSection);
