/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiAddLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { KeywordsInput, SEOPanel } from "./fields";
import type { PageSEOSettings, SEOSectionProps, UpdateSEOSetting } from "./types";

const PageSettingsCard = memo(function PageSettingsCard({
  path,
  page,
  update,
}: {
  path: string;
  page: PageSEOSettings;
  update: UpdateSEOSetting;
}) {
  const base = `pageSettings.${path}`;

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border-button-default bg-background-primary-default p-4 md:p-5">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-headline-medium text-text-primary">Page: {path === "/" ? "Homepage" : path}</h4>
        <Chip variant="caption" color="soft" className="font-mono" dir="ltr">
          {path}
        </Chip>
      </div>

      <Input
        label="Page Title"
        hint={`${page.title.length}/60 characters`}
        value={page.title}
        onChange={(v) => update(`${base}.title`, v)}
        placeholder="Page title"
      />
      <Textarea
        label="Meta Description"
        hint={`${page.description.length}/160 characters`}
        value={page.description}
        onChange={(v) => update(`${base}.description`, v)}
        rows={3}
        placeholder="Page meta description"
      />
      <KeywordsInput
        label="Keywords"
        hint={`${page.keywords.length} keywords`}
        keywords={page.keywords}
        onChange={(v) => update(`${base}.keywords`, v)}
      />

      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
        <Input
          label="Open Graph Image"
          value={page.ogImage}
          onChange={(v) => update(`${base}.ogImage`, v)}
          placeholder="/images/og-page.jpg"
        />
        <div className="flex h-9 items-center">
          <Checkbox isSelected={page.noindex} onChange={(selected) => update(`${base}.noindex`, selected)}>
            No Index
          </Checkbox>
        </div>
        <div className="flex h-9 items-center">
          <Checkbox isSelected={page.nofollow} onChange={(selected) => update(`${base}.nofollow`, selected)}>
            No Follow
          </Checkbox>
        </div>
      </div>
    </section>
  );
});

function PageSettingsSection({ settings, update }: SEOSectionProps) {
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(settings.pageSettings).map(([path, page]) => (
        <PageSettingsCard key={path} path={path} page={page} update={update} />
      ))}

      <SEOPanel title="Add New Page SEO">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input aria-label="New page path" placeholder="/new-page-path" className="flex-1" />
          <Button variant="primary" leadingIcon={RiAddLine}>
            Add Page
          </Button>
        </div>
      </SEOPanel>
    </div>
  );
}

export default memo(PageSettingsSection);
