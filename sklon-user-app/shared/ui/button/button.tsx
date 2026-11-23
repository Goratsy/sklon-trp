import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap w-full rounded-[16px] text-[16px] font-ga cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed duration-200 ease-in-out active:opacity-50 hover:opacity-70',
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        custom: '',
        default: 'h-[46px] rounded-[16px] px-4', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=855-7890&t=Ax40w26YnTWrMVbp-4
        icon: 'bg-transparent h-[24px] w-[24px]', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=855-8033&t=Ax40w26YnTWrMVbp-4
        lg: 'h-[36px] rounded-[10px] px-3', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=855-8050&t=qaL4rPIybDbv4Rfe-4
        md: 'h-[32px] rounded-[12px] px-2', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=860-14026&t=Ax40w26YnTWrMVbp-4
        sm: 'h-[29px] rounded-[15px] px-2', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=860-13143&t=Ax40w26YnTWrMVbp-4
        xs: 'h-[26px] rounded-[9px] px-1', // https://www.figma.com/design/OW360q2yTVPAra4Ob5OQ0K/SKLON-%D0%BC%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D0%B0?node-id=855-10387&t=Ax40w26YnTWrMVbp-4
      },
      variant: {
        blue: 'font-light text-white bg-button-blue',
        confirm: 'font-semibold text-white bg-button-primary',
        custom: '',
        default: 'font-medium text-white bg-button-secondary hover:bg-button-secondary/90',
        delete: 'text-[14px] bg-button-delete text-destructive',
        destructive: 'font-medium bg-destructive text-white',
        disabled: 'text-[14px] text-secondary bg-white',
        ghost: 'font-medium text-secondary-foreground bg-white shadow-xl',
        icon: 'bg-transparent rounded-0',
        lightBlue: 'font-light text-button-blue bg-[#ECF3FF]',
        orange: 'font-medium text-white bg-orange hover:bg-orange/90',
      },
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Компонент кнопки с поддержкой различных вариантов и размеров
 * @param props - Свойства кнопки
 * @param props.asChild - Использовать дочерний элемент вместо button
 * @param props.className - Дополнительные CSS классы
 * @param props.size - Размер кнопки
 * @param props.variant - Вариант стиля кнопки
 * @param ref - Ref для элемента кнопки
 * @returns JSX элемент кнопки
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ asChild = false, className, size, variant, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ size, variant }), className)} ref={ref} {...props} />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
