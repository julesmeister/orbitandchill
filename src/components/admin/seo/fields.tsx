/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";
import { parseKeywords } from "./types";

export function SEOPanel({
  title,
  description,
  className,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cx("flex flex-col gap-4 rounded-2xl bg-background-secondary-default p-4 md:p-5", className)}>
      {(title || description) && (
        <div className="flex flex-col gap-0.5">
          {title && <h4 className="text-headline-medium text-text-primary">{title}</h4>}
          {description && <p className="text-body-regular text-text-secondary">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function OptionSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select
      label={label}
      className="w-full"
      selectedKey={value}
      onSelectionChange={(key) => key != null && onChange(String(key))}
    >
      {options.map((option) => (
        <SelectItem key={option.value} id={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </Select>
  );
}

/**
 * Comma-separated keyword field. It keeps the typed text locally so a
 * trailing ", " survives while the parsed list is pushed up on every change.
 */
export function KeywordsInput({
  label,
  keywords,
  onChange,
  hint,
}: {
  label: string;
  keywords: string[];
  onChange: (keywords: string[]) => void;
  hint?: ReactNode;
}) {
  const joined = keywords.join(", ");
  const [draft, setDraft] = useState(joined);

  useEffect(() => {
    setDraft((current) => (parseKeywords(current).join(", ") === joined ? current : joined));
  }, [joined]);

  return (
    <Input
      label={label}
      hint={hint}
      value={draft}
      placeholder="keyword1, keyword2, keyword3"
      onChange={(next) => {
        setDraft(next);
        onChange(parseKeywords(next));
      }}
    />
  );
}
