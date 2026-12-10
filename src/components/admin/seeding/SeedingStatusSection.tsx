/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { SeedingStatusSectionProps } from '@/types/seeding';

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
  return (
    <>
      {/* Seed Users Status */}
      {!seedUsersInitialized && (
        <div className="bg-[var(--color-brand-yellow)] border border-border-button-default mb-8 p-6 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className=" font-semibold text-text-primary mb-2">
                Seed Users Required
              </h3>
              <p className="text-text-primary">
                You need to initialize the 5 AI personas before you can start seeding discussions.
              </p>
            </div>
            <Button
              variant="primary"
              onClick={onInitializeSeedUsers}
              disabled={seedingInProgress}
            >
              Initialize Seed Users
            </Button>
          </div>
        </div>
      )}

      {/* Complete All Personas */}
      {seedUsersInitialized && !allPersonasComplete && (
        <div className="bg-accent-50 border border-accent-200 mb-8 p-6 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className=" font-semibold text-accent-800 mb-2">
                Enable All 20 Personas
              </h3>
              <p className="text-accent-700">
                You currently have basic personas initialized. Create all 20 persona templates to unlock the full variety of reply styles.
              </p>
            </div>
            <Button
              variant="primary"
              onClick={onCompleteAllPersonas}
            >
              Create All 20 Personas
            </Button>
          </div>
        </div>
      )}

      {/* All Personas Complete Status */}
      {seedUsersInitialized && allPersonasComplete && showPersonasCompleteMessage && (
        <div className="bg-[var(--color-brand-green)] border border-border-button-default mb-8 p-6 rounded-2xl">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-state-success-text" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className=" font-semibold text-state-success-text mb-1">
                All 20 Personas Ready
              </h3>
              <p className="text-state-success-text">
                All persona templates are created and available for reply generation. Use the persona selector below to choose which ones are active.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fix Avatar Paths */}
      {seedUsersInitialized && usersNeedingFix > 0 && (
        <div className="bg-[var(--color-brand-yellow)] border border-border-button-default mb-8 p-6 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className=" font-semibold text-text-primary mb-2">
                Fix Avatar Paths
              </h3>
              <p className="text-text-primary">
                Update any existing users with incorrect avatar file names to use the correct Avatar-X.png format from /public/avatars/.
                {!avatarStatusLoading && (
                  <span className="block mt-1 text-sm">
                    {usersNeedingFix > 0 
                      ? `${usersNeedingFix} out of ${totalUsers} users need fixing.`
                      : `All ${totalUsers} users have correct avatar paths.`
                    }
                  </span>
                )}
              </p>
            </div>
            <Button
              variant="primary"
              onClick={onFixAvatarPaths}
              disabled={avatarStatusLoading}
            >
              {avatarStatusLoading
              ? 'Checking...'
              : usersNeedingFix > 0
              ? `Fix ${usersNeedingFix} Avatar Path${usersNeedingFix === 1 ? '' : 's'}`
              : 'Check Avatar Paths'
              }
            </Button>
          </div>
        </div>
      )}
    </>
  );
}