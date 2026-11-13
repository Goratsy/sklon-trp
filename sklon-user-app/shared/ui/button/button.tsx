import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '@/shared/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50 cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed',
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-10 px-4 py-2',
        icon: 'h-10 w-10',
        lg: 'h-11 rounded-md px-8',
        sm: 'h-9 rounded-md px-3',
      },
      variant: {
        'default':
          'bg-black text-white shadow hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90',
        'delete':
          'bg-[hsl(var(--button-delete))] text-white shadow-sm hover:bg-[hsl(var(--button-delete-hover))]',
        'destructive':
          'bg-red-600 text-white shadow-sm hover:bg-red-600/90 dark:bg-red-500 dark:hover:bg-red-500/90',
        'ghost': 'hover:bg-muted hover:text-foreground',
        'link': 'text-foreground underline-offset-4 hover:underline',
        'orange':
          'bg-[hsl(var(--button-orange))] text-white shadow hover:bg-[hsl(var(--button-orange-hover))]',
        'outline':
          'border border-input bg-transparent shadow-sm hover:bg-muted hover:text-foreground',
        'primary':
          'bg-[hsl(var(--button-primary))] text-white shadow hover:bg-[hsl(var(--button-primary-hover))]',
        'secondary': 'bg-muted text-foreground hover:bg-muted/80',
        'secondary-gray':
          'bg-[hsl(var(--button-secondary-gray))] text-gray-900 shadow-sm hover:bg-[hsl(var(--button-secondary-gray-hover))] dark:text-gray-100',
      },
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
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
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ className, size, variant }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
