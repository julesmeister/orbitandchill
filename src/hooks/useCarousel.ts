/* eslint-disable @typescript-eslint/no-unused-vars */
import { useCallback, useEffect, useRef, useState } from "react";

interface UseCarouselProps {
  itemCount: number;
  autoScrollInterval?: number;
  pauseOnInteraction?: number;
  paused?: boolean;
}

export function useCarousel({ itemCount, autoScrollInterval = 5000, pauseOnInteraction = 10000, paused = false }: UseCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCurrentIndex((index) => Math.min(index, Math.max(itemCount - 1, 0)));
  }, [itemCount]);

  useEffect(() => {
    if (itemCount <= 1 || paused || interactionPaused) return;
    const timer = setInterval(() => setCurrentIndex((index) => (index + 1) % itemCount), autoScrollInterval);
    return () => clearInterval(timer);
  }, [itemCount, autoScrollInterval, paused, interactionPaused]);

  useEffect(() => () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  }, []);

  const goToIndex = useCallback((index: number) => {
    if (index < 0 || index >= itemCount) return;
    setCurrentIndex(index);
    setInteractionPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setInteractionPaused(false), pauseOnInteraction);
  }, [itemCount, pauseOnInteraction]);

  return { currentIndex, goToIndex };
}
