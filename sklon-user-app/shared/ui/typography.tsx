import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

const typographyVariants = cva("", {
  defaultVariants: {
    color: "default",
    variant: "p",
  },
  variants: {
    color: {
      default: "text-foreground",
      destructive: "text-destructive",
      muted: "text-muted-foreground",
      orange: "text-[hsl(var(--button-orange))]",
      primary: "text-[hsl(var(--button-primary))]",
      secondary: "text-secondary-foreground",
    },
    variant: {
      blockquote: "mt-6 border-l-2 pl-6 italic",
      code: "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm",
      h1: "text-4xl font-bold tracking-tight lg:text-5xl",
      h2: "text-3xl font-semibold tracking-tight",
      h3: "text-2xl font-semibold tracking-tight",
      h4: "text-xl font-semibold tracking-tight",
      h5: "text-lg font-semibold tracking-tight",
      h6: "text-base font-semibold tracking-tight",
      inlineCode:
        "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
      large: "text-lg font-semibold",
      lead: "text-xl text-muted-foreground",
      list: "my-6 ml-6 list-disc [&>li]:mt-2",
      muted: "text-sm text-muted-foreground",
      p: "text-base leading-7",
      small: "text-sm font-medium leading-none",
    },
  },
});

export interface TypographyProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof typographyVariants> {
  as: React.ElementType;
}

const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ as, className, color, variant, ...props }, ref) => {
    const Comp = as;

    return (
      <Comp
        className={cn(typographyVariants({ color, variant }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Typography.displayName = "Typography";

export { Typography, typographyVariants };
