/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { KeywordsInput } from "./fields";
import type { SEOSectionProps } from "./types";

function GlobalMetaSection({ settings, update }: SEOSectionProps) {
  return (
    <div className="flex flex-col gap-5">
      <Input label="Site Name" value={settings.siteName} onChange={(v) => update("siteName", v)} placeholder="Your site name" />
      <Input
        label="Default Title Template"
        hint="Use %s as placeholder for page-specific titles"
        value={settings.defaultTitle}
        onChange={(v) => update("defaultTitle", v)}
        placeholder="Default page title"
      />
      <Textarea
        label="Default Meta Description"
        hint={`${settings.defaultDescription.length}/160 characters`}
        value={settings.defaultDescription}
        onChange={(v) => update("defaultDescription", v)}
        rows={3}
        placeholder="Default meta description for pages"
      />
      <KeywordsInput label="Default Keywords" keywords={settings.defaultKeywords} onChange={(v) => update("defaultKeywords", v)} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input label="Twitter Handle" value={settings.twitterHandle} onChange={(v) => update("twitterHandle", v)} placeholder="@yourusername" />
        <Input label="Facebook App ID" value={settings.facebookAppId} onChange={(v) => update("facebookAppId", v)} placeholder="123456789" />
      </div>
    </div>
  );
}

export default memo(GlobalMetaSection);
