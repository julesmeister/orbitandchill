/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiExternalLinkLine, RiFileCodeLine, RiOrganizationChart } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { OptionSelect, SEOPanel } from "./fields";
import type { SEOSectionProps } from "./types";

const PRIORITIES = [
  { value: 1.0, label: "1.0 (Highest)" },
  { value: 0.9, label: "0.9" },
  { value: 0.8, label: "0.8 (High)" },
  { value: 0.7, label: "0.7" },
  { value: 0.6, label: "0.6" },
  { value: 0.5, label: "0.5 (Medium)" },
  { value: 0.4, label: "0.4" },
  { value: 0.3, label: "0.3" },
  { value: 0.2, label: "0.2" },
  { value: 0.1, label: "0.1 (Lowest)" },
] as const;

const CHANGE_FREQUENCIES = [
  { value: "always", label: "Always" },
  { value: "hourly", label: "Hourly" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "never", label: "Never" },
] as const;

interface TechnicalSEOSectionProps extends SEOSectionProps {
  onGenerateSitemap: () => void;
  onGenerateRobots: () => void;
}

function TechnicalSEOSection({ settings, update, onGenerateSitemap, onGenerateRobots }: TechnicalSEOSectionProps) {
  const sitemap = settings.sitemapSettings;

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Canonical Base URL"
        type="url"
        hint="Used for canonical URLs and absolute links"
        value={settings.canonicalBaseURL}
        onChange={(v) => update("canonicalBaseURL", v)}
        placeholder="https://your-domain.com"
      />

      <div className="flex flex-col gap-1">
        <Textarea
          label="Robots.txt Content"
          hint="Configure search engine crawler behavior"
          value={settings.robotsTxt}
          onChange={(v) => update("robotsTxt", v)}
          rows={8}
          placeholder={"User-agent: *\nAllow: /\nDisallow: /admin/"}
          fieldClassName="[&_textarea]:font-mono"
        />
        <div className="flex justify-end">
          <ButtonLink href="/robots.txt" target="_blank" variant="ghost" size="xs" trailingIcon={RiExternalLinkLine}>
            View Current
          </ButtonLink>
        </div>
      </div>

      <SEOPanel title="Sitemap Configuration">
        <Switch isSelected={sitemap.enabled} onChange={(selected) => update("sitemapSettings.enabled", selected)}>
          Enable XML Sitemap
        </Switch>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="Default Priority"
            className="w-full"
            selectedKey={String(sitemap.priority)}
            onSelectionChange={(key) => key != null && update("sitemapSettings.priority", parseFloat(String(key)))}
          >
            {PRIORITIES.map((option) => (
              <SelectItem key={option.value} id={String(option.value)}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
          <OptionSelect
            label="Change Frequency"
            options={CHANGE_FREQUENCIES}
            value={sitemap.changefreq}
            onChange={(v) => update("sitemapSettings.changefreq", v)}
          />
        </div>

        <div role="group" aria-labelledby="seo-sitemap-include" className="flex flex-col gap-2">
          <span id="seo-sitemap-include" className="text-body-medium text-text-primary">
            Include in Sitemap
          </span>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Checkbox isSelected={sitemap.includePosts} onChange={(selected) => update("sitemapSettings.includePosts", selected)}>
              Blog Posts
            </Checkbox>
            <Checkbox isSelected={sitemap.includeGuides} onChange={(selected) => update("sitemapSettings.includeGuides", selected)}>
              Guides
            </Checkbox>
            <Checkbox
              isSelected={sitemap.includeUserPages}
              onChange={(selected) => update("sitemapSettings.includeUserPages", selected)}
            >
              User Pages
            </Checkbox>
          </div>
        </div>
      </SEOPanel>

      <SEOPanel title="Generate Files">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Button variant="primary" leadingIcon={RiFileCodeLine} className="w-full" onClick={onGenerateRobots}>
            Generate robots.txt
          </Button>
          <Button variant="secondary" leadingIcon={RiOrganizationChart} className="w-full" onClick={onGenerateSitemap}>
            Generate sitemap.xml
          </Button>
        </div>
      </SEOPanel>
    </div>
  );
}

export default memo(TechnicalSEOSection);
