/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import Link from 'next/link';

interface LeaderboardEntry {
  id: string;
  username: string;
  score: number;
  cardsCompleted: number;
  accuracy: number;
  lastPlayed: string;
}

interface UserProgress {
  totalScore: number;
  totalCards: number;
  accuracy: number;
  level: string;
}

interface TarotLeaderboardProps {
  leaderboard: LeaderboardEntry[];
  userProgress: UserProgress;
  user: any;
  userHasPremium: boolean;
  getUserLevel: (accuracy: number) => string;
  isLoading?: boolean;
}

export default function TarotLeaderboard({ 
  leaderboard, 
  userProgress, 
  user, 
  userHasPremium, 
  getUserLevel,
  isLoading = false
}: TarotLeaderboardProps) {
  return (
    <div className="space-y-8">
      {/* Leaderboard */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-text-primary">Leaderboard</h3>
          <div className="flex items-center gap-2">
            <div className="text-xs text-text-tertiary font-inter">
              {isLoading ? 'Loading...' : `${leaderboard.length} players`}
            </div>
            {userHasPremium && leaderboard.length > 5 && (
              <Link 
                href="/guides/tarot-learning/leaderboard"
                className="text-xs text-accent-600 hover:text-accent-800 font-semibold font-inter underline"
              >
                View More
              </Link>
            )}
          </div>
        </div>

        <div className="bg-background-primary-default border border-separator-border overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-center text-text-tertiary">
              <div className="w-12 h-12 flex items-center justify-center mx-auto mb-2">
                <div className="animate-spin text-xl">⏳</div>
              </div>
              <p className="text-sm text-text-secondary font-inter">Loading leaderboard...</p>
            </div>
          ) : (!isLoading && leaderboard.length > 0) ? (
            <div className="divide-y divide-separator-border">
              {leaderboard.slice(0, 5).map((entry, index) => (
                <div key={entry.id} className="group p-3 flex items-center gap-3 hover:bg-background-secondary-hover transition-colors duration-200 cursor-pointer">
                  <div className={`w-6 h-6 flex items-center justify-center font-bold text-xs transition-transform duration-200 group-hover:scale-110 ${
                    index === 0 ? 'bg-[var(--color-brand-yellow)] text-text-primary border-2 border-separator-border' :
                    index === 1 ? 'bg-[var(--color-brand-sky)] text-text-primary border-2 border-separator-border' :
                    index === 2 ? 'bg-[#4ade80] text-text-primary border-2 border-separator-border' :
                    'bg-background-primary-default text-text-primary border-2 border-separator-border'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate text-text-primary group-hover:text-accent-600 transition-colors duration-200">{entry.username}</div>
                    <div className="text-xs text-text-tertiary font-inter group-hover:text-text-secondary transition-colors duration-200">
                      {entry.cardsCompleted} cards • {entry.accuracy}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-text-primary text-sm group-hover:text-accent-600 transition-colors duration-200">{entry.score.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-text-tertiary">
              <div className="w-12 h-12 bg-background-primary-default border-2 border-separator-border flex items-center justify-center mx-auto mb-2">
                🏆
              </div>
              <p className="text-sm text-text-secondary font-inter">Be the first to join!</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}