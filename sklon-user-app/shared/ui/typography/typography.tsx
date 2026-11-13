import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/shared/lib/utils';

const typographyVariants = cva('', {
  defaultVariants: {
    color: 'default',
    variant: 'p',
  },
  variants: {
    color: {
      default: 'text-foreground',
      destructive: 'text-destructive',
      muted: 'text-muted-foreground',
      orange: 'text-[hsl(var(--button-orange))]',
      primary: 'text-[hsl(var(--button-primary))]',
      secondary: 'text-secondary-foreground',
    },
    variant: {
      blockquote: 'mt-6 border-l-2 pl-6 italic',
      code: 'relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm',
      h1: 'text-4xl font-bold tracking-tight lg:text-5xl',
      h2: 'text-3xl font-semibold tracking-tight',
      h3: 'text-2xl font-semibold tracking-tight',
      h4: 'text-xl font-semibold tracking-tight',
      h5: 'text-lg font-semibold tracking-tight',
      h6: 'text-base font-semibold tracking-tight',
      inlineCode:
        'relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
      large: 'text-lg font-semibold',
      lead: 'text-xl text-muted-foreground',
      list: 'my-6 ml-6 list-disc [&>li]:mt-2',
      muted: 'text-sm text-muted-foreground',
      p: 'text-base leading-7',
      small: 'text-sm font-medium leading-none',
    },
  },
});

export interface TypographyProps
  extends
    Omit<React.HTMLAttributes<HTMLElement>, 'color'>,
    VariantProps<typeof typographyVariants> {
  as?: React.ElementType;
}

/**
 * Компонент типографии с поддержкой различных вариантов и цветов
 * @param props - Свойства типографии
 * @param props.as - Кастомный HTML элемент для рендеринга
 * @param props.className - Дополнительные CSS классы
 * @param props.color - Цвет текста
 * @param props.variant - Вариант типографии
 * @param ref - Ref для элемента
 * @returns JSX элемент типографии
 */
const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ as, className, color, variant, ...props }, ref) => {
    const getDefaultElement = React.useMemo((): React.ElementType => {
      if (variant === 'h1') return 'h1';
      if (variant === 'h2') return 'h2';
      if (variant === 'h3') return 'h3';
      if (variant === 'h4') return 'h4';
      if (variant === 'h5') return 'h5';
      if (variant === 'h6') return 'h6';
      if (variant === 'p') return 'p';
      if (variant === 'blockquote') return 'blockquote';
      if (variant === 'code') return 'code';
      if (variant === 'list') return 'ul';
      return 'span';
    }, [variant]);

    const Comp = as || getDefaultElement;

    return (
      <Comp
        className={cn(typographyVariants({ color, variant }), className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Typography.displayName = 'Typography';

export { Typography, typographyVariants };
