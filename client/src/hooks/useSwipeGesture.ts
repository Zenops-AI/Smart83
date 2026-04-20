import { useRef, useCallback, useState } from "react";

export interface SwipeState {
  x: number;
  y: number;
  isDragging: boolean;
  direction: "left" | "right" | "none";
}

export interface SwipeHandlers {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap: () => void;
}

const SWIPE_THRESHOLD = 50; // pixels
const VELOCITY_THRESHOLD = 0.5; // pixels per millisecond

/**
 * Hook for managing swipe gestures on card elements
 */
export function useSwipeGesture(handlers: SwipeHandlers) {
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 });
  const [swipeState, setSwipeState] = useState<SwipeState>({
    x: 0,
    y: 0,
    isDragging: false,
    direction: "none",
  });

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
    setSwipeState(prev => ({ ...prev, isDragging: true }));
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    // Only register as swipe if horizontal movement is greater than vertical
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      e.preventDefault();
    }

    const direction = deltaX > 0 ? "right" : "left";
    setSwipeState({
      x: deltaX,
      y: deltaY,
      isDragging: true,
      direction: direction as "left" | "right",
    });
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStartRef.current) return;

      const deltaX = swipeState.x;
      const deltaTime = Date.now() - touchStartRef.current.time;
      const velocity = Math.abs(deltaX) / deltaTime;

      // Trigger swipe if threshold is met or velocity is high
      if (Math.abs(deltaX) > SWIPE_THRESHOLD || velocity > VELOCITY_THRESHOLD) {
        if (deltaX > 0) {
          handlers.onSwipeRight();
        } else {
          handlers.onSwipeLeft();
        }
      }

      // Reset state
      setSwipeState({
        x: 0,
        y: 0,
        isDragging: false,
        direction: "none",
      });
    },
    [swipeState.x, handlers]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      // Only trigger tap if it was a quick click (not a drag)
      if (Math.abs(swipeState.x) < 10 && Math.abs(swipeState.y) < 10) {
        handlers.onTap();
      }
    },
    [swipeState, handlers]
  );

  return {
    swipeState,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
      onClick: handleClick,
    },
  };
}

/**
 * Hook for mouse-based swipe simulation (for desktop testing)
 */
export function useMouseSwipeGesture(handlers: SwipeHandlers) {
  const mouseStartRef = useRef({ x: 0, y: 0, time: 0 });
  const [swipeState, setSwipeState] = useState<SwipeState>({
    x: 0,
    y: 0,
    isDragging: false,
    direction: "none",
  });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    mouseStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
    };
    setSwipeState(prev => ({ ...prev, isDragging: true }));
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!mouseStartRef.current || !swipeState.isDragging) return;

      const deltaX = e.clientX - mouseStartRef.current.x;
      const deltaY = e.clientY - mouseStartRef.current.y;

      const direction = deltaX > 0 ? "right" : "left";
      setSwipeState({
        x: deltaX,
        y: deltaY,
        isDragging: true,
        direction: direction as "left" | "right",
      });
    },
    [swipeState.isDragging]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (!mouseStartRef.current) return;

      const deltaX = swipeState.x;
      const deltaTime = Date.now() - mouseStartRef.current.time;
      const velocity = Math.abs(deltaX) / deltaTime;

      if (Math.abs(deltaX) > SWIPE_THRESHOLD || velocity > VELOCITY_THRESHOLD) {
        if (deltaX > 0) {
          handlers.onSwipeRight();
        } else {
          handlers.onSwipeLeft();
        }
      }

      setSwipeState({
        x: 0,
        y: 0,
        isDragging: false,
        direction: "none",
      });
    },
    [swipeState.x, handlers]
  );

  return {
    swipeState,
    handlers: {
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
    },
  };
}
