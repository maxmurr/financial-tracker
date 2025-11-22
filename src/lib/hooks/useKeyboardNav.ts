// T006: Keyboard navigation hook

'use client';

import { useCallback } from 'react';

interface KeyboardNavOptions {
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onEnter?: () => void;
  onSpace?: () => void;
  onEscape?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onPageUp?: () => void;
  onPageDown?: () => void;
}

/**
 * Hook for handling keyboard navigation patterns
 * @param options Keyboard event handlers
 * @returns Event handler to attach to element
 */
export function useKeyboardNav(options: KeyboardNavOptions) {
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowUp':
          if (options.onArrowUp) {
            event.preventDefault();
            options.onArrowUp();
          }
          break;
        case 'ArrowDown':
          if (options.onArrowDown) {
            event.preventDefault();
            options.onArrowDown();
          }
          break;
        case 'ArrowLeft':
          if (options.onArrowLeft) {
            event.preventDefault();
            options.onArrowLeft();
          }
          break;
        case 'ArrowRight':
          if (options.onArrowRight) {
            event.preventDefault();
            options.onArrowRight();
          }
          break;
        case 'Enter':
          if (options.onEnter) {
            event.preventDefault();
            options.onEnter();
          }
          break;
        case ' ':
          if (options.onSpace) {
            event.preventDefault();
            options.onSpace();
          }
          break;
        case 'Escape':
          if (options.onEscape) {
            event.preventDefault();
            options.onEscape();
          }
          break;
        case 'Home':
          if (options.onHome) {
            event.preventDefault();
            options.onHome();
          }
          break;
        case 'End':
          if (options.onEnd) {
            event.preventDefault();
            options.onEnd();
          }
          break;
        case 'PageUp':
          if (options.onPageUp) {
            event.preventDefault();
            options.onPageUp();
          }
          break;
        case 'PageDown':
          if (options.onPageDown) {
            event.preventDefault();
            options.onPageDown();
          }
          break;
      }
    },
    [options]
  );

  return handleKeyDown;
}
