// T019: Accessibility Context for managing focus and user preferences

'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface FocusState {
  currentFocusId: string | null;
  focusHistory: string[];
  trapContext: {
    isTrapped: boolean;
    containerId: string | null;
    returnFocusId: string | null;
  };
  skipTargets: {
    mainContent: string;
    navigation: string;
    footer: string;
  };
}

interface UserPreferences {
  motion: {
    preference: 'reduce' | 'no-preference';
    isReduced: boolean;
  };
  colorScheme: {
    preference: 'light' | 'dark' | 'system';
    resolved: 'light' | 'dark';
  };
}

interface AccessibilityContextValue {
  focusState: FocusState;
  userPreferences: UserPreferences;
  setFocusState: (state: Partial<FocusState>) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const initialFocusState: FocusState = {
  currentFocusId: null,
  focusHistory: [],
  trapContext: {
    isTrapped: false,
    containerId: null,
    returnFocusId: null,
  },
  skipTargets: {
    mainContent: 'main-content',
    navigation: 'navigation',
    footer: 'footer',
  },
};

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [focusState, setFocusStateInternal] = useState<FocusState>(initialFocusState);
  const [userPreferences, setUserPreferences] = useState<UserPreferences>({
    motion: {
      preference: 'no-preference',
      isReduced: false,
    },
    colorScheme: {
      preference: 'system',
      resolved: 'light',
    },
  });

  // Detect user preferences on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colorQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function updatePreferences() {
      setUserPreferences({
        motion: {
          preference: motionQuery.matches ? 'reduce' : 'no-preference',
          isReduced: motionQuery.matches,
        },
        colorScheme: {
          preference: 'system',
          resolved: colorQuery.matches ? 'dark' : 'light',
        },
      });
    }

    updatePreferences();

    motionQuery.addEventListener('change', updatePreferences);
    colorQuery.addEventListener('change', updatePreferences);

    return () => {
      motionQuery.removeEventListener('change', updatePreferences);
      colorQuery.removeEventListener('change', updatePreferences);
    };
  }, []);

  const setFocusState = (newState: Partial<FocusState>) => {
    setFocusStateInternal((prev) => ({ ...prev, ...newState }));
  };

  return (
    <AccessibilityContext.Provider value={{ focusState, userPreferences, setFocusState }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}
