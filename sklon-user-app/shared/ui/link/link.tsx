import NextLink from 'next/link';
import * as React from 'react';

import { cn } from '@/shared/lib/utils';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  asChild?: boolean;
}

/**
 * Компонент ссылки с поддержкой Next.js Link и обычной ссылки
 * @param props - Свойства ссылки
 * @param props.asChild - Использовать обычную ссылку вместо Next.js Link
 * @param props.className - Дополнительные CSS классы
 * @param props.href - URL ссылки
 * @param ref - Ref для элемента ссылки
 * @returns JSX элемент ссылки
 */
const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ asChild, className, href, ...props }, ref) => {
    if (asChild) {
      return (
        <a
          className={cn(
            'text-link underline-offset-4 transition-opacity duration-200 hover:opacity-80 hover:underline active:underline',
            className,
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
          'text-link underline-offset-4 transition-opacity duration-200 hover:opacity-80 hover:underline active:underline',
          className,
        )}
        href={href}
        ref={ref}
        {...props}
      />
    );
  },
);
Link.displayName = 'Link';

export { Link };
export default Link;
