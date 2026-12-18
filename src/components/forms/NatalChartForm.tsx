/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { Time } from "@internationalized/date";
import { RiCheckLine, RiMapPinLine, RiSparklingLine, RiUserAddLine, RiUserLine } from "@remixicon/react";
import { ComboBox, ComboBoxItem } from "@/components/base/combobox/combobox";
import { Input } from "@/components/base/input/input";
import { TimeField } from "@/components/base/time-field/time-field";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { CloseButton } from "@/components/base/buttons/close-button";
import { AlertDialog } from "@/components/base/modal/modal";
import { ME_TAB, NEW_TAB } from "@/lib/home-form/tabs";
import type { PersonTab } from "@/lib/home-form/tabs";
import { useFormData } from "@/hooks/dataHooks/useFormData";
import { useLocationSearch } from "@/hooks/useLocationSearch";
import { useUserStore } from "@/store/userStore";
import type { Person } from "@/types/people";
import DateInput, { isValidBirthDate } from "./DateInput";
import PersonModeFields from "./PersonModeFields";
import SubmitButton from "./SubmitButton";

export interface NatalChartFormData {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  locationOfBirth: string;
  coordinates: { lat: string; lon: string };
}

interface NatalChartFormProps {
  onSubmit?: (formData: NatalChartFormData) => void;
  submitText?: string;
  showSubmitButton?: boolean;
  mode?: "user" | "person";
  editingPerson?: Person | null;
  onPersonSaved?: (person: Person) => void;
  isSubmitting?: boolean;
}

function parseBirthTime(value: string): Time | null {
  const parts = value.split(":");
  if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) return null;
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return new Time(hour, minute);
}

const fieldClassName = "bg-background-secondary-default data-[invalid]:bg-background-tertiary-error data-[disabled]:bg-input-disabled-background";

const NatalChartForm = ({
  onSubmit,
  submitText = "Save Birth Data",
  showSubmitButton = true,
  mode = "user",
  editingPerson = null,
  onPersonSaved,
  isSubmitting = false,
}: NatalChartFormProps) => {
  const { hasStoredData } = useUserStore();
  const {
    formData, relationship, notes, isDefault, isSaving, isFormValid, submitError, subject,
    activeTab, personTabs, activePersonName,
    handleInputChange, handleRelationshipChange, handleNotesChange,
    handleIsDefaultChange, handleTabChange, removeSavedPerson, handleSubmit,
  } = useFormData({ mode, editingPerson, onPersonSaved, onSubmit });
  const isSavedPerson = mode === "user" && activePersonName !== null;
  const [pendingRemoval, setPendingRemoval] = useState<PersonTab | null>(null);
  const tabScrollRef = useRef<HTMLDivElement>(null);

  // Keep the open tab visible in the scrollable strip (horizontal only; never scrolls the page).
  useEffect(() => {
    const strip = tabScrollRef.current;
    const tab = strip?.querySelector<HTMLElement>("[data-pill-selected]");
    if (!strip || !tab) return;
    const box = strip.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    if (rect.left < box.left) strip.scrollLeft -= box.left - rect.left + 8;
    else if (rect.right > box.right) strip.scrollLeft += rect.right - box.right + 8;
  }, [activeTab, personTabs.length]);

  const forSomeoneElse = mode === "person" || subject === "other";
  const selectedLocation = useRef("");
  useEffect(() => {
    if (formData.coordinates.lat && formData.coordinates.lon) {
      selectedLocation.current = formData.locationOfBirth;
    }
  }, [formData.coordinates.lat, formData.coordinates.lon, formData.locationOfBirth]);

  const locationSearch = useLocationSearch((location) => {
    selectedLocation.current = location.display_name;
    handleInputChange("locationOfBirth", location.display_name);
    handleInputChange("coordinates", { lat: location.lat, lon: location.lon });
  }, formData.locationOfBirth);

  // Switching tabs swaps the form contents; keep the place field in step.
  useEffect(() => {
    selectedLocation.current = formData.coordinates.lat ? formData.locationOfBirth : "";
    locationSearch.setLocationQuery(formData.locationOfBirth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const birthTime = parseBirthTime(formData.timeOfBirth);

  return (
    <div className="w-full max-w-lg">
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-semibold text-text-secondary">
          <RiSparklingLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
          {forSomeoneElse ? "BIRTH DETAILS" : "YOUR COSMIC BLUEPRINT"}
        </div>
        <h2 className="text-title-1-semibold text-text-primary">
          {mode === "person" ? editingPerson ? `Edit ${editingPerson.name || "Person"}` : "Add a person" : isSavedPerson ? `${activePersonName}'s chart` : subject === "other" ? "Create a chart for someone" : "Create your natal chart"}
        </h2>
        <p className="mt-2 text-body-regular text-text-secondary">
          {isSavedPerson ? "Update their birth details or open their chart." : forSomeoneElse ? "Enter their birth details to explore their chart. They will be added to your people." : "Your birth details map the sky at the moment you arrived."}
        </p>
        {mode === "user" && subject === "self" && hasStoredData && (
          <p className="mt-3 inline-flex items-center gap-2 text-body-2-medium text-text-secondary">
            <RiCheckLine aria-hidden="true" className="size-4 text-accent-600" />
            Your birth details are saved when you generate your chart
          </p>
        )}
      </div>
      {mode === "user" && (
        <div ref={tabScrollRef} className="-mx-1 mb-5 overflow-x-auto overscroll-x-contain px-1 py-1">
          <PillTabList aria-label="Who is this chart for?" className="min-w-max">
            <PillTab variant="gray" icon={RiUserAddLine} isSelected={activeTab === NEW_TAB} onSelect={() => handleTabChange(NEW_TAB)}>
              Someone else
            </PillTab>
            <PillTab variant="gray" icon={RiUserLine} isSelected={activeTab === ME_TAB} onSelect={() => handleTabChange(ME_TAB)}>
              Me
            </PillTab>
            {personTabs.map((tab) => (
              <span key={tab.key} className="relative flex shrink-0 items-center">
                <PillTab variant="gray" className="pr-8" isSelected={activeTab === tab.key} onSelect={() => handleTabChange(tab.key)}>
                  <span title={tab.fullName}>{tab.label}</span>
                </PillTab>
                <CloseButton
                  size="xs"
                  aria-label={`Remove ${tab.fullName}`}
                  onClick={() => setPendingRemoval(tab)}
                  className="absolute right-1.5 top-1/2 z-20 -translate-y-1/2 bg-transparent hover:bg-background-secondary-default"
                />
              </span>
            ))}
          </PillTabList>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        <Input label={forSomeoneElse ? "Name" : "Name (optional)"} value={formData.name} onChange={(value) => handleInputChange("name", value)} placeholder={forSomeoneElse ? "Enter their name" : "Enter your name"} isRequired={forSomeoneElse} fieldClassName={fieldClassName} />
        {mode === "person" && <PersonModeFields relationship={relationship} setRelationship={handleRelationshipChange} notes={notes} setNotes={handleNotesChange} isDefault={isDefault} setIsDefault={handleIsDefaultChange} />}
        <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 sm:p-5">
          <h3 className="text-headline-semibold text-text-primary">{forSomeoneElse ? "When were they born?" : "When were you born?"}</h3>
          <p className="mt-1 text-body-2-regular text-text-secondary">Use the local birth date and exact time for the most accurate chart.</p>
          <div className="mt-4 flex flex-col gap-4">
            <DateInput value={formData.dateOfBirth} onChange={(value) => handleInputChange("dateOfBirth", value)} fieldClassName={fieldClassName} />
            <TimeField
              label="Time of birth"
              fieldClassName={fieldClassName}
              isRequired
              hourCycle={12}
              value={birthTime}
              onChange={(value) => handleInputChange("timeOfBirth", value ? `${String(value.hour).padStart(2, "0")}:${String(value.minute).padStart(2, "0")}` : "")}
            />
          </div>
        </div>
        <ComboBox
          label="Place of birth"
          hint="Search and select a city to use its coordinates."
          placeholder="Search for a city"
          leadingIcon={RiMapPinLine}
          fieldClassName={fieldClassName}
          isRequired
          allowsCustomValue
          inputValue={locationSearch.locationQuery}
          onInputChange={(value) => {
            locationSearch.setLocationQuery(value);
            handleInputChange("locationOfBirth", value);
            if (value !== selectedLocation.current) {
              handleInputChange("coordinates", { lat: "", lon: "" });
            }
          }}
          items={locationSearch.locationOptions}
          onSelectionChange={(key) => {
            const location = locationSearch.locationOptions.find((option) => String(option.place_id) === String(key));
            if (location) locationSearch.handleLocationSelect(location);
          }}
          emptyMessage={locationSearch.isLoadingLocations ? "Searching..." : "No locations found"}
        >
          {(location) => <ComboBoxItem id={String(location.place_id)} textValue={location.display_name}>{location.display_name}</ComboBoxItem>}
        </ComboBox>
        {submitError && <p role="alert" className="text-body-2-regular text-text-error-primary">{submitError}</p>}
        {showSubmitButton && (
          <SubmitButton
            isFormValid={isFormValid && isValidBirthDate(formData.dateOfBirth) && birthTime !== null}
            isGenerating={isSaving}
            isChartGenerating={isSaving || isSubmitting}
            cachedChart={null}
            hasExistingChart={false}
            isLoadingCache={false}
            mode={mode}
            editingPerson={editingPerson}
            submitText={isSavedPerson ? "Open Their Chart" : subject === "other" && mode === "user" ? "Generate Their Chart" : submitText}
          />
        )}
      </form>
      <AlertDialog
        isOpen={Boolean(pendingRemoval)}
        onOpenChange={(open) => { if (!open) setPendingRemoval(null); }}
        title={pendingRemoval ? `Remove ${pendingRemoval.fullName}?` : "Remove this person?"}
        description="They will be removed from your saved people, including the chart page. This cannot be undone."
        confirmLabel="Remove person"
        pendingLabel="Removing..."
        onCancel={() => setPendingRemoval(null)}
        onConfirm={async () => {
          if (!pendingRemoval) return;
          await removeSavedPerson(pendingRemoval.personId);
        }}
      />
    </div>
  );
};

export default NatalChartForm;
