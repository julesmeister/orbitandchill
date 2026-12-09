/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { HoraryQuestion } from "../../store/horaryStore";

interface HoraryQuestionsListProps {
  userQuestions: HoraryQuestion[];
  displayQuestions: HoraryQuestion[];
  userIsPremium: boolean;
  onQuestionClick: (question: HoraryQuestion) => void;
  onDeleteQuestion: (question: HoraryQuestion, event: React.MouseEvent) => void;
  itemsPerPage?: number;
}

export default function HoraryQuestionsList({
  userQuestions,
  displayQuestions,
  userIsPremium,
  onQuestionClick,
  onDeleteQuestion,
  itemsPerPage = 5
}: HoraryQuestionsListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  // Get current user ID from the questions to ensure consistency
  const currentUserId = userQuestions?.find(q => q.userId)?.userId;
  
  // Extra safety filter: Only show questions that definitely belong to current user
  const safeDisplayQuestions = (displayQuestions || []).filter(q => 
    !currentUserId || q.userId === currentUserId
  );

  if (safeDisplayQuestions.length !== (displayQuestions || []).length) {
    console.warn(`⚠️ UI Safety filter: Removed ${(displayQuestions || []).length - safeDisplayQuestions.length} inconsistent questions`);
  }

  // Pagination calculations
  const totalPages = Math.ceil(safeDisplayQuestions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedQuestions = safeDisplayQuestions.slice(startIndex, endIndex);

  return (
    <div className="lg:col-span-1">
      <div className="bg-background-primary-default">
        {/* Header */}
        <div className="p-6 border-b border-separator-border" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-text-primary flex items-center justify-center">
                <span className="text-text-white text-lg">📜</span>
              </div>
              <div>
                <h3 className=" text-xl font-bold text-text-primary">Past Questions</h3>
                <div className="w-16 h-0.5 bg-text-primary mt-1"></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-text-primary text-text-white px-3 py-1.5 font-bold text-sm">
                {safeDisplayQuestions.length}
              </div>
              {!userIsPremium && (userQuestions || []).length > 10 && (
                <div className="text-xs text-text-tertiary">
                  (+{(userQuestions || []).length - 10} more)
                </div>
              )}
            </div>
          </div>
          {!userIsPremium && (userQuestions || []).length > 10 && (
            <div className="mt-3 p-2 bg-[var(--color-brand-yellow)] border border-border-button-default rounded-xl">
              <p className="text-xs text-text-primary">
                Free users see last 10 questions. <span className="font-semibold">Upgrade for full history.</span>
              </p>
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="min-h-[400px]">
          {(userQuestions || []).length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-text-primary flex items-center justify-center mx-auto mb-4">
                <span className="text-text-white text-xl">🔮</span>
              </div>
              <h4 className=" font-bold text-text-primary text-lg mb-2">No Questions Yet</h4>
              <p className="text-text-tertiary">Ask your first horary question to begin</p>
            </div>
          ) : (
            <div className="divide-y divide-separator-border">
              {paginatedQuestions.map((q, index) => (
                <div
                  key={q.id}
                  onClick={() => onQuestionClick(q)}
                  className="group p-4 hover:bg-background-secondary-hover transition-all duration-300 cursor-pointer relative"
                >
                  {/* Hover accent bar */}
                  <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-text-primary"></div>

                  {/* Content with proper spacing */}
                  <div className="ml-2">
                    {/* Header with number and delete button */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-text-primary flex items-center justify-center">
                          <span className="text-text-white text-xs font-bold">
                            {(currentPage - 1) * itemsPerPage + index + 1}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-text-tertiary">
                          <span className="">
                            {new Date(q.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                          <span>•</span>
                          <span className="">
                            {new Date(q.date).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => onDeleteQuestion(q, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-xs text-text-tertiary hover:text-text-error-primary hover:bg-background-tertiary-error transition-all duration-200"
                        title="Delete question"
                      >
                        🗑️
                      </button>
                    </div>

                    {/* Question text */}
                    <p className=" text-sm text-text-primary mb-3 line-clamp-2 leading-relaxed">
                      "{q.question}"
                    </p>

                    {/* Answer and status - Mobile optimized layout */}
                    <div className="space-y-2">
                      {/* Answer badge row */}
                      <div className="flex items-center flex-wrap gap-2">
                        {q.answer ? (
                          <span className={`px-2 py-1 text-xs font-bold border border-separator-border ${q.answer === 'Yes'
                            ? 'text-text-primary border-separator-border'
                            : q.answer === 'No'
                              ? 'text-text-primary border-separator-border'
                              : 'text-text-primary border-separator-border'
                            }`} style={{
                              backgroundColor: q.answer === 'Yes' ? '#4ade80' : q.answer === 'No' ? '#ff91e9' : '#f2e356'
                            }}>
                            {q.answer}
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs text-text-primary bg-background-primary-default border border-separator-border rounded-full">
                            ⏳ Analyzing...
                          </span>
                        )}

                        {/* Status indicator inline */}
                        <div className="flex items-center space-x-1">
                          <div className={`w-2 h-2 rounded-full ${q.answer ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                          <span className="text-xs text-text-tertiary">
                            {q.answer ? 'Done' : 'Pending'}
                          </span>
                        </div>
                      </div>

                      {/* Timing row - full width for better readability */}
                      {q.timing && (
                        <div className="w-full">
                          <span className="inline-block px-2 py-1 text-xs text-text-primary border border-separator-border w-full truncate rounded-full" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
                            ⏰ {q.timing}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="border-t border-separator-border p-4" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-text-primary hover:bg-accent-600 hover:text-text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-separator-border bg-background-primary-default rounded-xl"
              >
                ← Previous
              </button>

              <div className="flex items-center gap-2">
                {[...Array(totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`w-10 h-10 text-sm font-bold transition-all border border-separator-border ${currentPage === pageNumber
                        ? 'bg-text-primary text-text-white'
                        : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
                        }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-text-primary hover:bg-accent-600 hover:text-text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-separator-border bg-background-primary-default rounded-xl"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}