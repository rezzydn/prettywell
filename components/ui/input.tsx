import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-12 w-full bg-transparent border-b border-ink/20 px-0 py-2 text-sm text-ink placeholder:text-ink-soft focus-visible:outline-none focus-visible:border-brand transition-colors duration-300",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
