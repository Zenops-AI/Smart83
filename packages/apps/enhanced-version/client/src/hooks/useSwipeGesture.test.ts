import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSwipeGesture } from './useSwipeGesture';

describe('useSwipeGesture Hook', () => {
  let handlers: {
    onSwipeLeft: ReturnType<typeof vi.fn>;
    onSwipeRight: ReturnType<typeof vi.fn>;
    onTap: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    handlers = {
      onSwipeLeft: vi.fn(),
      onSwipeRight: vi.fn(),
      onTap: vi.fn(),
    };
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    expect(result.current.swipeState).toEqual({
      x: 0,
      y: 0,
      isDragging: false,
      direction: 'none',
    });
  });

  it('should set isDragging to true on touch start', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const mockEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(mockEvent);
    });

    expect(result.current.swipeState.isDragging).toBe(true);
  });

  it('should calculate swipe offset on touch move', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const moveEvent = {
      touches: [{ clientX: 150, clientY: 100 }],
      preventDefault: vi.fn(),
    } as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchMove(moveEvent);
    });

    expect(result.current.swipeState.isDragging).toBe(true);
    expect(result.current.swipeState.direction).toBe('right');
  });

  it('should detect left swipe', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const moveEvent = {
      touches: [{ clientX: 50, clientY: 100 }],
      preventDefault: vi.fn(),
    } as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchMove(moveEvent);
    });

    expect(result.current.swipeState.direction).toBe('left');
  });

  it('should trigger onSwipeRight when swiping right beyond threshold', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const moveEvent = {
      touches: [{ clientX: 200, clientY: 100 }],
      preventDefault: vi.fn(),
    } as unknown as React.TouchEvent;

    const endEvent = {} as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchMove(moveEvent);
      result.current.handlers.onTouchEnd(endEvent);
    });

    expect(handlers.onSwipeRight).toHaveBeenCalled();
  });

  it('should trigger onSwipeLeft when swiping left beyond threshold', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 200, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const moveEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
      preventDefault: vi.fn(),
    } as unknown as React.TouchEvent;

    const endEvent = {} as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchMove(moveEvent);
      result.current.handlers.onTouchEnd(endEvent);
    });

    expect(handlers.onSwipeLeft).toHaveBeenCalled();
  });

  it('should reset state after touch end', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const endEvent = {} as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchEnd(endEvent);
    });

    expect(result.current.swipeState).toEqual({
      x: 0,
      y: 0,
      isDragging: false,
      direction: 'none',
    });
  });

  it('should not trigger swipe if movement is below threshold', () => {
    const { result } = renderHook(() => useSwipeGesture(handlers));

    const startEvent = {
      touches: [{ clientX: 100, clientY: 100 }],
    } as unknown as React.TouchEvent;

    const moveEvent = {
      touches: [{ clientX: 110, clientY: 100 }],
      preventDefault: vi.fn(),
    } as unknown as React.TouchEvent;

    const endEvent = {} as unknown as React.TouchEvent;

    act(() => {
      result.current.handlers.onTouchStart(startEvent);
      result.current.handlers.onTouchMove(moveEvent);
      result.current.handlers.onTouchEnd(endEvent);
    });

    expect(handlers.onSwipeLeft).not.toHaveBeenCalled();
    expect(handlers.onSwipeRight).not.toHaveBeenCalled();
  });
});
