// T003: Accessibility constants for UX/UI enhancement

export const TOUCH_TARGETS = {
  /** Minimum touch target size (44px per Apple/Android guidelines) */
  MINIMUM_SIZE: 44,
  /** Desktop visual size for consistency */
  DESKTOP_SIZE: 24,
  /** Tailwind class for responsive touch target expansion */
  EXPANSION_CLASS: 'min-h-[44px] min-w-[44px] md:min-h-[24px] md:min-w-[24px]',
} as const;

export const FOCUS_STYLES = {
  /** Primary focus ring style */
  PRIMARY: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
  /** Focus ring for destructive actions */
  DESTRUCTIVE: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2',
  /** Focus ring for secondary elements */
  SECONDARY: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2',
} as const;

export const SKIP_LINK_TARGETS = {
  MAIN_CONTENT: 'main-content',
  NAVIGATION: 'navigation',
  FOOTER: 'footer',
} as const;

export const ARIA_LABELS = {
  LOADING: 'Loading',
  ERROR: 'Error',
  SUCCESS: 'Success',
  WARNING: 'Warning',
} as const;

export const KEYBOARD_KEYS = {
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
  PAGE_UP: 'PageUp',
  PAGE_DOWN: 'PageDown',
} as const;

/**
 * Calculate touch target expansion classes
 * @param visualSize Visual size in pixels (default: 24)
 * @returns Tailwind classes for touch target expansion
 */
export function getTouchTargetClasses(visualSize: number = 24): string {
  const expansion = (TOUCH_TARGETS.MINIMUM_SIZE - visualSize) / 2;
  return `-m-[${expansion}px] p-[${expansion}px] md:m-0 md:p-0`;
}
