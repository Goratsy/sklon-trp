import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const typographyVariants = cva("", {
  variants: {
    variant: {
      h1: "text-4xl font-bold tracking-tight lg:text-5xl",
      h2: "text-3xl font-semibold tracking-tight",
      h3: "text-2xl font-semibold tracking-tight",
      h4: "text-xl font-semibold tracking-tight",
      h5: "text-lg font-semibold tracking-tight",
      h6: "text-base font-semibold tracking-tight",
      p: "text-base leading-7",
      lead: "text-xl text-muted-foreground",
      large: "text-lg font-semibold",
      small: "text-sm font-medium leading-none",
      muted: "text-sm text-muted-foreground",
      blockquote: "mt-6 border-l-2 pl-6 italic",
      list: "my-6 ml-6 list-disc [&>li]:mt-2",
      inlineCode: "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
      code: "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm",
    },
    color: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      primary: "text-[hsl(var(--button-primary))]",
      orange: "text-[hsl(var(--button-orange))]",
      destructive: "text-destructive",
      secondary: "text-secondary-foreground",
    },
  },
  defaultVariants: {
    variant: "p",
    color: "default",
  },
});

export interface TypographyProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof typographyVariants> {
  as?: React.ElementType;
}

const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className, variant, color, as, ...props }, ref) => {
    const getDefaultElement = (): React.ElementType => {
      if (variant === "h1") return "h1";
      if (variant === "h2") return "h2";
      if (variant === "h3") return "h3";
      if (variant === "h4") return "h4";
      if (variant === "h5") return "h5";
      if (variant === "h6") return "h6";
      if (variant === "p") return "p";
      if (variant === "blockquote") return "blockquote";
      if (variant === "code") return "code";
      if (variant === "list") return "ul";
      return "span";
    };
    
    const Comp = as || getDefaultElement();
    
    return (
      <Comp
        ref={ref}
        className={cn(typographyVariants({ variant, color }), className)}
        {...props}
      />
    );
  }
);
Typography.displayName = "Typography";

export { Typography, typographyVariants };

