import * as React from 'react';

import { cn } from '@/shared/lib/utils';

type ToggleProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * Компонент переключителя с поддержкой всех стандартных атрибутов input
 * @param props - Свойства поля ввода
 * @param props.className - Дополнительные CSS классы для контейнера
 * @param ref - Ref для элемента input
 * @returns JSX элемент поля ввода
 */
const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(({ className, ...props }, ref) => {
  const id = React.useId();

  return (
    <label className={cn('inline-flex items-center cursor-pointer', className)}>
      <input className="sr-only peer" id={id} type="checkbox" {...props} ref={ref} />
      <div
        className="
        relative w-16 h-8 
        bg-secondary peer-focus:outline-none 
        rounded-full peer 
        peer-checked:after:left-9
        peer-checked:after:border-white 
        after:content-[''] 
        after:absolute after:top-1 
        after:left-1 after:right-auto after:bg-white
        after:rounded-full after:h-6 after:w-6 
        after:transition-all after:duration-200 after:ease-in-out
        peer-checked:bg-button-secondary
        peer-disabled:opacity-35"
      ></div>
    </label>
  );
});
Toggle.displayName = 'Toggle';

export { Toggle };
