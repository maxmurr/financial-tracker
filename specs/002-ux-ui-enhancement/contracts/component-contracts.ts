/**
 * Component API Contracts for UX/UI Enhancements
 *
 * This file defines TypeScript interfaces for enhanced component props
 * that support accessibility, keyboard navigation, and validation messaging.
 *
 * Feature: 002-ux-ui-enhancement
 * Date: 2025-11-22
 */

// ============================================================================
// Accessibility Props
// ============================================================================

/**
 * Base accessibility props that all interactive components should accept
 */
export interface AccessibilityProps {
  /** ARIA label for screen readers */
  'aria-label'?: string;

  /** ID of element that labels this component */
  'aria-labelledby'?: string;

  /** ID of element that describes this component */
  'aria-describedby'?: string;

  /** ARIA role override (use semantic HTML when possible) */
  role?: string;

  /** Invalid state for form controls */
  'aria-invalid'?: boolean;

  /** Required field indicator */
  'aria-required'?: boolean;

  /** Live region politeness level */
  'aria-live'?: 'off' | 'polite' | 'assertive';

  /** Current value for sliders/progress (number or text) */
  'aria-valuenow'?: number;

  /** Minimum value for sliders */
  'aria-valuemin'?: number;

  /** Maximum value for sliders */
  'aria-valuemax'?: number;

  /** Text representation of current value */
  'aria-valuetext'?: string;
}

/**
 * Keyboard navigation props for interactive components
 */
export interface KeyboardProps {
  /** Tab index (-1 for programmatic focus only, 0 for keyboard navigation) */
  tabIndex?: number;

  /** Keyboard event handler */
  onKeyDown?: (event: React.KeyboardEvent) => void;

  /** Key up handler */
  onKeyUp?: (event: React.KeyboardEvent) => void;

  /** Key press handler (deprecated but included for legacy support) */
  onKeyPress?: (event: React.KeyboardEvent) => void;
}

// ============================================================================
// Enhanced UI Component Props
// ============================================================================

/**
 * Enhanced Button component props
 */
export interface EnhancedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    AccessibilityProps,
    KeyboardProps {
  /** Loading state - shows spinner, disables interaction */
  isLoading?: boolean;

  /** Loading text announced to screen readers */
  loadingText?: string;

  /** Icon element to display */
  icon?: React.ReactNode;

  /** Icon position */
  iconPosition?: 'left' | 'right';

  /** Visual size (affects padding, not touch target) */
  visualSize?: 'sm' | 'md' | 'lg';

  /** Variant */
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
}

/**
 * Enhanced Input component props
 */
export interface EnhancedInputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    AccessibilityProps,
    KeyboardProps {
  /** Validation error message */
  error?: string;

  /** Validation error ID (for aria-describedby) */
  errorId?: string;

  /** Success state */
  isValid?: boolean;

  /** Success message */
  successMessage?: string;

  /** Helper text (displayed below input) */
  helperText?: string;

  /** Loading state for async validation */
  isValidating?: boolean;

  /** Auto-focus on mount (use sparingly for accessibility) */
  autoFocus?: boolean;

  /** Input mode for mobile keyboards */
  inputMode?: 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
}

/**
 * Enhanced Slider component props
 */
export interface EnhancedSliderProps extends AccessibilityProps, KeyboardProps {
  /** Current value (controlled) */
  value?: number[];

  /** Default value (uncontrolled) */
  defaultValue?: number[];

  /** Value change handler */
  onValueChange?: (value: number[]) => void;

  /** Value commit handler (on mouseup/keyup) */
  onValueCommit?: (value: number[]) => void;

  /** Minimum value */
  min?: number;

  /** Maximum value */
  max?: number;

  /** Step increment */
  step?: number;

  /** Disabled state */
  disabled?: boolean;

  /** Orientation */
  orientation?: 'horizontal' | 'vertical';

  /** Direction (for RTL support) */
  dir?: 'ltr' | 'rtl';

  /** Inverted track */
  inverted?: boolean;

  /** Minimum step between thumbs (for range sliders) */
  minStepsBetweenThumbs?: number;
}

/**
 * Enhanced Label component props
 */
export interface EnhancedLabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement>,
    AccessibilityProps {
  /** Associated input ID */
  htmlFor: string;

  /** Required field indicator */
  required?: boolean;

  /** Optional field indicator */
  optional?: boolean;

  /** Disabled visual state */
  disabled?: boolean;
}

/**
 * Enhanced Select component props
 */
export interface EnhancedSelectProps extends AccessibilityProps, KeyboardProps {
  /** Current value */
  value?: string;

  /** Default value (uncontrolled) */
  defaultValue?: string;

  /** Value change handler */
  onValueChange?: (value: string) => void;

  /** Open state */
  open?: boolean;

  /** Open state change handler */
  onOpenChange?: (open: boolean) => void;

  /** Disabled state */
  disabled?: boolean;

  /** Required field */
  required?: boolean;

  /** Name for form submission */
  name?: string;

  /** Validation error */
  error?: string;

  /** Placeholder text */
  placeholder?: string;
}

// ============================================================================
// Validation Message Props
// ============================================================================

/**
 * Error message component props
 */
export interface ErrorMessageProps {
  /** Unique ID for aria-describedby association */
  id: string;

  /** Error message text */
  message: string;

  /** Suggested action to fix */
  action?: string;

  /** Optional helpful suggestion */
  suggestion?: string;

  /** Values for message interpolation */
  values?: Record<string, string | number>;

  /** Error severity */
  severity?: 'error' | 'warning' | 'info';

  /** Show icon */
  showIcon?: boolean;

  /** Custom icon */
  icon?: React.ReactNode;
}

/**
 * Success message component props
 */
export interface SuccessMessageProps {
  /** Unique ID */
  id: string;

  /** Success message text */
  message: string;

  /** Show icon */
  showIcon?: boolean;

  /** Auto-dismiss after duration (ms) */
  autoDismiss?: number;
}

// ============================================================================
// Focus Management Props
// ============================================================================

/**
 * Focus trap component props
 */
export interface FocusTrapProps {
  /** Content to trap focus within */
  children: React.ReactNode;

  /** Active state */
  isActive: boolean;

  /** Initial focus element ref */
  initialFocusRef?: React.RefObject<HTMLElement>;

  /** Return focus element ref (where to return focus when deactivated) */
  returnFocusRef?: React.RefObject<HTMLElement>;

  /** Callback when trap is deactivated via Escape key */
  onEscape?: () => void;
}

/**
 * Skip link component props
 */
export interface SkipLinkProps {
  /** Target element ID to focus */
  targetId: string;

  /** Link text */
  children: React.ReactNode;

  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Chart Accessibility Props
// ============================================================================

/**
 * Accessible chart wrapper props
 */
export interface AccessibleChartProps {
  /** Chart title for screen readers */
  title: string;

  /** Chart description */
  description?: string;

  /** Data for screen reader table alternative */
  data: ChartDataPoint[];

  /** Visual chart component (canvas/SVG) */
  children: React.ReactNode;

  /** Show data table visually (for debugging) */
  showDataTable?: boolean;

  /** Table caption */
  tableCaption?: string;

  /** Announce data updates to screen readers */
  announceUpdates?: boolean;
}

export interface ChartDataPoint {
  /** Category/label */
  label: string;

  /** Numeric value */
  value: number;

  /** Additional description */
  description?: string;

  /** Formatted display value */
  formattedValue?: string;
}

// ============================================================================
// Animation Props
// ============================================================================

/**
 * Animated component props (respects prefers-reduced-motion)
 */
export interface AnimatedProps {
  /** Animation variant */
  animation?: 'fade' | 'slide' | 'scale' | 'none';

  /** Animation duration (ms) */
  duration?: number;

  /** Animation delay (ms) */
  delay?: number;

  /** Animation easing function */
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';

  /** Respect reduced motion preference */
  respectMotionPreference?: boolean;
}

// ============================================================================
// Touch Target Props
// ============================================================================

/**
 * Touch target expansion props
 */
export interface TouchTargetProps {
  /** Minimum touch target size (px) */
  minTouchTarget?: number;

  /** Visual size (may be smaller than touch target) */
  visualSize?: number;

  /** Expansion method */
  expansionMethod?: 'padding' | 'negative-margin' | 'pseudo-element';
}

// ============================================================================
// Loading State Props
// ============================================================================

/**
 * Loading state props for async operations
 */
export interface LoadingStateProps {
  /** Loading state */
  isLoading?: boolean;

  /** Loading text for screen readers */
  loadingText?: string;

  /** Loading spinner type */
  spinnerType?: 'spinner' | 'skeleton' | 'progress';

  /** Spinner size */
  spinnerSize?: 'sm' | 'md' | 'lg';
}

// ============================================================================
// Form Field Composition Props
// ============================================================================

/**
 * Complete form field props (combines multiple interfaces)
 */
export interface FormFieldProps
  extends AccessibilityProps,
    KeyboardProps,
    LoadingStateProps {
  /** Field ID */
  id: string;

  /** Field name for form submission */
  name: string;

  /** Field label */
  label: string;

  /** Helper text */
  helperText?: string;

  /** Error message */
  error?: string;

  /** Success message */
  success?: string;

  /** Required field */
  required?: boolean;

  /** Disabled state */
  disabled?: boolean;

  /** Read-only state */
  readOnly?: boolean;

  /** Validation trigger */
  validateOn?: 'blur' | 'change' | 'submit';
}

// ============================================================================
// Type Guards
// ============================================================================

/**
 * Type guard for checking if element is interactive
 */
export function isInteractiveElement(element: HTMLElement): boolean {
  const interactiveTags = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'];
  const interactiveRoles = ['button', 'link', 'textbox', 'combobox', 'slider'];

  return (
    interactiveTags.includes(element.tagName) ||
    interactiveRoles.includes(element.getAttribute('role') || '') ||
    element.hasAttribute('tabindex')
  );
}

/**
 * Type guard for checking if element is focusable
 */
export function isFocusable(element: HTMLElement): boolean {
  const tabIndex = element.getAttribute('tabindex');
  return (
    isInteractiveElement(element) &&
    !element.hasAttribute('disabled') &&
    (tabIndex === null || parseInt(tabIndex) >= 0)
  );
}

// ============================================================================
// Export All
// ============================================================================

export type {
  // Base props
  AccessibilityProps,
  KeyboardProps,

  // Enhanced component props
  EnhancedButtonProps,
  EnhancedInputProps,
  EnhancedSliderProps,
  EnhancedLabelProps,
  EnhancedSelectProps,

  // Validation props
  ErrorMessageProps,
  SuccessMessageProps,

  // Focus management props
  FocusTrapProps,
  SkipLinkProps,

  // Chart props
  AccessibleChartProps,
  ChartDataPoint,

  // Animation props
  AnimatedProps,

  // Touch target props
  TouchTargetProps,

  // Loading state props
  LoadingStateProps,

  // Form field props
  FormFieldProps,
};
