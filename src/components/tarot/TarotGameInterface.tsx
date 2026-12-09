/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { TarotCard } from '@/data/tarotCards';
import { getCardImagePath } from '@/utils/tarotImageMapping';
import { useTarotGameInterface } from '@/hooks/useTarotGameInterface';
import { calculateLevelProgress, getPointsToNextLevel } from '@/components/tarot/LevelBadge';
import Image from 'next/image';
import StatusToast from '@/components/reusable/StatusToast';

interface GameState {
  isPlaying: boolean;
  currentCard: TarotCard | null;
  cardOrientation: 'upright' | 'reversed';
  situation: string;
  userInterpretation: string;
  feedback: string | null;
  score: number;
  cardsCompleted: number;
  isLoading: boolean;
}

interface TarotGameInterfaceProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  endGame: () => void;
  submitInterpretation: () => Promise<void>;
  nextCard: () => void;
  userId?: string;
  canPlayMore?: boolean;
  remainingPlays?: number;
  onShowUsageLimit?: () => void;
}

export default function TarotGameInterface({
  gameState,
  setGameState,
  endGame,
  submitInterpretation,
  nextCard,
  userId,
  canPlayMore = true,
  remainingPlays,
  onShowUsageLimit
}: TarotGameInterfaceProps) {
  // Use the extracted hook for all component logic
  const {
    userRanking,
    totalPlayers,
    showHints,
    isFirstTimeCard,
    userProgress,
    situationLoadingToast,
    errorToast,
    evaluationLoadingToast,
    isGenerating,
    generateNewSituation,
    toggleHints,
    updateUserInterpretation,
    setSituationLoadingToast,
    setErrorToast,
    setEvaluationLoadingToast,
    aiConfig,
    hasValidConfig
  } = useTarotGameInterface(gameState, setGameState, userId);

  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      <div className="px-6 py-12">
        {/* AI Configuration Warning */}
        {!hasValidConfig && (
          <div className="mb-6 bg-[var(--color-brand-yellow)] border border-border-button-default p-4 rounded-2xl">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="font-bold text-text-primary">AI Configuration Required</h3>
                <p className="text-text-primary font-inter text-sm">
                  AI features are currently limited. An administrator needs to configure the AI settings 
                  with a valid API key to enable situation generation and interpretation feedback.
                </p>
                {aiConfig?.provider && (
                  <p className="text-text-primary font-inter text-xs mt-1">
                    Current config: {aiConfig.provider} - {aiConfig.model} (API key: {aiConfig.apiKey ? 'Present' : 'Missing'})
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
        
        {gameState.currentCard && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Card Display */}
            <div>
              <div className="flex gap-6 mb-6">
                {/* Card Image */}
                <div className="w-48 h-72 relative flex-shrink-0">
                  <Image
                    src={getCardImagePath(gameState.currentCard.id)}
                    alt={`${gameState.currentCard.name} (${gameState.cardOrientation})`}
                    fill
                    className={`object-contain transition-transform duration-300 ${
                      gameState.cardOrientation === 'reversed' ? 'rotate-180' : ''
                    }`}
                    sizes="192px"
                  />
                  {/* Orientation indicator */}
                  <div className="absolute top-2 right-2 bg-text-primary text-text-white px-2 py-1 text-xs font-inter">
                    {gameState.cardOrientation === 'upright' ? '↑' : '↓'}
                  </div>
                </div>

                {/* Card Description */}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2 text-text-primary">
                    {gameState.currentCard.name}
                    <span className="ml-2 text-sm font-inter text-text-tertiary">
                      ({gameState.cardOrientation})
                    </span>
                  </h2>
                  <div className="text-text-secondary mb-4 font-inter">
                    {gameState.currentCard.type}
                    {gameState.currentCard.suit && ` • ${gameState.currentCard.suit}`}
                  </div>
                  <div className="text-sm text-text-secondary font-inter">
                    {gameState.currentCard.element && `Element: ${gameState.currentCard.element}`}
                  </div>
                </div>
              </div>

              {/* Traditional Meaning - only shown after evaluation */}
              {gameState.feedback && (
                <div className="bg-background-primary-default border border-separator-border p-4 mt-6 rounded-2xl">
                  <h4 className="font-semibold mb-2 text-text-primary">
                    Traditional Meaning ({gameState.cardOrientation})
                  </h4>
                  <p className="text-text-secondary mb-3 font-inter">
                    {gameState.cardOrientation === 'upright' 
                      ? gameState.currentCard.uprightMeaning 
                      : gameState.currentCard.reversedMeaning}
                  </p>
                  <div className="text-sm">
                    <span className="font-semibold text-text-primary">Keywords: </span>
                    <span className="text-text-secondary font-inter">
                      {gameState.cardOrientation === 'upright'
                        ? gameState.currentCard.keywords.upright.join(', ')
                        : gameState.currentCard.keywords.reversed.join(', ')}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Main Content */}
            <div>
              {/* Situation */}
              <div className="bg-blue-200 border border-separator-border p-6 mb-6 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text-primary">📖 Situation</h3>
                  <button
                    onClick={() => generateNewSituation()}
                    disabled={isGenerating || gameState.isLoading}
                    className="px-3 py-1 text-sm bg-background-primary-default text-text-primary border border-separator-border hover:bg-accent-600 hover:text-text-white disabled:bg-background-tertiary-default disabled:cursor-not-allowed transition-all duration-300 font-inter rounded-xl"
                  >
                    {isGenerating || gameState.isLoading ? '⏳' : '↻'}
                  </button>
                </div>
                <p className="text-text-primary font-inter">{gameState.situation}</p>
              </div>

              {!gameState.feedback ? (
                <div>
                  <h3 className="text-xl font-bold mb-4 text-text-primary">Your Interpretation</h3>
                  <p className="text-text-secondary mb-4 font-inter">
                    How would you interpret this {gameState.cardOrientation} card in the given situation? Consider the traditional meanings and how they apply to the specific context.
                  </p>
                  <textarea
                    value={gameState.userInterpretation}
                    onChange={(e) => updateUserInterpretation(e.target.value)}
                    placeholder="Write your interpretation here... Consider what guidance this card would offer in this situation."
                    className="w-full h-40 p-4 border border-separator-border font-inter resize-none focus:outline-none focus:ring-2 focus:ring-black rounded-2xl"
                  />
                  {gameState.userInterpretation.trim() && (
                    <button
                      onClick={() => {
                        setEvaluationLoadingToast(true);
                        submitInterpretation().finally(() => {
                          setEvaluationLoadingToast(false);
                        });
                      }}
                      disabled={gameState.isLoading}
                      className="w-full mt-4 bg-background-primary-default text-text-primary px-6 py-3 font-semibold border border-separator-border hover:bg-accent-600 hover:text-text-white disabled:bg-background-primary-disabled disabled:cursor-not-allowed transition-all duration-300 font-inter rounded-xl"
                    >
                      {gameState.isLoading ? 'Evaluating...' : 'Submit Interpretation'}
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-bold mb-4 text-text-primary">AI Feedback</h3>
                  <div className="bg-[var(--color-brand-green-strong)] border border-separator-border p-6 mb-6 rounded-2xl">
                    <div className="text-text-primary font-inter space-y-4">
                      {gameState.feedback.split('\n\n').map((section, index) => {
                        // Clean up asterisks and markdown formatting
                        const cleanSection = section
                          .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold asterisks
                          .replace(/\*(.*?)\*/g, '$1')     // Remove italic asterisks
                          .replace(/^\*\s+/gm, '• ')       // Convert bullet asterisks to bullets
                          .trim();

                        return (
                          <div key={index}>
                            {cleanSection.startsWith('EXPERT EXAMPLE:') ? (
                              <div>
                                <h4 className="font-bold mb-2 text-accent-800">Expert Example:</h4>
                                <div className="bg-accent-50 p-3 border-l-4 border-blue-400 italic">
                                  {cleanSection.replace('EXPERT EXAMPLE:', '').trim()}
                                </div>
                              </div>
                            ) : cleanSection.startsWith('TRADITIONAL MEANING:') ? (
                              <div>
                                <h4 className="font-bold mb-2 text-text-primary">Card Meaning:</h4>
                                <p className="bg-[var(--color-brand-lavender)] p-3 border-l-4 border-purple-400">
                                  {cleanSection.replace('TRADITIONAL MEANING:', '').trim()}
                                </p>
                              </div>
                            ) : cleanSection.startsWith('SAMPLE INTERPRETATION:') ? (
                              <div>
                                <h4 className="font-bold mb-2 text-accent-800">Expert Example:</h4>
                                <div className="bg-accent-50 p-3 border-l-4 border-blue-400 italic">
                                  {cleanSection.replace('SAMPLE INTERPRETATION:', '').trim()}
                                </div>
                              </div>
                            ) : (
                              <div className="leading-relaxed" dangerouslySetInnerHTML={{
                                __html: cleanSection
                                  .replace(/\n/g, '<br>')
                                  .replace(/• /g, '<span class="inline-block w-2 h-2 bg-gray-600 rounded-full mr-2 mb-1"></span>')
                              }} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>


                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setSituationLoadingToast(true);
                        nextCard();
                      }}
                      className="flex-1 bg-background-primary-default text-text-primary px-6 py-3 font-semibold border border-separator-border hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-inter rounded-xl"
                    >
                      Next Card
                    </button>
                    <button
                      onClick={endGame}
                      className="px-6 py-3 bg-background-primary-default text-text-primary border border-separator-border font-semibold hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-inter rounded-xl"
                    >
                      End Game
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Hints Section */}
            <div>
              <div className="bg-background-secondary-default border border-separator-border p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-text-primary">Beginner Hints</h3>
                  <button
                    onClick={toggleHints}
                    className="px-3 py-1 text-sm bg-accent-600 text-text-white border border-separator-border hover:bg-background-primary-hover hover:text-text-primary transition-all duration-300 font-inter rounded-xl"
                  >
                    {showHints ? 'Hide' : 'Show'}
                  </button>
                </div>

                {isFirstTimeCard && (
                  <div className="bg-[var(--color-brand-yellow)] border border-border-button-default p-3 mb-4 rounded-xl">
                    <p className="text-sm text-text-primary font-inter">
                      🔥 First time encountering this card! Take your time to study it.
                    </p>
                  </div>
                )}

                {showHints && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-text-primary mb-2">Card Type</h4>
                      <p className="text-sm text-text-secondary font-inter">
                        {gameState.currentCard.type === 'Major Arcana'
                          ? 'Major Arcana cards represent major life themes, spiritual lessons, and karmic influences.'
                          : `Minor Arcana ${gameState.currentCard.suit} cards relate to ${gameState.currentCard.suit === 'Cups' ? 'emotions, relationships, and intuition' : gameState.currentCard.suit === 'Wands' ? 'passion, creativity, and action' : gameState.currentCard.suit === 'Pentacles' ? 'material matters, work, and resources' : 'thoughts, communication, and challenges'}.`
                        }
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-text-primary mb-2">Card Meaning ({gameState.cardOrientation})</h4>
                      <p className="text-sm text-text-secondary font-inter mb-3">
                        {gameState.cardOrientation === 'upright' 
                          ? gameState.currentCard.uprightMeaning 
                          : gameState.currentCard.reversedMeaning}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-text-primary mb-2">Key Themes ({gameState.cardOrientation})</h4>
                      <div className="flex flex-wrap gap-1">
                        {(gameState.cardOrientation === 'upright' 
                          ? gameState.currentCard.keywords.upright 
                          : gameState.currentCard.keywords.reversed
                        ).slice(0, 4).map((keyword, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-text-primary text-text-white text-xs font-inter"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-text-primary mb-2">Interpretation Tips</h4>
                      <ul className="text-sm text-text-secondary space-y-1 font-inter">
                        {gameState.cardOrientation === 'upright' ? (
                          <>
                            <li>• Focus on the card's positive, flowing energy</li>
                            <li>• Consider the natural expression of the card's themes</li>
                            <li>• Think about growth, action, or manifestation</li>
                            <li>• Look for opportunities and forward movement</li>
                          </>
                        ) : (
                          <>
                            <li>• Consider blocked, delayed, or internal energy</li>
                            <li>• Think about lessons learned or past experiences</li>
                            <li>• Look for what needs to be released or healed</li>
                            <li>• Consider alternative perspectives or hidden aspects</li>
                          </>
                        )}
                      </ul>
                    </div>

                    {gameState.currentCard.element && (
                      <div>
                        <h4 className="font-semibold text-text-primary mb-2">Elemental Energy</h4>
                        <p className="text-sm text-text-secondary font-inter">
                          {gameState.currentCard.element} energy: {gameState.currentCard.element === 'Fire' ? 'Passion, action, inspiration' : gameState.currentCard.element === 'Water' ? 'Emotion, intuition, relationships' : gameState.currentCard.element === 'Air' ? 'Thoughts, communication, ideas' : 'Practical matters, resources, stability'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Game Stats */}
              <div className="mt-6 pt-6 border-t-2 border-separator-border">
                <h3 className="text-lg font-bold text-text-primary mb-4">Game Progress</h3>
                <div className="flex gap-6 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-text-primary">
                      {userRanking ? `#${userRanking}` : '—'}
                    </div>
                    <div className="text-sm text-text-tertiary font-inter">
                      Rank {totalPlayers > 0 && `of ${totalPlayers}`}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-text-primary">{gameState.cardsCompleted}</div>
                    <div className="text-sm text-text-tertiary font-inter">Cards</div>
                  </div>
                </div>
              </div>

              {/* User Level Progress */}
              <div className="mt-4 p-4 bg-background-primary-default border border-separator-border rounded-2xl">
                <h4 className="font-semibold text-text-primary mb-3">Level Progress</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-inter text-text-primary">Current Level:</span>
                    <span className="font-bold text-text-primary">{userProgress.level}</span>
                  </div>
                  <div className="w-full bg-background-tertiary-default h-2 border border-separator-border">
                    <div
                      className="bg-text-primary h-full transition-all duration-300"
                      style={{ width: `${calculateLevelProgress(userProgress.totalScore)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-xs text-text-secondary font-inter">
                    <span>{userProgress.totalScore.toLocaleString()} points</span>
                    <span>{getPointsToNextLevel(userProgress.totalScore).toLocaleString()} to next level</span>
                  </div>
                </div>
              </div>

              {/* End Game Button */}
              <button
                onClick={endGame}
                className="w-full mt-6 px-4 py-3 bg-background-primary-default text-text-primary border border-separator-border font-semibold hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-inter rounded-xl"
              >
                End Game
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status Toast for situation loading */}
      <StatusToast
        title="Generating Situation"
        message="Creating a unique scenario for your card..."
        status="loading"
        isVisible={situationLoadingToast}
        onHide={() => setSituationLoadingToast(false)}
      />

      {/* Status Toast for errors */}
      <StatusToast
        title="Generation Failed"
        message={errorToast.message}
        status="error"
        isVisible={errorToast.visible}
        onHide={() => setErrorToast({ visible: false, message: '' })}
        duration={5000}
      />

      {/* Status Toast for evaluation */}
      <StatusToast
        title="Evaluating Interpretation"
        message="Your interpretation is being analyzed by our expert AI tarot reader..."
        status="loading"
        isVisible={evaluationLoadingToast}
        onHide={() => setEvaluationLoadingToast(false)}
      />
    </div>
  );
}