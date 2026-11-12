import * as React from "react";
import NextLink from "next/link";
import { cn } from "@/shared/lib/utils";

export interface LinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  asChild?: boolean;
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ className, href, asChild, ...props }, ref) => {
    if (asChild) {
      return (
        <a
          ref={ref}
          href={href}
          className={cn(
            "text-primary underline-offset-4 hover:underline",
            className,
          )}
          {...props}
        />
      );
    }

    return (
      <NextLink
        ref={ref}
        href={href}
        className={cn(
          "text-primary underline-offset-4 hover:underline",
          className,
        )}
        {...props}
      />
    );
  },
);
Link.displayName = "Link";

export { Link };
