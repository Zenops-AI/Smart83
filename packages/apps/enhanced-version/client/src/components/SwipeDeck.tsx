import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { JobCard } from './JobCard';

interface SwipeDeckProps {
  jobs: any[];
  onApply: (job: any) => void;
  onDismiss: (job: any) => void;
  onViewDetails?: (job: any) => void;
}

/**
 * Smart83 Swipe Deck Component - Carousel Style
 * 
 * Design Philosophy: Civic Minimalism
 * - Smooth carousel swiping with Framer Motion
 * - Real-time gesture feedback (APPLY/PASS labels)
 * - Touch and mouse support
 * - Optimistic UI: card removed before API response
 */
export function SwipeDeck({ jobs, onApply, onDismiss }: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentJob = jobs[currentIndex];
  const remainingJobs = jobs.length - currentIndex - 1;

  // Handle swipe completion
  const handleSwipeComplete = (direction: 'left' | 'right') => {
    if (isAnimating || !currentJob) return;

    setIsAnimating(true);

    if (direction === 'right') {
      onApply(currentJob);
    } else {
      onDismiss(currentJob);
    }

    // Move to next card
    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setDragX(0);
      setIsAnimating(false);
    }, 300);
  };

  // Handle drag end
  const handleDragEnd = (event: any, info: any) => {
    if (!info || !info.offset || !info.velocity) {
      setDragX(0);
      return;
    }

    const swipeThreshold = 80;
    const velocity = info.velocity.x || 0;
    const offsetX = info.offset.x || 0;

    if (Math.abs(offsetX) > swipeThreshold || Math.abs(velocity) > 500) {
      handleSwipeComplete(offsetX > 0 ? 'right' : 'left');
    } else {
      // Snap back if didn't meet threshold
      setDragX(0);
    }
  };

  if (!currentJob) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-bold text-foreground mb-2">
            No more jobs
          </h2>
          <p className="text-muted-foreground">
            Check back soon for new opportunities
          </p>
        </div>
      </div>
    );
  }

  // Calculate rotation and opacity based on drag
  const rotation = (dragX / 100) * 10;
  const opacity = 1 - Math.abs(dragX) / 500;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-background flex items-center justify-center overflow-hidden"
    >
      {/* Card Stack */}
      <div className="relative w-full max-w-md h-96 perspective">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentJob.id}
            className="absolute inset-0"
            drag="x"
            dragElastic={0.2}
            dragConstraints={{ left: 0, right: 0 }}
            onDrag={(e, info) => setDragX(info.offset.x)}
            onDragEnd={handleDragEnd}
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: dragX, rotate: rotation }}
            exit={{ opacity: 0, x: dragX > 0 ? 400 : -400 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
              mass: 1,
            }}
          >
            {/* Gesture Feedback Overlay */}
            <div
              className={`absolute inset-0 flex items-center justify-center pointer-events-none rounded-lg transition-all duration-100 ${
                dragX > 0
                  ? 'bg-emerald-500/5'
                  : dragX < 0
                    ? 'bg-red-500/5'
                    : ''
              }`}
              style={{
                opacity: Math.min(Math.abs(dragX) / 150, 0.4),
              }}
            >
              {dragX > 0 && (
                <span className="text-2xl font-serif font-bold text-emerald-600">
                  APPLY
                </span>
              )}
              {dragX < 0 && (
                <span className="text-2xl font-serif font-bold text-red-600">
                  DISMISS
                </span>
              )}
            </div>

            {/* Job Card */}
            <JobCard
              job={currentJob}
              isActive={true}
              onApply={() => handleSwipeComplete('right')}
              onDismiss={() => handleSwipeComplete('left')}
            />
          </motion.div>
        </AnimatePresence>

        {/* Stack Indicator - Show next cards slightly offset */}
        {remainingJobs > 0 && (
          <>
            <motion.div
              className="absolute inset-0 rounded-lg border border-border bg-card"
              initial={{ y: 8, opacity: 0.5 }}
              animate={{ y: 8, opacity: 0.5 }}
              style={{
                zIndex: -1,
              }}
            />
            {remainingJobs > 1 && (
              <motion.div
                className="absolute inset-0 rounded-lg border border-border bg-card"
                initial={{ y: 16, opacity: 0.25 }}
                animate={{ y: 16, opacity: 0.25 }}
                style={{
                  zIndex: -2,
                }}
              />
            )}
          </>
        )}
      </div>

      {/* Job Counter */}
      {jobs.length > 0 && (
        <div className="absolute top-8 right-8 text-sm text-muted-foreground font-mono">
          {currentIndex + 1} / {jobs.length}
        </div>
      )}

      {/* Swipe Hint */}
      {jobs.length > 0 && (
        <div className="absolute bottom-8 left-0 right-0 flex justify-center text-xs text-muted-foreground">
          <span>Swipe to browse</span>
        </div>
      )}
    </div>
  );
}
