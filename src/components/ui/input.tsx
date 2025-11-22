// T029: Enhanced Input component with focus-visible and ARIA attributes

import * as React from "react"
import { cn } from "@/src/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  error?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Base styles - T046: Minimum 44px touch target height (h-11)
          "flex h-11 w-full rounded-md border border-input bg-transparent px-3 py-1 shadow-sm transition-colors",
          // File input styles
          "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          // Placeholder styles
          "placeholder:text-muted-foreground",
          // Focus-visible styles (enhanced for accessibility)
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          // Disabled states
          "disabled:cursor-not-allowed disabled:opacity-50",
          // T046: Mobile font size minimum 16px to prevent iOS auto-zoom
          "text-base md:text-sm",
          // Error state
          error && "border-destructive focus-visible:ring-destructive",
          className
        )}
        aria-invalid={!!error || props['aria-invalid']}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
