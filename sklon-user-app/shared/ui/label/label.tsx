import * as React from "react";

import { cn } from "@/shared/lib/utils";

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

/**
 * Компонент метки для полей ввода
 * @param props - Свойства метки
 * @param props.className - Дополнительные CSS классы
 * @param ref - Ref для элемента label
 * @returns JSX элемент метки
 */
const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => {
    return (
      <label
        className={cn(
          "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Label.displayName = "Label";

export { Label };
