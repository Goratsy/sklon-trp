import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import React from 'react';

import { cn } from '@/shared/lib/utils';

/**
 * Компонент чекбокса с поддержкой всех стандартных атрибутов
 * @param props - Свойства чекбокса
 * @param props.className - Дополнительные CSS классы
 * @param ref - Ref для элемента чекбокса
 * @returns JSX элемент чекбокса
 */
const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    className={cn(
      `relative peer h-3.5 w-3.5 shrink-0 rounded-sm border border-input cursor-pointer
      duration-200 ease-in-out
      focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-offset-1 
      disabled:cursor-not-allowed disabled:opacity-50 
      data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground`,
      className,
    )}
    ref={ref}
    {...props}
  >
    <Check className="size-2.5 absolute top-1/2 left-1/2 -translate-1/2" color="white" />
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
