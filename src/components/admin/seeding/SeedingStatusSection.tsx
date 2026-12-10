/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckboxCircleFill, RiGroupLine, RiImageEditLine, RiUserAddLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SeedingStatusSectionProps } from '@/types/seeding';
import { Callout } from './seedingUi';

export default function SeedingStatusSection({
  seedUsersInitialized,
  allPersonasComplete,
  showPersonasCompleteMessage,
  usersNeedingFix,
  totalUsers,
  avatarStatusLoading,
  seedingInProgress,
  onInitializeSeedUsers,
  onCompleteAllPersonas,
  onFixAvatarPaths
}: SeedingStatusSectionProps) {
  const showInit = !seedUsersInitialized;
  const showComplete = seedUsersInitialized && !allPersonasComplete;
  const showReady = seedUsersInitialized && allPersonasComplete && showPersonasCompleteMessage;
  const showAvatarFix = seedUsersInitialized && usersNeedingFix > 0;

  if (!showInit && !showComplete && !showReady && !showAvatarFix) return null;

  return (
    <div className="mb-6 flex flex-col gap-3">
      {showInit && (
        <Callout
          tone="warning"
          icon={RiUserAddLine}
          title="Seed Users Required"
          actions={
            <Button variant="primary" size="small" onClick={onInitializeSeedUsers} disabled={seedingInProgress}>
              Initialize Seed Users
            </Button>
          }
        >
          You need to initialize the 5 AI personas before you can start seeding discussions.
        </Callout>
      )}

      {showComplete && (
        <Callout
          tone="info"
          icon={RiGroupLine}
          title="Enable All 20 Personas"
          actions={
            <Button variant="primary" size="small" onClick={onCompleteAllPersonas}>
              Create All 20 Personas
            </Button>
          }
        >
          You currently have basic personas initialized. Create all 20 persona templates to unlock the full variety of reply styles.
        </Callout>
      )}

      {showReady && (
        <Callout tone="success" icon={RiCheckboxCircleFill} title="All 20 Personas Ready">
          All persona templates are created and available for reply generation. Use the persona selector below to choose which ones are active.
        </Callout>
      )}

      {showAvatarFix && (
        <Callout
          tone="warning"
          icon={RiImageEditLine}
          title="Fix Avatar Paths"
          actions={
            <Button variant="primary" size="small" onClick={onFixAvatarPaths} disabled={avatarStatusLoading}>
              {avatarStatusLoading
                ? 'Checking...'
                : usersNeedingFix > 0
                  ? `Fix ${usersNeedingFix} Avatar Path${usersNeedingFix === 1 ? '' : 's'}`
                  : 'Check Avatar Paths'}
            </Button>
          }
        >
          <p>
            Update any existing users with incorrect avatar file names to use the correct Avatar-X.png format from /public/avatars/.
          </p>
          {!avatarStatusLoading && (
            <p className="mt-1 text-caption-1-medium">
              {usersNeedingFix > 0
                ? `${usersNeedingFix} out of ${totalUsers} users need fixing.`
                : `All ${totalUsers} users have correct avatar paths.`}
            </p>
          )}
        </Callout>
      )}
    </div>
  );
}
