import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';
import {
  AccordionContent,
  AccordionItem,
  Accordion as AccordionShadcn,
  AccordionTrigger,
} from '@/shared/shadcn';

type variantsDisplay = 'asCard' | 'default';

const accordionStyle: Record<variantsDisplay, string> = {
  asCard: 'flex flex-col gap-2.5',
  default: 'w-full',
};

const accordionItemsStyle: Record<variantsDisplay, string> = {
  asCard: 'bg-white border-none shadow-xs rounded-[19px] px-5 text-foreground font-light',
  default:
    'relative after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-0 after:h-px after:w-[calc(100%-100px)] after:rounded-full after:bg-secondary last:after:hidden border-none text-secondary-foreground',
};

const accordionTriggerStyle: Record<variantsDisplay, string> = {
  asCard: 'py-3 font-light',
  default: 'pt-[15px] pb-0 mx-[25px] font-light justify-center gap-1.5',
};

const accordionContentStyle: Record<variantsDisplay, string> = {
  asCard: 'font-light',
  default: 'font-light py-[15px]',
};

export type TypeAccordion = ComponentProps<typeof AccordionPrimitive.Root> & {
  accordionItems: { title: string | ReactNode; content: ReactNode }[];
  variant?: variantsDisplay;
  triggerClassName?: string;
};

/**
 * Компонент аккордеона с поддержкой 2 вариантов отображения
 * @param props - Свойства аккордеона
 * @param props.accordionItems - Элементы аккордеона с заголовками и контентом
 * @param props.variant - Разное отображение 'asCard' | 'default'
 * @returns JSX элемент аккордеона
 */
export const Accordion: FC<TypeAccordion> = ({
  accordionItems,
  triggerClassName,
  variant = 'default',
  ...props
}) => {
  return (
    <AccordionShadcn className={accordionStyle[variant]} {...props}>
      {accordionItems.map((item, index) => (
        <AccordionItem className={accordionItemsStyle[variant]} key={index} value={`item-${index}`}>
          <AccordionTrigger className={cn(accordionTriggerStyle[variant], triggerClassName)}>
            {item.title}
          </AccordionTrigger>
          <AccordionContent className={accordionContentStyle[variant]}>
            {item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </AccordionShadcn>
  );
};
