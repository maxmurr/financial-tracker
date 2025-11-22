// T005: Focus-visible hook for accessibility

'use client';

import { useEffect, useState } from 'react';

/**
 * Detects if user is navigating via keyboard
 * Useful for showing focus indicators only during keyboard navigation
 * @returns true if keyboard navigation is detected
 */
export function useFocusVisible(): boolean {
  const [isKeyboardUser, setIsKeyboardUser] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Tab key indicates keyboard navigation
      if (e.key === 'Tab') {
        setIsKeyboardUser(true);
      }
    };

    const handleMouseDown = () => {
      // Mouse interaction - user is not keyboard-only
      setIsKeyboardUser(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return isKeyboardUser;
}
