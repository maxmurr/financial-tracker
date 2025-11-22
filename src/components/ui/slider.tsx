// T030: Enhanced Slider component with full keyboard support

"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"
import { cn } from "@/src/lib/utils"
import { KEYBOARD_KEYS } from "@/src/lib/constants/accessibility"

export interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  'aria-label'?: string;
  'aria-valuetext'?: string;
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }, ref) => {
  // Enhanced keyboard event handler for full ARIA Authoring Practices
  const handleKeyDown = React.useCallback((event: React.KeyboardEvent) => {
    if (!value || !onValueChange) return;

    const currentValue = Array.isArray(value) ? value[0] : value;
    let newValue = currentValue;

    switch (event.key) {
      case KEYBOARD_KEYS.ARROW_LEFT:
      case KEYBOARD_KEYS.ARROW_DOWN:
        event.preventDefault();
        newValue = Math.max(min, currentValue - step);
        break;
      case KEYBOARD_KEYS.ARROW_RIGHT:
      case KEYBOARD_KEYS.ARROW_UP:
        event.preventDefault();
        newValue = Math.min(max, currentValue + step);
        break;
      case KEYBOARD_KEYS.PAGE_DOWN:
        event.preventDefault();
        newValue = Math.max(min, currentValue - step * 10);
        break;
      case KEYBOARD_KEYS.PAGE_UP:
        event.preventDefault();
        newValue = Math.min(max, currentValue + step * 10);
        break;
      case KEYBOARD_KEYS.HOME:
        event.preventDefault();
        newValue = min;
        break;
      case KEYBOARD_KEYS.END:
        event.preventDefault();
        newValue = max;
        break;
    }

    if (newValue !== currentValue) {
      onValueChange(Array.isArray(value) ? [newValue] : newValue);
    }
  }, [value, onValueChange, min, max, step]);

  return (
    <SliderPrimitive.Root
      ref={ref}
      value={Array.isArray(value) ? value : value !== undefined ? [value] : undefined}
      onValueChange={onValueChange}
      min={min}
      max={max}
      step={step}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        // Ensure adequate touch target height (44px on mobile)
        "h-11 md:h-5",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={cn(
          "block h-5 w-5 rounded-full border-2 border-primary bg-background shadow transition-colors",
          // Enhanced focus-visible styles
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          // Expanded touch target on mobile
          "md:h-4 md:w-4",
          "cursor-grab active:cursor-grabbing"
        )}
      />
    </SliderPrimitive.Root>
  );
})
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
