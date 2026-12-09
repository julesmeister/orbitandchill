/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect } from 'react';
import { tarotCards, TarotCard } from '@/data/tarotCards';
import { getCardImagePath } from '@/utils/tarotImageMapping';
import { useImageCache } from '@/hooks/useImageCache';
import Image from 'next/image';
import TarotMatchingExercise from './TarotMatchingExercise';

interface CardProgress {
  cardId: string;
  totalAttempts: number;
  averageScore: number;
  masteryPercentage: number;
  uprightAttempts: number;
  uprightAverage: number;
  reversedAttempts: number;
  reversedAverage: number;
  familiarityLevel: string;
  learningStreak: number;
  lastPlayed: string | null;
}

interface CardMasteryGridProps {
  userId: string;
  onMatchingComplete?: () => void;
}

export default function CardMasteryGrid({ userId, onMatchingComplete }: CardMasteryGridProps) {
  const [cardProgress, setCardProgress] = useState<Record<string, CardProgress>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [showMatchingExercise, setShowMatchingExercise] = useState(false);
  const [suitFilter, setSuitFilter] = useState<'all' | 'major' | 'cups' | 'wands' | 'pentacles' | 'swords'>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'not-started' | 'beginner' | 'learning' | 'good' | 'advanced' | 'master'>('all');
  const { preloadImages, getCachedImageSrc } = useImageCache();

  useEffect(() => {
    loadCardProgress();
  }, [userId]);

  // Preload visible card images
  useEffect(() => {
    const filteredCards = getFilteredCards();
    const imagePaths = filteredCards.slice(0, 20).map(card => getCardImagePath(card.id));
    preloadImages(imagePaths);
  }, [suitFilter, masteryFilter, preloadImages]);

  const loadCardProgress = async () => {
    try {
      // console.log('CardMasteryGrid: Loading progress for userId:', userId);
      const response = await fetch(`/api/tarot/card-progress?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        // console.log('CardMasteryGrid: API response:', data);
        // console.log('CardMasteryGrid: Progress data keys:', Object.keys(data.progress || {}));
        
        // Log sample progress data
        const progressKeys = Object.keys(data.progress || {});
        if (progressKeys.length > 0) {
          // console.log('CardMasteryGrid: Sample progress entry:', data.progress[progressKeys[0]]);
        }
        
        setCardProgress(data.progress || {});
      } else {
        // console.log('CardMasteryGrid: API response not ok:', response.status);
      }
    } catch (error) {
      console.warn('Failed to load card progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredCards = (): TarotCard[] => {
    let cards = tarotCards;

    // Apply suit filter
    switch (suitFilter) {
      case 'major':
        cards = cards.filter(card => card.type === 'Major Arcana');
        break;
      case 'cups':
        cards = cards.filter(card => card.suit === 'Cups');
        break;
      case 'wands':
        cards = cards.filter(card => card.suit === 'Wands');
        break;
      case 'pentacles':
        cards = cards.filter(card => card.suit === 'Pentacles');
        break;
      case 'swords':
        cards = cards.filter(card => card.suit === 'Swords');
        break;
      default:
        break; // Keep all cards
    }

    // Apply mastery filter
    if (masteryFilter !== 'all') {
      cards = cards.filter(card => {
        const progress = cardProgress[card.id];
        const averageScore = progress?.averageScore || 0;
        const hasAttempts = progress?.totalAttempts > 0;

        switch (masteryFilter) {
          case 'not-started':
            return !hasAttempts;
          case 'beginner':
            return hasAttempts && averageScore < 50;
          case 'learning':
            return hasAttempts && averageScore >= 50 && averageScore < 70;
          case 'good':
            return hasAttempts && averageScore >= 70 && averageScore < 80;
          case 'advanced':
            return hasAttempts && averageScore >= 80 && averageScore < 90;
          case 'master':
            return hasAttempts && averageScore >= 90;
          default:
            return true;
        }
      });
    }

    return cards;
  };

  const getMasteryColor = (card: TarotCard): string => {
    const progress = cardProgress[card.id];
    if (!progress || progress.totalAttempts === 0) {
      return 'bg-background-primary-default border-separator-border';
    }
    
    const score = progress.averageScore;
    if (score >= 90) return 'bg-green-500 border-separator-border text-text-white';
    if (score >= 80) return 'bg-[#4ade80] border-separator-border text-text-primary';
    if (score >= 70) return 'bg-[var(--color-brand-yellow)] border-separator-border text-text-primary';
    if (score >= 60) return 'bg-orange-400 border-separator-border text-text-primary';
    if (score >= 50) return 'bg-red-400 border-separator-border text-text-white';
    return 'bg-red-300 border-separator-border text-text-white';
  };

  const getCardIcon = (card: TarotCard): string => {
    if (card.type === 'Major Arcana') {
      return '🔮';
    }
    switch (card.suit) {
      case 'Cups': return '💧';
      case 'Wands': return '🔥';
      case 'Pentacles': return '🪙';
      case 'Swords': return '⚔️';
      default: return '🃏';
    }
  };

  const getStreakIcon = (streak: number): string => {
    if (streak === 0) return '';
    if (streak >= 10) return '🔥';
    if (streak >= 5) return '✨';
    if (streak >= 3) return '⭐';
    return '•';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-background-tertiary-default  w-1/3 mb-4"></div>
          <div className="grid grid-cols-6 md:grid-cols-10 lg:grid-cols-13 gap-2">
            {Array.from({ length: 78 }).map((_, i) => (
              <div key={i} className="h-16 bg-background-tertiary-default "></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Suit Filter Tabs */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-text-primary">Filter by Suit</h3>
        <div className="flex gap-0 border border-separator-border overflow-x-auto">
          {[
            { key: 'all', label: 'All Cards', count: tarotCards.length },
            { key: 'major', label: 'Major Arcana', count: 22 },
            { key: 'cups', label: 'Cups', count: 14 },
            { key: 'wands', label: 'Wands', count: 14 },
            { key: 'pentacles', label: 'Pentacles', count: 14 },
            { key: 'swords', label: 'Swords', count: 14 },
          ].map((tab, index) => (
            <button
              key={tab.key}
              onClick={() => setSuitFilter(tab.key as any)}
              className={`relative group px-4 py-3 font-medium text-sm transition-all duration-300 whitespace-nowrap overflow-hidden ${
                suitFilter === tab.key
                  ? 'bg-text-primary text-text-white'
                  : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
              } ${index < 5 ? 'border-r border-separator-border' : ''}`}
            >
              {suitFilter !== tab.key && (
                <div className="absolute inset-0 bg-text-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
              )}
              <span className="relative z-10">
                {tab.label} ({tab.count})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Mastery Filter Tabs */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-text-primary">Filter by Mastery Level</h3>
        <div className="flex gap-0 border border-separator-border overflow-x-auto">
          {[
            { key: 'all', label: 'All Levels', icon: '🃏' },
            { key: 'not-started', label: 'Not Started', icon: '⚪' },
            { key: 'beginner', label: 'Beginner (0-50%)', icon: '🔴' },
            { key: 'learning', label: 'Learning (50-70%)', icon: '🟠' },
            { key: 'good', label: 'Good (70-80%)', icon: '🟡' },
            { key: 'advanced', label: 'Advanced (80-90%)', icon: '🟢' },
            { key: 'master', label: 'Master (90%+)', icon: '🏆' },
          ].map((tab, index) => (
            <button
              key={tab.key}
              onClick={() => setMasteryFilter(tab.key as any)}
              className={`relative group px-3 py-2 font-medium text-xs transition-all duration-300 whitespace-nowrap overflow-hidden ${
                masteryFilter === tab.key
                  ? 'bg-text-primary text-text-white'
                  : 'bg-background-primary-default text-text-primary hover:bg-accent-600 hover:text-text-white'
              } ${index < 6 ? 'border-r border-separator-border' : ''}`}
            >
              {masteryFilter !== tab.key && (
                <div className="absolute inset-0 bg-text-primary translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
              )}
              <span className="relative z-10">
                {tab.icon} {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>


      {/* Results Summary */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-text-secondary font-inter">
          Showing <span className="font-semibold text-text-primary">{getFilteredCards().length}</span> of {tarotCards.length} cards
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setShowMatchingExercise(true)}
            className="text-sm px-4 py-2 bg-accent-600 text-text-white border border-separator-border hover:bg-background-primary-hover hover:text-text-primary transition-colors rounded-xl"
          >
            🎯 Practice Matching
          </button>
          {(suitFilter !== 'all' || masteryFilter !== 'all') && (
            <button
              onClick={() => {
                setSuitFilter('all');
                setMasteryFilter('all');
              }}
              className="text-xs px-3 py-1 bg-background-primary-default border border-separator-border text-text-primary hover:bg-accent-600 hover:text-text-white transition-colors rounded-xl"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10 gap-4">
          {getFilteredCards().map((card) => {
          const progress = cardProgress[card.id];
          const masteryColor = getMasteryColor(card);
          
          
          return (
            <button
              key={card.id}
              onClick={() => setSelectedCard(card)}
              className={`relative flex flex-col p-2 border transition-all duration-200 hover:scale-105 hover:shadow-lg ${masteryColor}`}
              title={`${card.name} - ${progress ? `${Math.round(progress.masteryPercentage || 0)}% mastery (${progress.averageScore}% avg)` : 'Not started'}`}
              style={{ aspectRatio: '2/3' }}
            >
              {/* Card Image */}
              <div className="w-full flex-1 relative mb-1">
                <Image
                  src={getCachedImageSrc(getCardImagePath(card.id))}
                  alt={card.name}
                  fill
                  className="object-contain"
                  sizes="(max-width: 640px) 120px, (max-width: 768px) 140px, (max-width: 1024px) 160px, (max-width: 1280px) 140px, 120px"
                  loading="lazy"
                  quality={75}
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                  priority={false}
                />
              </div>
              
              {/* Card Name (abbreviated) */}
              <div className="text-xs font-medium leading-tight text-center px-1">
                {card.name.replace('The ', '').replace(' of ', ' ')}
              </div>
              
              {/* Upright/Reversed Progress Bars */}
              {progress && progress.totalAttempts > 0 ? (
                <div className="mt-1 space-y-1">
                  {/* Upright Progress */}
                  <div className="text-xs">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-text-secondary font-inter">↑</span>
                      <span className="font-semibold">{Math.round(progress.uprightAverage)}%</span>
                    </div>
                    <div className="w-full bg-background-tertiary-default h-1 border border-separator-border">
                      <div 
                        className="bg-text-primary h-full transition-all duration-300"
                        style={{ width: `${Math.min(progress.uprightAverage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Reversed Progress */}
                  <div className="text-xs">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-text-secondary font-inter">↓</span>
                      <span className="font-semibold">{Math.round(progress.reversedAverage)}%</span>
                    </div>
                    <div className="w-full bg-background-tertiary-default h-1 border border-separator-border">
                      <div 
                        className="bg-text-primary h-full transition-all duration-300"
                        style={{ width: `${Math.min(progress.reversedAverage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Streak indicator */}
                  {progress.learningStreak > 0 && (
                    <div className="absolute top-1 right-1 text-xs text-text-primary">
                      {getStreakIcon(progress.learningStreak)}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-1 space-y-1">
                  {/* Empty progress bars for cards not started */}
                  <div className="text-xs">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-text-tertiary font-inter">↑</span>
                      <span className="text-text-tertiary">—</span>
                    </div>
                    <div className="w-full bg-background-tertiary-default h-1 border border-separator-border"></div>
                  </div>
                  
                  <div className="text-xs">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-text-tertiary font-inter">↓</span>
                      <span className="text-text-tertiary">—</span>
                    </div>
                    <div className="w-full bg-background-tertiary-default h-1 border border-separator-border"></div>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Card Detail Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-transparent flex items-center justify-center p-4 z-50">
          <div className="bg-background-primary-default  p-6 max-w-md w-full border border-separator-border max-h-[90vh] overflow-y-auto rounded-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-text-primary">{selectedCard.name}</h3>
                <p className="text-text-secondary text-sm font-inter">{selectedCard.type}{selectedCard.suit && ` • ${selectedCard.suit}`}</p>
              </div>
              <button
                onClick={() => setSelectedCard(null)}
                className="text-text-tertiary hover:text-text-primary text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Card Icon */}
            <div className="text-center mb-4">
              <div className="text-6xl mb-2">{getCardIcon(selectedCard)}</div>
              <div className="text-sm text-text-tertiary">
                {selectedCard.element && `Element: ${selectedCard.element}`}
              </div>
            </div>

            {/* Progress Stats */}
            {cardProgress[selectedCard.id] ? (
              <div className="border border-separator-border mb-4">
                <div className="p-4 border-b border-separator-border">
                  <h4 className=" text-base font-bold text-text-primary">Your Progress</h4>
                </div>
                
                <div className="grid grid-cols-2">
                  {/* Mastery Level */}
                  <div className="group relative">
                    <div className="flex flex-col items-center justify-center px-3 py-4 border-r border-b border-separator-border transition-all duration-200 hover:pl-5">
                      <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-green-500" />
                      <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 rounded-full">
                        {Math.round(cardProgress[selectedCard.id].masteryPercentage)}%
                      </span>
                      <span className="font-medium text-xs text-text-primary text-center">
                        Mastery Level
                      </span>
                    </div>
                  </div>
                  
                  {/* Average Score */}
                  <div className="group relative">
                    <div className="flex flex-col items-center justify-center px-3 py-4 border-b border-separator-border transition-all duration-200 hover:pl-5">
                      <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-accent-500" />
                      <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 rounded-full">
                        {Math.round(cardProgress[selectedCard.id].averageScore)}%
                      </span>
                      <span className="font-medium text-xs text-text-primary text-center">
                        Average Score
                      </span>
                    </div>
                  </div>
                  
                  {/* Total Attempts */}
                  <div className="group relative">
                    <div className="flex flex-col items-center justify-center px-3 py-4 border-r border-b border-separator-border transition-all duration-200 hover:pl-5">
                      <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-purple-500" />
                      <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 rounded-full">
                        {cardProgress[selectedCard.id].totalAttempts}
                      </span>
                      <span className="font-medium text-xs text-text-primary text-center">
                        Total Attempts
                      </span>
                    </div>
                  </div>
                  
                  {/* Familiarity Level */}
                  <div className="group relative">
                    <div className="flex flex-col items-center justify-center px-3 py-4 border-b border-separator-border transition-all duration-200 hover:pl-5">
                      <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-orange-500" />
                      <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 capitalize rounded-full">
                        {cardProgress[selectedCard.id].familiarityLevel}
                      </span>
                      <span className="font-medium text-xs text-text-primary text-center">
                        Familiarity
                      </span>
                    </div>
                  </div>
                  
                  {/* Upright Score (if available) */}
                  {cardProgress[selectedCard.id].uprightAttempts > 0 && (
                    <div className="group relative">
                      <div className="flex flex-col items-center justify-center px-3 py-4 border-r border-separator-border transition-all duration-200 hover:pl-5">
                        <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-emerald-500" />
                        <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 rounded-full">
                          {Math.round(cardProgress[selectedCard.id].uprightAverage)}%
                        </span>
                        <span className="font-medium text-xs text-text-primary text-center">
                          Upright Score
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {/* Reversed Score (if available) */}
                  {cardProgress[selectedCard.id].reversedAttempts > 0 && (
                    <div className="group relative">
                      <div className={`flex flex-col items-center justify-center px-3 py-4 transition-all duration-200 hover:pl-5 ${cardProgress[selectedCard.id].uprightAttempts > 0 ? '' : 'border-r border-separator-border'}`}>
                        <div className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-red-500" />
                        <span className="text-xs px-2 py-1 border border-separator-border text-text-primary font-bold mb-2 rounded-full">
                          {Math.round(cardProgress[selectedCard.id].reversedAverage)}%
                        </span>
                        <span className="font-medium text-xs text-text-primary text-center">
                          Reversed Score
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[var(--color-brand-yellow)] border border-border-button-default  p-4 mb-4 text-center rounded-2xl">
                <p className="text-text-primary text-sm">
                  You haven't practiced this card yet. Start playing to track your progress!
                </p>
              </div>
            )}

            {/* Card Meanings */}
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold text-state-success-text mb-2">Upright Meaning</h4>
                <p className="text-text-secondary">{selectedCard.uprightMeaning}</p>
                <div className="mt-2">
                  <span className="font-medium">Keywords: </span>
                  <span className="text-text-secondary">{selectedCard.keywords.upright.join(', ')}</span>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-text-error-primary mb-2">Reversed Meaning</h4>
                <p className="text-text-secondary">{selectedCard.reversedMeaning}</p>
                <div className="mt-2">
                  <span className="font-medium">Keywords: </span>
                  <span className="text-text-secondary">{selectedCard.keywords.reversed.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Matching Exercise Modal */}
      {showMatchingExercise && (
        <TarotMatchingExercise
          isOpen={showMatchingExercise}
          onClose={() => setShowMatchingExercise(false)}
          filteredCards={getFilteredCards()}
          userProgress={cardProgress}
          userId={userId}
          onComplete={async () => {
            // Refresh card progress after matching exercise completion
            await loadCardProgress();
            // Also refresh parent leaderboard and user progress
            if (onMatchingComplete) {
              await onMatchingComplete();
            }
          }}
        />
      )}
    </div>
  );
}