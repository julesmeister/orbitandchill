/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useMemo } from "react";
import { Input } from "@/components/base/input/input";
import { OptionSelect, SEOPanel } from "./fields";
import type { SEOSectionProps } from "./types";

const ORGANIZATION_TYPES = [
  { value: "Organization", label: "Organization" },
  { value: "Corporation", label: "Corporation" },
  { value: "LocalBusiness", label: "Local Business" },
  { value: "ProfessionalService", label: "Professional Service" },
  { value: "WebSite", label: "Website" },
] as const;

const COUNTRIES = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "AU", label: "Australia" },
  { value: "DE", label: "Germany" },
  { value: "FR", label: "France" },
  { value: "ES", label: "Spain" },
  { value: "IT", label: "Italy" },
  { value: "JP", label: "Japan" },
  { value: "CN", label: "China" },
] as const;

function SchemaSection({ settings, update }: SEOSectionProps) {
  const address = settings.organizationAddress;

  const preview = useMemo(
    () => `{
  "@context": "https://schema.org",
  "@type": "${settings.organizationType}",
  "name": "${settings.organizationName}",
  "email": "${settings.organizationEmail}",
  "telephone": "${settings.organizationPhone}",
  "logo": "${settings.canonicalBaseURL}${settings.organizationLogo}",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "${address.streetAddress}",
    "addressLocality": "${address.addressLocality}",
    "addressRegion": "${address.addressRegion}",
    "postalCode": "${address.postalCode}",
    "addressCountry": "${address.addressCountry}"
  }
}`,
    [
      settings.organizationType,
      settings.organizationName,
      settings.organizationEmail,
      settings.organizationPhone,
      settings.canonicalBaseURL,
      settings.organizationLogo,
      address,
    ],
  );

  return (
    <div className="flex flex-col gap-5">
      <OptionSelect
        label="Organization Type"
        options={ORGANIZATION_TYPES}
        value={settings.organizationType}
        onChange={(v) => update("organizationType", v)}
      />
      <Input
        label="Organization Name"
        value={settings.organizationName}
        onChange={(v) => update("organizationName", v)}
        placeholder="Your organization name"
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Input
          label="Organization Logo URL"
          value={settings.organizationLogo}
          onChange={(v) => update("organizationLogo", v)}
          placeholder="/images/logo.png"
        />
        <Input
          label="Organization Email"
          type="email"
          value={settings.organizationEmail}
          onChange={(v) => update("organizationEmail", v)}
          placeholder="contact@example.com"
        />
      </div>
      <Input
        label="Organization Phone"
        type="tel"
        value={settings.organizationPhone}
        onChange={(v) => update("organizationPhone", v)}
        placeholder="+1-555-123-4567"
      />

      <SEOPanel title="Organization Address">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Street Address"
            value={address.streetAddress}
            onChange={(v) => update("organizationAddress.streetAddress", v)}
            placeholder="123 Main Street"
          />
          <Input
            label="City"
            value={address.addressLocality}
            onChange={(v) => update("organizationAddress.addressLocality", v)}
            placeholder="New York"
          />
          <Input
            label="State/Region"
            value={address.addressRegion}
            onChange={(v) => update("organizationAddress.addressRegion", v)}
            placeholder="NY"
          />
          <Input
            label="Postal Code"
            value={address.postalCode}
            onChange={(v) => update("organizationAddress.postalCode", v)}
            placeholder="10001"
          />
        </div>
        <OptionSelect
          label="Country"
          options={COUNTRIES}
          value={address.addressCountry}
          onChange={(v) => update("organizationAddress.addressCountry", v)}
        />
      </SEOPanel>

      <SEOPanel title="Schema.org Preview">
        <pre
          dir="ltr"
          className="overflow-x-auto rounded-xl border border-border-button-default bg-background-primary-default p-4 font-mono text-caption-1-regular text-text-primary"
        >
          {preview}
        </pre>
      </SEOPanel>
    </div>
  );
}

export default memo(SchemaSection);
