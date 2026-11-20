import * as React from 'react';

import { cn } from '@/shared/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
};

/**
 * Компонент поля ввода с поддержкой всех стандартных атрибутов input
 * @param props - Свойства поля ввода
 * @param props.className - Дополнительные CSS классы
 * @param props.icon - SVG иконка
 * @param props.type - Тип поля ввода
 * @param ref - Ref для элемента input
 * @returns JSX элемент поля ввода
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon = null, type, ...props }, ref) => {
    const isIcon = icon !== null;

    return (
      <div className="relative">
        <input
          className={cn(
            `flex h-10 w-full ${isIcon ? 'pl-[35px]' : 'pl-[15px]'} rounded-xl border border-input 
            bg-white pr-[15px] py-2 font-ga tracking-[0.25px] font-light text-sm text-accent-foreground outline-none duration-300 ease-in-out
            file:border-0 file:bg-transparent file:text-sm file:font-medium 
            placeholder:text-secondary
            focus:border-primary
            disabled:cursor-not-allowed disabled:border-input disabled:opacity-50 disabled:bg-secondary-gray-light/50 disabled:placeholder:text-accent-foreground 
            hover:border-border`,
            className,
          )}
          ref={ref}
          type={type}
          {...props}
        />
        <div className="absolute top-1/2 left-2.5 -translate-y-1/2 w-[17px] h-[17px] text-primary">
          {icon}
        </div>
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input };
