/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useEffect, useRef } from "react";
import { Time } from "@internationalized/date";
import { RiCheckLine, RiMapPinLine, RiSparklingLine } from "@remixicon/react";
import { ComboBox, ComboBoxItem } from "@/components/base/combobox/combobox";
import { Input } from "@/components/base/input/input";
import { TimeField } from "@/components/base/time-field/time-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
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
    handleInputChange, handleRelationshipChange, handleNotesChange,
    handleIsDefaultChange, handleSubjectChange, handleSubmit,
  } = useFormData({ mode, editingPerson, onPersonSaved, onSubmit });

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

  // Switching between "Me" and "Someone else" swaps the form contents; keep the place field in step.
  useEffect(() => {
    selectedLocation.current = formData.coordinates.lat ? formData.locationOfBirth : "";
    locationSearch.setLocationQuery(formData.locationOfBirth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject]);

  const birthTime = parseBirthTime(formData.timeOfBirth);

  return (
    <div className="w-full max-w-lg">
      <div className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-semibold text-text-secondary">
          <RiSparklingLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
          {forSomeoneElse ? "BIRTH DETAILS" : "YOUR COSMIC BLUEPRINT"}
        </div>
        <h2 className="text-title-1-semibold text-text-primary">
          {mode === "person" ? editingPerson ? `Edit ${editingPerson.name || "Person"}` : "Add a person" : subject === "other" ? "Create a chart for someone" : "Create your natal chart"}
        </h2>
        <p className="mt-2 text-body-regular text-text-secondary">
          {forSomeoneElse ? "Enter their birth details to explore their chart. They will be added to your people." : "Your birth details map the sky at the moment you arrived."}
        </p>
        {mode === "user" && subject === "self" && hasStoredData && (
          <p className="mt-3 inline-flex items-center gap-2 text-body-2-medium text-text-secondary">
            <RiCheckLine aria-hidden="true" className="size-4 text-accent-600" />
            Your birth details are saved when you generate your chart
          </p>
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {mode === "user" && (
          <SegmentedControl
            aria-label="Who is this chart for?"
            className="bg-background-tertiary-default"
            selectedKeys={[subject]}
            onSelectionChange={(keys) => {
              const key = Array.from(keys)[0];
              if (key === "self" || key === "other") handleSubjectChange(key);
            }}
          >
            <SegmentedControlItem id="self">Me</SegmentedControlItem>
            <SegmentedControlItem id="other">Someone else</SegmentedControlItem>
          </SegmentedControl>
        )}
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
            submitText={subject === "other" && mode === "user" ? "Generate Their Chart" : submitText}
          />
        )}
      </form>
    </div>
  );
};

export default NatalChartForm;