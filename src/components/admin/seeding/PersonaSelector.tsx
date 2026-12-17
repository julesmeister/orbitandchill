/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";
import React, { memo, useEffect, useState } from 'react';
import { RiArrowDownSLine, RiArrowUpSLine, RiCheckboxMultipleLine, RiTeamLine } from '@remixicon/react';
import { SEED_PERSONA_TEMPLATES } from '@/data/seedPersonas';
import { Callout, SeedingCard } from './seedingUi';

interface PersonaSelectorProps {
  activePersonas: string[];
  onTogglePersona: (personaId: string) => void;
  onSetAllActive: (personas: string[], active: boolean) => void;
  className?: string;
}

interface AvailablePersona {
  id: string;
  username: string;
  description: string;
  writingStyle: string;
}

const AVAILABLE_PERSONAS: AvailablePersona[] = SEED_PERSONA_TEMPLATES.map(template => ({
  id: template.id,
  username: template.username,
  description: template.description,
  writingStyle: template.writingStyle.replace(/_/g, ' '),
}));

const ALL_PERSONA_IDS = AVAILABLE_PERSONAS.map(p => p.id);
const COLLAPSED_COUNT = 6;

const PersonaOption = memo(function PersonaOption({
  persona,
  isActive,
  onToggle,
}: {
  persona: AvailablePersona;
  isActive: boolean;
  onToggle: (personaId: string) => void;
}) {
  return (
    <CheckboxCard
      isSelected={isActive}
      onChange={() => onToggle(persona.id)}
      title={persona.username}
      description={
        <>
          <Chip variant="caption" color="soft" className="me-1.5 capitalize">{persona.writingStyle}</Chip>
          {persona.description}
        </>
      }
    />
  );
});

export default function PersonaSelector({
  activePersonas,
  onTogglePersona,
  onSetAllActive,
  className = ""
}: PersonaSelectorProps) {
  const [expanded, setExpanded] = useState(false);

  // If no personas are active yet, activate all by default
  useEffect(() => {
    if (activePersonas.length === 0 && ALL_PERSONA_IDS.length > 0) {
      onSetAllActive([...ALL_PERSONA_IDS], true);
    }
  }, [activePersonas.length, onSetAllActive]);

  const allSelected = activePersonas.length === AVAILABLE_PERSONAS.length;

  const handleSelectAll = () => {
    onSetAllActive([...ALL_PERSONA_IDS], !allSelected);
  };

  const activeSet = new Set(activePersonas);
  const visiblePersonas = expanded ? AVAILABLE_PERSONAS : AVAILABLE_PERSONAS.slice(0, COLLAPSED_COUNT);

  return (
    <SeedingCard
      title={`Active Reply Personas (${activePersonas.length}/${AVAILABLE_PERSONAS.length})`}
      icon={RiTeamLine}
      className={className}
      bodyClassName="flex flex-col gap-4"
      actions={
        <>
          <Button variant="secondary" size="small" leadingIcon={RiCheckboxMultipleLine} onClick={handleSelectAll}>
            {allSelected ? 'Deselect All' : 'Select All'}
          </Button>
          <Button
            variant="ghost"
            size="small"
            trailingIcon={expanded ? RiArrowUpSLine : RiArrowDownSLine}
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? 'Collapse' : 'Expand'}
          </Button>
        </>
      }
    >
      <Callout tone="neutral">
        <span className="text-body-2-medium text-text-primary">Active personas can generate replies.</span>{' '}
        Only selected personas will be available for AI reply generation.
      </Callout>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {visiblePersonas.map((persona) => (
          <PersonaOption
            key={persona.id}
            persona={persona}
            isActive={activeSet.has(persona.id)}
            onToggle={onTogglePersona}
          />
        ))}
      </div>

      {!expanded && AVAILABLE_PERSONAS.length > COLLAPSED_COUNT && (
        <div className="flex justify-center">
          <Button variant="ghost" size="small" onClick={() => setExpanded(true)}>
            Show {AVAILABLE_PERSONAS.length - COLLAPSED_COUNT} more personas...
          </Button>
        </div>
      )}
    </SeedingCard>
  );
}
