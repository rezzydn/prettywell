import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-tight transition-colors duration-300 ease-out-quart focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-paper hover:bg-brand-ink",
        outline:
          "border border-ink/15 text-ink bg-transparent hover:bg-ink hover:text-paper",
        ghost: "text-ink hover:bg-bone",
        soft: "bg-brand-tint text-brand hover:bg-brand-soft",
        peach: "bg-peach text-ink hover:brightness-95",
        link: "underline-offset-4 hover:underline text-ink p-0 h-auto",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-6 text-sm",
        lg: "h-14 px-8 text-sm",
        icon: "h-10 w-10",
      },
      shape: {
        square: "rounded-sm",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "square",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(button({ variant, size, shape }), className)} {...props} />;
  },
);
Button.displayName = "Button";

export { button as buttonVariants };
