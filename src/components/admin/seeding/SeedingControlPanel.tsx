/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import {
  RiArrowDownSLine,
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiHistoryLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { cx } from "@/utils/cx";
import SeedingActionButtons from './SeedingActionButtons';
import { Callout } from './seedingUi';
import { SeedingControlPanelProps, SeedingResults } from '@/types/seeding';

function ResultStats({ items }: { items: (string | false | null | undefined)[] }) {
  const visible = items.filter(Boolean) as string[];
  if (visible.length === 0) return null;
  return (
    <ul className="flex list-disc flex-col gap-1 ps-5">
      {visible.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function SeedingControlPanel({
  isControlPanelCollapsed,
  onToggleCollapsed,
  seedingInProgress,
  seedingProgress,
  seedingResults,
  pastedContent,
  scrapedContent,
  previewContent,
  aiApiKey,
  seedUsersInitialized,
  areConfigSectionsHidden,
  onProcessContent,
  onProcessWithAI,
  onExecuteSeeding,
  onClearAll,
  onToggleConfigSections
}: SeedingControlPanelProps) {
  const toggleLabel = isControlPanelCollapsed ? 'Show progress and results' : 'Hide progress and results';
  const hasDetails = seedingInProgress || !!seedingResults;

  return (
    <section className="mb-6 flex flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex items-start justify-between gap-4">
        <SeedingActionButtons
          seedingInProgress={seedingInProgress}
          seedingProgress={seedingProgress}
          pastedContent={pastedContent}
          scrapedContent={scrapedContent}
          previewContent={previewContent}
          aiApiKey={aiApiKey}
          seedUsersInitialized={seedUsersInitialized}
          areConfigSectionsHidden={areConfigSectionsHidden}
          onProcessContent={onProcessContent}
          onProcessWithAI={onProcessWithAI}
          onExecuteSeeding={onExecuteSeeding}
          onClearAll={onClearAll}
          onToggleConfigSections={onToggleConfigSections}
          className="flex-1"
        />
        <Button
          variant="ghost"
          iconOnly
          leadingIcon={RiArrowDownSLine}
          aria-label={toggleLabel}
          aria-expanded={!isControlPanelCollapsed}
          title={toggleLabel}
          onClick={onToggleCollapsed}
          className={cx("transition-transform duration-200", !isControlPanelCollapsed && "rotate-180")}
        />
      </div>

      {!isControlPanelCollapsed && hasDetails && (
        <div className="flex flex-col gap-4">
          {seedingInProgress && (
            <ProgressBar
              label="Seeding progress"
              value={Math.round(seedingProgress)}
              minValue={0}
              maxValue={100}
            />
          )}

          {seedingResults && (
            <ResultsSummary results={seedingResults} />
          )}
        </div>
      )}
    </section>
  );
}

function ResultsSummary({ results }: { results: SeedingResults }) {
  return (
    <div className="flex flex-col gap-3">
      {results.restoredFromCache && (
        <Callout tone="info" icon={RiHistoryLine}>
          {results.restoredMessage || 'Data restored from previous session'}
        </Callout>
      )}
      {results.success ? (
        <Callout tone="success" icon={RiCheckboxCircleFill} title={results.message}>
          <div className="flex flex-col gap-1">
            {results.finalStats && (
              <ResultStats
                items={[
                  `${results.finalStats.discussionsCreated} discussions created`,
                  `${results.finalStats.usersCreated} user personas activated`,
                  `${results.finalStats.repliesCreated} replies generated`,
                  `${results.finalStats.votesDistributed} votes distributed`,
                ]}
              />
            )}
            {results.scrapedPosts && (
              <ResultStats items={[`${results.scrapedPosts} posts scraped from Reddit`]} />
            )}
            {results.processedDiscussions && (
              <ResultStats
                items={[
                  `${results.processedDiscussions} discussions processed by AI`,
                  `${results.totalReplies || results.estimatedReplies || 0} replies generated`,
                ]}
              />
            )}
            {results.fixedAvatars && (
              <>
                <ResultStats
                  items={[
                    `${results.fixedCount} users had their avatar paths updated`,
                    `${results.totalUsers} total users checked`,
                  ]}
                />
                {results.fixedUsers && results.fixedUsers.length > 0 && (
                  <details className="mt-1">
                    <summary className="cursor-pointer rounded-md text-body-2-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                      View updated users
                    </summary>
                    <div className="mt-2 flex flex-col gap-1 ps-4 text-caption-1-regular">
                      {results.fixedUsers.slice(0, 10).map((user: any) => (
                        <div key={user.id}>
                          <span className="text-caption-1-semibold">{user.username}</span>: {user.oldAvatar} → {user.newAvatar}
                        </div>
                      ))}
                      {results.fixedUsers.length > 10 && (
                        <div>...and {results.fixedUsers.length - 10} more</div>
                      )}
                    </div>
                  </details>
                )}
              </>
            )}
          </div>
        </Callout>
      ) : (
        <Callout tone="error" icon={RiCloseCircleFill} title="Process Failed">
          {results.error}
        </Callout>
      )}
    </div>
  );
}
