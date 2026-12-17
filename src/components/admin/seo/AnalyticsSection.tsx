/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiExternalLinkLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { SEOPanel } from "./fields";
import type { SEOSectionProps } from "./types";

const QUICK_LINKS = [
  { href: "https://analytics.google.com", label: "Google Analytics" },
  { href: "https://search.google.com/search-console", label: "Search Console" },
  { href: "https://www.bing.com/webmasters", label: "Bing Webmaster" },
] as const;

function AnalyticsSection({ settings, update }: SEOSectionProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          label="Google Analytics 4 ID"
          value={settings.googleAnalyticsId}
          onChange={(v) => update("googleAnalyticsId", v)}
          placeholder="G-XXXXXXXXXX"
        />
        <Input
          label="Google Tag Manager ID"
          value={settings.googleTagManagerId}
          onChange={(v) => update("googleTagManagerId", v)}
          placeholder="GTM-XXXXXXX"
        />
        <Input
          label="Google Search Console"
          value={settings.googleSearchConsoleId}
          onChange={(v) => update("googleSearchConsoleId", v)}
          placeholder="Verification meta tag content"
        />
        <Input
          label="Bing Webmaster Tools"
          value={settings.bingWebmasterToolsId}
          onChange={(v) => update("bingWebmasterToolsId", v)}
          placeholder="Verification meta tag content"
        />
      </div>

      <SEOPanel title="Quick Links">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {QUICK_LINKS.map((link, index) => (
            <ButtonLink
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              variant={index === 0 ? "primary" : "secondary"}
              trailingIcon={RiExternalLinkLine}
            >
              {link.label}
            </ButtonLink>
          ))}
        </div>
      </SEOPanel>
    </div>
  );
}

export default memo(AnalyticsSection);
