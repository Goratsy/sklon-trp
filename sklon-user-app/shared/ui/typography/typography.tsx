import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/shared/lib/utils';

const typographyVariants = cva('', {
  defaultVariants: {
    color: 'black',
    size: 'none',
    variant: 'none',
    weight: 'none',
  },
  variants: {
    color: {
      black: 'text-black',
      destructive: 'text-destructive',
      foreground: 'text-foreground',
      grey: 'text-secondary-foreground',
      greyDark: 'text-secondary-gray-dark',
      greyLight: 'text-secondary-gray-light',
      inherit: 'text-inherit',
      muted: 'text-secondary-foreground',
      none: '',
      orange: 'text-orange',
      primary: 'text-primary',
      secondary: 'text-secondary',
      white: 'text-white',
    },
    size: {
      lg: 'text-[16px] leading-[20px]',
      md: 'text-[14px] leading-[18px]',
      none: '',
      sm: 'text-[12px] leading-[15px]',
      title: 'text-[16px] leading-[19px]',
    },
    variant: {
      h1: 'font-ga text-[26px] leading-[20px]',
      h2: 'font-nl text-[16px] leading-[19px]',
      h3: 'font-ga text-[16px] leading-[20px]',
      interpunct: 'text-[5px] font-light',
      none: '',
      p: 'font-ga text-[14px] leading-[18px]',
      span: 'font-ga text-[12px] leading-[15px]',
    },
    weight: {
      bold: 'font-bold',
      extralight: 'font-extralight',
      light: 'font-light',
      medium: 'font-medium',
      none: '',
      regular: 'font-regular',
      semibold: 'font-semibold',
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
 * @param props.size - Кастомный HTML элемент для рендеринга
 * @param props.className - Дополнительные CSS классы
 * @param props.color - Цвет текста
 * @param props.variant - Вариант типографии
 * @param ref - Ref для элемента
 * @returns JSX элемент типографии
 */
const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ as, className, color, size, variant, weight, ...props }, ref) => {
    const getDefaultElement = React.useMemo((): React.ElementType => {
      if (variant === 'h2') return 'h2';
      if (variant === 'h3') return 'h3';
      if (variant === 'p') return 'p';
      return 'span';
    }, [variant]);

    if (variant === 'interpunct') {
      return (
        <span
          ref={ref}
          {...props}
          className={cn(
            typographyVariants({ color, size, variant, weight }),
            'inline-block -translate-y-0.5 mx-[7px]',
            className,
          )}
        >
          •
        </span>
      );
    }

    const Comp = as || getDefaultElement;

    return (
      <Comp
        className={cn(typographyVariants({ color, size, variant, weight }), className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Typography.displayName = 'Typography';

export { Typography, typographyVariants };
