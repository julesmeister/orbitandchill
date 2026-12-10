"use client";

import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiDeleteBinLine, RiHistoryLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { cx } from "@/utils/cx";
import { HoraryQuestion } from "../../store/horaryStore";
import { HoraryCard, HoraryCardHeader, HoraryPill, answerTone } from "./HorarySurface";

interface HoraryQuestionsListProps {
  userQuestions: HoraryQuestion[];
  displayQuestions: HoraryQuestion[];
  userIsPremium: boolean;
  onQuestionClick: (question: HoraryQuestion) => void;
  onDeleteQuestion: (question: HoraryQuestion, event: React.MouseEvent) => void;
  itemsPerPage?: number;
  selectedQuestionId?: string;
}

const fmtDate = (d: Date | string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const fmtTime = (d: Date | string) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export default function HoraryQuestionsList({
  userQuestions,
  displayQuestions,
  userIsPremium,
  onQuestionClick,
  onDeleteQuestion,
  itemsPerPage = 6,
  selectedQuestionId,
}: HoraryQuestionsListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const currentUserId = userQuestions?.find((q) => q.userId)?.userId;
  const safeDisplayQuestions = (displayQuestions || []).filter((q) => !currentUserId || q.userId === currentUserId);
  const totalAll = (userQuestions || []).length;
  const hidden = !userIsPremium && totalAll > 10 ? totalAll - 10 : 0;

  const totalPages = Math.max(1, Math.ceil(safeDisplayQuestions.length / itemsPerPage));
  const page = Math.min(currentPage, totalPages);
  const start = (page - 1) * itemsPerPage;
  const pageItems = safeDisplayQuestions.slice(start, start + itemsPerPage);

  return (
    <HoraryCard>
      <HoraryCardHeader
        icon={RiHistoryLine}
        title={
          <span className="flex items-center gap-2">
            Past questions
            <Counter color="neutral">{safeDisplayQuestions.length}</Counter>
          </span>
        }
        description={hidden > 0 ? hidden + " older question" + (hidden === 1 ? "" : "s") + " hidden on the free plan" : "Select a question to reopen its chart"}
      />

      {totalAll === 0 ? (
        <div className="px-5 py-12 text-center">
          <span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-background-tertiary-default">
            <RiHistoryLine aria-hidden="true" className="size-5 text-text-tertiary" />
          </span>
          <p className="text-body-semibold text-text-primary">No questions yet</p>
          <p className="text-caption-1-regular text-text-tertiary">Your charts will appear here after you ask.</p>
        </div>
      ) : (
        <ul className="divide-y divide-separator-border">
          {pageItems.map((q) => {
            const active = q.id === selectedQuestionId;
            return (
              <li key={q.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-current={active ? "true" : undefined}
                  onClick={() => onQuestionClick(q)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onQuestionClick(q);
                    }
                  }}
                  className={cx(
                    "group flex cursor-pointer gap-3 px-5 py-3.5 outline-none transition-colors hover:bg-background-secondary-hover focus-visible:bg-background-secondary-hover",
                    active && "bg-background-secondary-default"
                  )}
                >
                  <span aria-hidden="true" className={cx("mt-1 w-0.5 shrink-0 self-stretch rounded-full", active ? "bg-accent-600" : "bg-transparent")} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-caption-1-regular text-text-tertiary">
                        {fmtDate(q.date)} &middot; {fmtTime(q.date)}
                      </span>
                      <span onClick={(e) => e.stopPropagation()} className="opacity-60 transition-opacity group-hover:opacity-100">
                        <Button
                          variant="ghost"
                          size="small"
                          iconOnly
                          leadingIcon={RiDeleteBinLine}
                          aria-label="Delete question"
                          onClick={(e) => onDeleteQuestion(q, e)}
                        />
                      </span>
                    </div>
                    <p className="mb-2 line-clamp-2 text-body-2-regular text-text-primary">{q.question}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <HoraryPill tone={answerTone(q.answer)}>{q.answer || "Analyzing"}</HoraryPill>
                      {q.timing && (
                        <HoraryPill className="max-w-full">
                          <RiTimeLine aria-hidden="true" className="size-3 shrink-0" />
                          <span className="truncate">{q.timing}</span>
                        </HoraryPill>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-separator-border px-5 py-3">
          <Button variant="ghost" size="small" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="Previous page" onClick={() => setCurrentPage(Math.max(1, page - 1))} disabled={page === 1} />
          <span className="text-caption-1-medium text-text-secondary">
            Page {page} of {totalPages}
          </span>
          <Button variant="ghost" size="small" iconOnly leadingIcon={RiArrowRightSLine} aria-label="Next page" onClick={() => setCurrentPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} />
        </div>
      )}

      {hidden > 0 && (
        <div className="border-t border-separator-border px-5 py-3 text-caption-1-regular text-text-secondary" style={{ backgroundColor: "var(--color-brand-yellow)" }}>
          Free plan shows your last 10 questions. Upgrade for the full history.
        </div>
      )}
    </HoraryCard>
  );
}
