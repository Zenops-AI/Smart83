import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback, useMemo } from 'react';
import { useSwipeGesture, useMouseSwipeGesture } from '@/hooks/useSwipeGesture';
import { JobCard } from './JobCard';
import { Loader2 } from 'lucide-react';

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  description: string | null;
  requirements: unknown;
  formType: string | null;
  requiredDocuments?: unknown;
  externalUrl?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SwipeDeckProps {
  jobs: Job[];
  isLoading?: boolean;
  onApply: (jobId: number) => void;
  onDismiss: (jobId: number) => void;
  onViewDetails: (job: Job) => void;
  onEmpty?: () => void;
}

/**
 * SwipeDeck Component - Manages a stack of swipeable job cards
 * Supports both touch and mouse gestures
 */
export function SwipeDeck({
  jobs,
  isLoading = false,
  onApply,
  onDismiss,
  onViewDetails,
  onEmpty,
}: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | 'none'>('none');
  const [isAnimating, setIsAnimating] = useState(false);

  // Get current and next cards
  const currentCard = useMemo(() => jobs[currentIndex], [jobs, currentIndex]);
  const nextCard = useMemo(() => jobs[currentIndex + 1], [jobs, currentIndex]);

  const handleSwipeRight = useCallback(() => {
    if (!currentCard || isAnimating) return;
    setIsAnimating(true);
    onApply(currentCard.id);
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setSwipeOffset(0);
      setSwipeDirection('none');
      setIsAnimating(false);
    }, 300);
  }, [currentCard, isAnimating, onApply]);

  const handleSwipeLeft = useCallback(() => {
    if (!currentCard || isAnimating) return;
    setIsAnimating(true);
    onDismiss(currentCard.id);
    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setSwipeOffset(0);
      setSwipeDirection('none');
      setIsAnimating(false);
    }, 300);
  }, [currentCard, isAnimating, onDismiss]);

  const handleTap = useCallback(() => {
    if (currentCard) {
      onViewDetails(currentCard);
    }
  }, [currentCard, onViewDetails]);

  // Touch gesture handling
  const touchGesture = useSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    onTap: handleTap,
  });

  // Mouse gesture handling (for desktop)
  const mouseGesture = useMouseSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    onTap: handleTap,
  });

  // Update swipe offset during drag
  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      touchGesture.handlers.onTouchMove(e);
      const touch = e.touches[0];
      const startX = (e.currentTarget as HTMLElement).getBoundingClientRect().left;
      const currentX = touch.clientX;
      const offset = currentX - startX - 200; // Approximate center
      setSwipeOffset(offset);

      // Determine direction
      if (offset > 20) {
        setSwipeDirection('right');
      } else if (offset < -20) {
        setSwipeDirection('left');
      } else {
        setSwipeDirection('none');
      }
    },
    [touchGesture.handlers]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!mouseGesture.swipeState.isDragging) return;
      mouseGesture.handlers.onMouseMove(e);
      const container = e.currentTarget as HTMLElement;
      const startX = container.getBoundingClientRect().left;
      const currentX = e.clientX;
      const offset = currentX - startX - 200;
      setSwipeOffset(offset);

      if (offset > 20) {
        setSwipeDirection('right');
      } else if (offset < -20) {
        setSwipeDirection('left');
      } else {
        setSwipeDirection('none');
      }
    },
    [mouseGesture.handlers, mouseGesture.swipeState.isDragging]
  );

  // Check if deck is empty
  if (jobs.length === 0 && !isLoading) {
    onEmpty?.();
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg font-medium">No more jobs to discover</p>
          <p className="text-gray-500 text-sm mt-2">Check back later for more opportunities</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full"
      onTouchStart={touchGesture.handlers.onTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={touchGesture.handlers.onTouchEnd}
      onMouseDown={mouseGesture.handlers.onMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={mouseGesture.handlers.onMouseUp}
      onMouseLeave={mouseGesture.handlers.onMouseUp}
    >
      <AnimatePresence mode="wait">
        {currentCard && (
          <motion.div
            key={currentCard.id}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <JobCard
              {...currentCard}
              onApply={handleSwipeRight}
              onDismiss={handleSwipeLeft}
              onViewDetails={handleTap}
              swipeOffset={swipeOffset}
              swipeDirection={swipeDirection}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next card preview (stacked effect) */}
      {nextCard && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{
            y: swipeOffset === 0 ? 12 : 12 + Math.abs(swipeOffset) * 0.1,
            scale: swipeOffset === 0 ? 0.97 : 0.97 - Math.abs(swipeOffset) * 0.001,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <div className="w-full h-full rounded-2xl bg-white shadow-md opacity-50" />
        </motion.div>
      )}

      {/* Deck counter */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-xs text-gray-600 pointer-events-none">
        <span className="font-medium">
          {currentIndex + 1} / {jobs.length}
        </span>
        <span className="text-gray-500">
          {jobs.length - currentIndex - 1} remaining
        </span>
      </div>
    </div>
  );
}
