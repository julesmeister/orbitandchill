/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { Button } from "@/components/base/buttons/button";
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { TarotCard } from '@/data/tarotCards';
import { getCardImagePath } from '@/utils/tarotImageMapping';
import { useImageCache } from '@/hooks/useImageCache';
import { useSeedingPersistence } from '@/hooks/useSeedingPersistence';
import Image from 'next/image';
import StatusToast from '@/components/reusable/StatusToast';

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

interface TarotMatchingExerciseProps {
  isOpen: boolean;
  onClose: () => void;
  filteredCards: TarotCard[];
  userProgress: Record<string, CardProgress>;
  userId: string;
  onComplete?: () => void; // Callback when exercise is completed
}

interface MatchingPair {
  id: string;
  type: 'card' | 'meaning';
  cardId: string;
  content: string; // Card meaning for type 'meaning', empty for type 'card'
  orientation: 'upright' | 'reversed';
  isMatched: boolean;
  isSelected: boolean;
}

interface PhraseChallenge {
  phrase: string;
  correctCardId: string;
  orientation: 'upright' | 'reversed';
}

interface GameStats {
  correctMatches: number;
  incorrectMatches: number;
  totalTime: number;
  score: number;
}

interface CardAttempt {
  cardId: string;
  orientation: 'upright' | 'reversed';
  isCorrect: boolean;
  phrase: string;
}

export default function TarotMatchingExercise({
  isOpen,
  onClose,
  filteredCards,
  userProgress,
  userId,
  onComplete
}: TarotMatchingExerciseProps) {
  // Get persisted AI configuration
  const { aiProvider, aiModel, aiApiKey, temperature } = useSeedingPersistence();
  
  // Memoize AI config to prevent infinite re-renders
  const aiConfig = useMemo(() => {
    const config = {
      provider: aiProvider as 'openrouter' | 'openai' | 'claude' | 'gemini',
      model: aiModel || 'deepseek/deepseek-r1-distill-llama-70b:free',
      apiKey: aiApiKey || '',
      temperature: temperature || 0.7
    };
    
    console.log('TarotMatchingExercise: AI Configuration loaded:', {
      provider: aiProvider,
      model: aiModel,
      hasApiKey: !!aiApiKey,
      temperature
    });
    
    return config;
  }, [aiProvider, aiModel, aiApiKey, temperature]);
  
  const [gameCards, setGameCards] = useState<TarotCard[]>([]);
  const [phraseChallenges, setPhraseChallenges] = useState<PhraseChallenge[]>([]);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const cardAttemptsRef = useRef<CardAttempt[]>([]);
  const [gameStats, setGameStats] = useState<GameStats>({
    correctMatches: 0,
    incorrectMatches: 0,
    totalTime: 0,
    score: 0
  });
  const [gameStartTime, setGameStartTime] = useState<number | null>(null);
  const [gameActive, setGameActive] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [showMatchToast, setShowMatchToast] = useState(false);
  const [matchToastMessage, setMatchToastMessage] = useState('');
  const { getCachedImageSrc } = useImageCache();

  // Difficulty settings
  const getDifficultySettings = (level: 'easy' | 'medium' | 'hard') => {
    switch (level) {
      case 'easy':
        return { cardCount: 6, timeBonus: 1.0 };
      case 'medium':
        return { cardCount: 10, timeBonus: 1.2 };
      case 'hard':
        return { cardCount: 16, timeBonus: 1.5 };
    }
  };

  // Initialize game
  const initializeGame = useCallback(() => {
    const settings = getDifficultySettings(difficulty);
    
    // Mix prioritized and random cards for variety
    const sortedCards = [...filteredCards].sort((a, b) => {
      const aProgress = userProgress[a.id]?.averageScore || 0;
      const bProgress = userProgress[b.id]?.averageScore || 0;
      return aProgress - bProgress; // Lower scores first for practice
    });
    
    // Take 50% from lowest mastery cards, 50% completely random for more variety
    const priorityCount = Math.ceil(settings.cardCount * 0.5);
    const randomCount = settings.cardCount - priorityCount;
    
    const priorityCards = sortedCards.slice(0, Math.min(priorityCount, sortedCards.length));
    const remainingCards = sortedCards.slice(priorityCount);
    const randomCards = remainingCards.sort(() => Math.random() - 0.5).slice(0, randomCount);
    
    const selectedCards = [...priorityCards, ...randomCards]
      .sort(() => Math.random() - 0.5) // Extra shuffle for more randomness
      .slice(0, Math.min(settings.cardCount, filteredCards.length));
    
    // Create phrase challenges from card meanings with balanced orientation distribution
    const challenges: PhraseChallenge[] = [];
    selectedCards.forEach(card => {
      // Create challenges for both orientations
      const orientations: ('upright' | 'reversed')[] = ['upright', 'reversed'];
      
      orientations.forEach(orientation => {
        const meaning = orientation === 'upright' ? card.uprightMeaning : card.reversedMeaning;
        
        // Split meaning into phrases and create challenges
        const phrases = meaning.split(/[.,;]/).filter(phrase => phrase.trim()).map(p => p.trim());
        
        // Limit to 3 phrases per orientation to balance scoring
        const selectedPhrases = phrases.slice(0, 3);
        
        selectedPhrases.forEach(phrase => {
          if (phrase.length > 10) { // Only include substantial phrases
            challenges.push({
              phrase,
              correctCardId: card.id,
              orientation
            });
          }
        });
      });
    });
    
    // Shuffle challenges
    const shuffledChallenges = challenges.sort(() => Math.random() - 0.5);
    
    console.log('Game initialized:', {
      selectedCards: selectedCards.length,
      challenges: shuffledChallenges.length,
      difficulty,
      cardCount: settings.cardCount,
      averagePhrasesPerCard: shuffledChallenges.length / selectedCards.length,
      upright: shuffledChallenges.filter(c => c.orientation === 'upright').length,
      reversed: shuffledChallenges.filter(c => c.orientation === 'reversed').length
    });
    
    setGameCards(selectedCards);
    setPhraseChallenges(shuffledChallenges);
    setCurrentChallengeIndex(0);
    cardAttemptsRef.current = []; // Reset card attempts
    setGameStats({
      correctMatches: 0,
      incorrectMatches: 0,
      totalTime: 0,
      score: 0
    });
    setGameStartTime(Date.now());
    setGameActive(true);
    setGameComplete(false);
  }, [difficulty, filteredCards, userProgress]);

  // Update individual card progress based on attempts
  const updateCardProgress = async (attempts: CardAttempt[]) => {
    console.log('updateCardProgress called with:', { userId, attemptsCount: attempts.length, attempts });
    if (!userId || attempts.length === 0) {
      console.log('Skipping card progress update:', { hasUserId: !!userId, attemptsLength: attempts.length });
      return;
    }

    // Group attempts by card and orientation
    const cardProgress: Record<string, { correct: number; total: number; orientation: 'upright' | 'reversed' }> = {};
    
    console.log('Processing attempts...');
    attempts.forEach(attempt => {
      const key = `${attempt.cardId}-${attempt.orientation}`;
      if (!cardProgress[key]) {
        cardProgress[key] = { correct: 0, total: 0, orientation: attempt.orientation };
      }
      cardProgress[key].total++;
      if (attempt.isCorrect) {
        cardProgress[key].correct++;
      }
    });
    
    console.log('Grouped card progress:', cardProgress);
    console.log('Number of card/orientation combinations to update:', Object.keys(cardProgress).length);

    // Update progress for each card/orientation combination
    console.log('Starting to create update promises...');
    const updatePromises = Object.entries(cardProgress).map(async ([key, data]) => {
      console.log(`Processing key: ${key}, data:`, data);
      // Split key and rejoin all parts except the last one (which is the orientation)
      const parts = key.split('-');
      const cardId = parts.slice(0, -1).join('-'); // Everything except the last part
      const card = gameCards.find(c => c.id === cardId);
      if (!card) {
        console.log(`Card not found for id: ${cardId}`);
        return;
      }
      console.log(`Found card: ${card.name} for key: ${key}`);

      // Individual card scoring: only 10% of matching exercise performance
      const accuracy = data.correct / data.total;
      const score = Math.round(accuracy * 10); // 0-10 points (10% of matching exercise)
      
      console.log(`Updating progress for ${card.name} (${data.orientation}):`, {
        correct: data.correct,
        total: data.total,
        accuracy: (data.correct / data.total) * 100,
        calculatedScore: score,
        cardId,
        orientation: data.orientation
      });
      
      try {
        const response = await fetch('/api/tarot/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            cardId,
            cardOrientation: data.orientation,
            situation: `Matching exercise: ${data.total} attempts (${data.correct} correct)`,
            interpretation: `Card matching performance: ${data.correct}/${data.total} correctly identified`,
            cardMeaning: data.orientation === 'upright' ? card.uprightMeaning : card.reversedMeaning,
            cardKeywords: data.orientation === 'upright' ? card.keywords.upright : card.keywords.reversed,
            aiConfig: aiConfig, // Use proper AI config
            overrideScore: score // Force specific score based on matching performance
          })
        });
        
        console.log(`API call completed for ${card.name} (${data.orientation}), status: ${response.status}`);
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Failed to update progress for ${card.name} (${data.orientation}): HTTP ${response.status}`, errorText);
        } else {
          const result = await response.json();
          console.log(`Progress updated successfully for ${card.name} (${data.orientation}):`, result);
        }
      } catch (error) {
        console.error(`Failed to update progress for ${card.name} (${data.orientation}):`, error);
      }
    });

    await Promise.all(updatePromises);
  };

  // Handle card selection for current phrase
  const handleCardSelect = (cardId: string) => {
    console.log('Card clicked:', {
      cardId,
      gameActive,
      gameComplete,
      currentChallengeIndex,
      totalChallenges: phraseChallenges.length,
      canClick: gameActive && !gameComplete && currentChallengeIndex < phraseChallenges.length
    });
    
    if (!gameActive || gameComplete || currentChallengeIndex >= phraseChallenges.length) {
      console.log('Click blocked - game state issue');
      return;
    }
    
    const currentChallenge = phraseChallenges[currentChallengeIndex];
    const isCorrect = cardId === currentChallenge.correctCardId;
    
    // Record this attempt for progress tracking
    const attempt: CardAttempt = {
      cardId,
      orientation: currentChallenge.orientation,
      isCorrect,
      phrase: currentChallenge.phrase
    };
    cardAttemptsRef.current = [...cardAttemptsRef.current, attempt];
    
    if (isCorrect) {
      // Correct answer!
      const cardName = gameCards.find(c => c.id === cardId)?.name || 'Card';
      setMatchToastMessage(`Correct! ${cardName}`);
      setShowMatchToast(true);
      
      setGameStats(prev => ({
        ...prev,
        correctMatches: prev.correctMatches + 1
      }));
      
      // Move to next challenge after a brief delay
      setTimeout(() => {
        setCurrentChallengeIndex(prev => prev + 1);
      }, 1500);
    } else {
      // Incorrect answer
      setGameStats(prev => ({
        ...prev,
        incorrectMatches: prev.incorrectMatches + 1
      }));
      
      // Show incorrect feedback
      setMatchToastMessage(`Try again! That's not the right card.`);
      setShowMatchToast(true);
    }
  };

  // Check if game is complete
  useEffect(() => {
    if (gameActive && currentChallengeIndex >= phraseChallenges.length && phraseChallenges.length > 0) {
      const endTime = Date.now();
      const totalTime = gameStartTime ? (endTime - gameStartTime) / 1000 : 0;
      
      // Simple scoring: correct minus incorrect (can be negative to reduce points)
      const accuracy = gameStats.correctMatches / (gameStats.correctMatches + gameStats.incorrectMatches);
      const finalScore = gameStats.correctMatches - gameStats.incorrectMatches;
      
      console.log('Matching exercise completed:', {
        correctMatches: gameStats.correctMatches,
        incorrectMatches: gameStats.incorrectMatches,
        totalPhrases: phraseChallenges.length,
        finalScore: `${gameStats.correctMatches} - ${gameStats.incorrectMatches} = ${finalScore}`,
        totalTime: Math.round(totalTime) + 's',
        difficulty
      });
      
      setGameStats(prev => ({
        ...prev,
        totalTime,
        score: finalScore
      }));
      setGameActive(false);
      setGameComplete(true);
      
      // Update individual card progress and award total points
      if (userId) {
        console.log('Starting progress updates for userId:', userId);
        console.log('Card attempts to process:', cardAttemptsRef.current.length);
        console.log('All card attempts:', cardAttemptsRef.current);
        
        // Update individual card mastery progress
        const progressPromise = updateCardProgress(cardAttemptsRef.current);
        
        // Award calculated points to user's tarot progress
        const pointsPromise = fetch('/api/tarot/award-points', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            points: finalScore,
            source: 'matching_exercise',
            details: {
              difficulty,
              phrasesCompleted: phraseChallenges.length,
              score: finalScore,
              time: totalTime,
              correctMatches: gameStats.correctMatches,
              incorrectMatches: gameStats.incorrectMatches,
              accuracy: accuracy * 100
            }
          })
        }).then(response => {
          console.log('Award points response:', response.status);
          return response.json();
        }).then(result => {
          console.log('Points awarded successfully:', result);
        }).catch(error => {
          console.error('Failed to award points:', error);
        });

        // Wait for both operations to complete, then trigger refresh and close modal
        Promise.all([progressPromise, pointsPromise]).finally(() => {
          console.log('All progress updates completed, triggering refresh and closing modal');
          // Trigger UI refresh callback and close modal after a short delay
          setTimeout(() => {
            if (onComplete) {
              onComplete();
            }
            // Close the modal automatically
            onClose();
          }, 500);
        });
      }
    }
  }, [currentChallengeIndex, phraseChallenges.length, gameActive, gameStartTime, gameStats.correctMatches, gameStats.incorrectMatches, difficulty, userId]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen && filteredCards.length > 0) {
      initializeGame();
    }
  }, [isOpen, initializeGame]); // Now uses proper memoized initializeGame

  if (!isOpen) return null;

  return (
    <>
      <Modal
        isOpen
        isDismissable={!gameActive}
        size="xl"
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <ModalHeader title="Tarot Card Matching Practice" description="Match tarot cards with their names to improve recognition" />
        <ModalBody>
          {!gameActive && !gameComplete && (
            <div>
              <h3 className="mb-4 text-body-semibold text-text-primary">Choose Difficulty</h3>
              <div className="mb-6 grid grid-cols-3 gap-3">
                {(["easy", "medium", "hard"] as const).map((level) => {
                  const settings = getDifficultySettings(level);
                  return (
                    <Button
                      key={level}
                      type="button"
                      variant={difficulty === level ? "primary" : "secondary"}
                      className="h-auto w-full whitespace-normal py-3"
                      onClick={() => setDifficulty(level)}
                    >
                      <span className="flex flex-col items-center">
                        <span className="text-body-semibold capitalize">{level}</span>
                        <span className="text-caption-1-regular opacity-80">{settings.cardCount} cards</span>
                      </span>
                    </Button>
                  );
                })}
              </div>
              <Button type="button" variant="primary" className="w-full" disabled={filteredCards.length === 0} onClick={initializeGame}>
                {filteredCards.length === 0 ? "No cards available" : "Start Matching Exercise"}
              </Button>
            </div>
          )}

          {gameComplete && (
            <div className="text-center">
              <div className="mb-4 text-6xl">{"\u{1F389}"}</div>
              <h3 className="mb-4 text-title-1-semibold text-text-primary">Exercise Complete!</h3>
              <div className="mb-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border-button-default p-3" style={{ backgroundColor: "var(--color-brand-green)" }}>
                  <div className="text-body-medium text-text-primary">Phrases Completed</div>
                  <div className="text-title-1-semibold text-text-primary">{phraseChallenges.length}</div>
                </div>
                <div className="rounded-xl border border-border-error-default bg-background-tertiary-error p-3">
                  <div className="text-body-medium text-text-primary">Incorrect Attempts</div>
                  <div className="text-title-1-semibold text-text-primary">{gameStats.incorrectMatches}</div>
                </div>
                <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
                  <div className="text-body-medium text-text-primary">Time Taken</div>
                  <div className="text-title-1-semibold text-text-primary">{Math.round(gameStats.totalTime)}s</div>
                </div>
                <div className="rounded-xl border border-border-button-default bg-background-primary-default p-3">
                  <div className="text-body-medium text-text-primary">Final Score</div>
                  <div className="text-title-1-semibold text-text-primary">{gameStats.score}</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="primary" className="flex-1" onClick={initializeGame}>
                  Play Again
                </Button>
                <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          )}

          {gameActive && (
            <div>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div>
                  <h3 className="mb-4 text-center text-body-semibold text-text-primary">{"\u{1F0CF} Tarot Cards"}</h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-3">
                    {gameCards.map((card) => {
                      const currentChallenge = phraseChallenges[currentChallengeIndex];
                      const cardOrientation = currentChallenge?.orientation || "upright";
                      return (
                        <Button
                          key={card.id}
                          type="button"
                          variant="ghost"
                          className="relative aspect-[2/3] h-auto w-full p-1"
                          aria-label={"Select card " + card.name}
                          onClick={() => handleCardSelect(card.id)}
                        >
                          <span className="relative block size-full">
                            <Image
                              src={getCachedImageSrc(getCardImagePath(card.id))}
                              alt={card.name}
                              fill
                              className={"object-contain transition-transform " + (cardOrientation === "reversed" ? "rotate-180" : "")}
                              sizes="200px"
                              loading="lazy"
                              quality={75}
                            />
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 text-center text-body-semibold text-text-primary">{"\u{1F4D6} Match This Meaning"}</h3>
                  <div className="rounded-2xl bg-text-primary p-6 text-center text-text-white">
                    {phraseChallenges.length > 0 && currentChallengeIndex < phraseChallenges.length ? (
                      <>
                        <div className="mb-4 text-body-2-regular opacity-70">
                          Challenge {currentChallengeIndex + 1} of {phraseChallenges.length}
                        </div>
                        <p className="text-body-regular">&ldquo;{phraseChallenges[currentChallengeIndex].phrase}&rdquo;</p>
                        <div className="mt-4 text-body-2-regular opacity-70">Click the card that matches this meaning</div>
                      </>
                    ) : (
                      <p className="text-body-regular">Click the card that matches this meaning phrase</p>
                    )}
                  </div>
                  <div className="mt-6 flex gap-3">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-border-button-default px-4 py-3" style={{ backgroundColor: "var(--color-brand-green)" }}>
                      <span className="flex size-10 items-center justify-center rounded-full bg-background-primary-default text-title-3-semibold text-text-primary">{"\u2713"}</span>
                      <div>
                        <div className="text-caption-1-medium uppercase tracking-wide text-text-secondary">Correct</div>
                        <div className="text-title-3-semibold text-text-primary">{gameStats.correctMatches}</div>
                      </div>
                    </div>
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-border-button-default px-4 py-3" style={{ backgroundColor: "var(--color-brand-yellow)" }}>
                      <span className="flex size-10 items-center justify-center rounded-full bg-background-primary-default text-title-3-semibold text-text-primary">{"\u2717"}</span>
                      <div>
                        <div className="text-caption-1-medium uppercase tracking-wide text-text-secondary">Incorrect</div>
                        <div className="text-title-3-semibold text-text-primary">{gameStats.incorrectMatches}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-8 text-center text-body-2-regular text-text-secondary">
                Read the phrase and click the card that best matches its meaning.
              </p>
            </div>
          )}
        </ModalBody>
      </Modal>
      <StatusToast
        title="Great Match!"
        message={matchToastMessage}
        status="success"
        isVisible={showMatchToast}
        onHide={() => setShowMatchToast(false)}
        duration={2000}
      />
    </>
  );
}