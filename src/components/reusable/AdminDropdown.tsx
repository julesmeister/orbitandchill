"use client";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";

type Option = string | { value: string; label: string };

interface AdminDropdownProps {
  options: string[] | Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  label?: string;
  /** Used as the accessible name when there is no label. */
  placeholder?: string;
  /** Accepted for old SynapsasDropdown call sites. BoardUI Select has one look. */
  variant?: string;
  disabled?: boolean;
}

export default function AdminDropdown({ options, value, onChange, className = "", label, placeholder, disabled = false }: AdminDropdownProps) {
  const items = (options as Option[]).map((option) => {
    const optionValue = typeof option === "string" ? option : option.value;
    const optionLabel = typeof option === "string" ? option : option.label;
    return { id: optionValue, label: optionLabel };
  });

  return (
    <div className={cx("flex items-center gap-2", className)}>
      {label && <span className="shrink-0 text-body-medium text-text-secondary">{label}</span>}
      <Select
        aria-label={label ?? placeholder ?? "Select option"}
        className="w-full min-w-36"
        selectedKey={value}
        isDisabled={disabled}
        onSelectionChange={(key) => {
          if (key !== null && key !== undefined) onChange(String(key));
        }}
      >
        {items.map((item) => (
          <SelectItem key={item.id} id={item.id}>
            {item.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}