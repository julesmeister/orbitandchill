/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { memo } from 'react';
import { RiArrowDownSLine, RiArrowUpSLine, RiEditLine, RiUserSettingsLine } from '@remixicon/react';
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Chip } from '@/components/base/badges/chip';
import { SEED_PERSONA_TEMPLATES } from '@/data/seedPersonas';
import { cx } from '@/utils/cx';
import { SeedingCard } from './seedingUi';

interface UserPersonaManagerProps {
  selectedUsers: string[];
  personasExpanded: boolean;
  editingUser: string | null;
  onToggleUserSelection: (userId: string) => void;
  onToggleExpanded: () => void;
  onEditUser: (userId: string) => void;
}

type PersonaTemplate = (typeof SEED_PERSONA_TEMPLATES)[number];

const PersonaCard = memo(function PersonaCard({
  user,
  isSelected,
  onToggle,
  onEdit,
}: {
  user: PersonaTemplate;
  isSelected: boolean;
  onToggle: (userId: string) => void;
  onEdit: (userId: string) => void;
}) {
  return (
    <div
      className={cx(
        'flex flex-col gap-3 rounded-xl border p-4 transition-colors',
        isSelected ? 'border-accent-600 bg-background-secondary-default' : 'border-border-button-default bg-background-primary-default',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Checkbox isSelected={isSelected} onChange={() => onToggle(user.id)}>
          {user.username}
        </Checkbox>
        <Chip variant="caption" color={user.subscriptionTier === 'premium' ? 'yellow' : 'neutral'} className="capitalize">
          {user.subscriptionTier}
        </Chip>
      </div>
      <p className="text-body-2-regular text-text-secondary">{user.description}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-caption-1-medium text-text-tertiary">
        <dt>Style</dt>
        <dd className="text-text-secondary">{user.writingStyle}</dd>
        <dt>Reply Rate</dt>
        <dd className="text-text-secondary">{(user.replyProbability * 100).toFixed(0)}%</dd>
        <dt>Expertise</dt>
        <dd className="text-text-secondary">{user.expertiseAreas.join(', ')}</dd>
      </dl>
      <div>
        <Button variant="ghost" size="xs" leadingIcon={RiEditLine} onClick={() => onEdit(user.id)}>
          Edit Persona
        </Button>
      </div>
    </div>
  );
});

const UserPersonaManager: React.FC<UserPersonaManagerProps> = ({
  selectedUsers,
  personasExpanded,
  editingUser,
  onToggleUserSelection,
  onToggleExpanded,
  onEditUser,
}) => {
  return (
    <SeedingCard
      title={`User Personas (${selectedUsers.length}/${SEED_PERSONA_TEMPLATES.length})`}
      description={
        !personasExpanded
          ? `Selected: ${selectedUsers.length} users · 3 Experts, 5 Intermediate, 12 Beginners`
          : undefined
      }
      icon={RiUserSettingsLine}
      className="mb-6"
      actions={
        <Button
          variant="secondary"
          size="small"
          trailingIcon={personasExpanded ? RiArrowUpSLine : RiArrowDownSLine}
          onClick={onToggleExpanded}
          aria-expanded={personasExpanded}
        >
          {personasExpanded ? 'Hide Personas' : 'Show Personas'}
        </Button>
      }
    >
      {personasExpanded ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SEED_PERSONA_TEMPLATES.map(user => (
            <PersonaCard
              key={user.id}
              user={user}
              isSelected={selectedUsers.includes(user.id)}
              onToggle={onToggleUserSelection}
              onEdit={onEditUser}
            />
          ))}
        </div>
      ) : null}
    </SeedingCard>
  );
};

export default UserPersonaManager;
