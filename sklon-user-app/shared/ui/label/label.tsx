import * as React from 'react';

import { cn } from '@/shared/lib/utils';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean };

/**
 * Компонент метки для полей ввода
 * @param props - Свойства метки
 * @param props.children - Дочерние элементы
 * @param props.required - Обязательное ли поле (для отрисовки символа "*")
 * @param props.className - Дополнительные CSS классы
 * @param ref - Ref для элемента label
 * @returns JSX элемент метки
 */
const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ children, className, required, ...props }, ref) => {
    return (
      <label
        className={cn(
          'font-ga font-light text-sm tracking-[0.25px] text-black leading-5 pl-[15px] pb-[5px] peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
          className,
        )}
        ref={ref}
        {...props}
      >
        {children}
        {required && <span className="leading-6 ml-[3px] text-destructive">*</span>}
      </label>
    );
  },
);
Label.displayName = 'Label';

export { Label };
