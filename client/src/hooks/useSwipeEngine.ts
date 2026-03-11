import { useEffect, useRef, useState } from 'react';

export interface SwipeGesture {
  direction: 'left' | 'right' | 'none';
  distance: number;
  velocity: number;
}

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
  currentX: number;
  currentY: number;
}

/**
 * Smart83 Swipe Engine Hook
 * 
 * Handles deterministic gesture detection for card swiping.
 * - Swipe Right: Authorize application (APPLY intent)
 * - Swipe Left: Permanent dismissal (DISMISS intent)
 * - Tap: View details (no state change)
 * 
 * Performance targets:
 * - First interaction: < 300ms from launch
 * - Frame rate: Constant 60fps during card transitions
 * - Minimal latency for optimistic UI updates
 */
export function useSwipeEngine(
  onSwipe: (gesture: SwipeGesture) => void,
  threshold = 80, // Minimum distance to trigger swipe (pixels) - increased from 50
  edgeThreshold = 40 // Pixels from card edges to ignore swipes
) {
  const [gesture, setGesture] = useState<SwipeGesture>({
    direction: 'none',
    distance: 0,
    velocity: 0,
  });

  const touchState = useRef<TouchState | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  // Handle touch start
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    const element = elementRef.current;
    if (!element) return;

    // Check if touch is near card edges (ignore edge swipes)
    const rect = element.getBoundingClientRect();
    const relativeX = touch.clientX - rect.left;
    const relativeY = touch.clientY - rect.top;

    // Ignore touches near horizontal edges
    if (relativeX < edgeThreshold || relativeX > rect.width - edgeThreshold) {
      return;
    }

    touchState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      currentX: touch.clientX,
      currentY: touch.clientY,
    };
  };

  // Handle touch move (for real-time feedback)
  const handleTouchMove = (e: TouchEvent) => {
    if (!touchState.current) return;

    const touch = e.touches[0];
    touchState.current.currentX = touch.clientX;
    touchState.current.currentY = touch.clientY;

    const deltaX = touch.clientX - touchState.current.startX;
    const deltaY = touch.clientY - touchState.current.startY;

    // Only track horizontal swipes (ignore vertical scrolling)
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      e.preventDefault();
      
      // Update gesture state for real-time UI feedback
      const direction = deltaX > 0 ? 'right' : 'left';
      setGesture({
        direction: direction as 'left' | 'right',
        distance: Math.abs(deltaX),
        velocity: 0, // Calculated on touch end
      });
    }
  };

  // Handle touch end (finalize gesture)
  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchState.current) return;

    const deltaX = touchState.current.currentX - touchState.current.startX;
    const deltaY = touchState.current.currentY - touchState.current.startY;
    const deltaTime = Date.now() - touchState.current.startTime;

    // Ignore if vertical swipe (scrolling)
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      touchState.current = null;
      setGesture({ direction: 'none', distance: 0, velocity: 0 });
      return;
    }

    // Calculate velocity (pixels per millisecond)
    const velocity = Math.abs(deltaX) / Math.max(deltaTime, 1);

    // Determine if swipe is valid (require higher threshold)
    const isValidSwipe = Math.abs(deltaX) > threshold && velocity > 0.3;

    if (isValidSwipe) {
      const direction = deltaX > 0 ? 'right' : 'left';
      const finalGesture: SwipeGesture = {
        direction: direction as 'left' | 'right',
        distance: Math.abs(deltaX),
        velocity,
      };

      setGesture(finalGesture);
      onSwipe(finalGesture);
    } else {
      // Swipe didn't meet threshold, reset
      setGesture({ direction: 'none', distance: 0, velocity: 0 });
    }

    touchState.current = null;
  };

  // Attach event listeners
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [threshold, edgeThreshold]);

  return { elementRef, gesture, touchState };
}

/**
 * Card Stack Manager
 * 
 * Manages the z-index and animation state of cards in the swipe deck.
 * Ensures deterministic card removal and smooth transitions.
 */
export function useCardStack<T extends { id: string }>(
  cards: T[],
  onCardRemove?: (card: T) => void
) {
  const [displayCards, setDisplayCards] = useState<T[]>(cards);
  const [animatingCard, setAnimatingCard] = useState<string | null>(null);

  // Remove top card from stack
  const removeCard = (cardId: string) => {
    setAnimatingCard(cardId);

    // Wait for animation to complete before removing from DOM
    setTimeout(() => {
      setDisplayCards((prev) => {
        const removed = prev.find((c) => c.id === cardId);
        if (removed && onCardRemove) {
          onCardRemove(removed);
        }
        return prev.filter((c) => c.id !== cardId);
      });
      setAnimatingCard(null);
    }, 250); // Match animation duration in CSS
  };

  // Reset stack
  const resetStack = () => {
    setDisplayCards(cards);
    setAnimatingCard(null);
  };

  return { displayCards, animatingCard, removeCard, resetStack };
}
