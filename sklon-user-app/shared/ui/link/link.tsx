import NextLink from "next/link";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

export interface LinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  asChild?: boolean;
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ asChild, className, href, ...props }, ref) => {
    if (asChild) {
      return (
        <a
          className={cn(
            "text-primary underline-offset-4 hover:underline",
            className
          )}
          href={href}
          ref={ref}
          {...props}
        />
      );
    }

    return (
      <NextLink
        className={cn(
          "text-primary underline-offset-4 hover:underline",
          className
        )}
        href={href}
        ref={ref}
        {...props}
      />
    );
  }
);
Link.displayName = "Link";

export { Link };
