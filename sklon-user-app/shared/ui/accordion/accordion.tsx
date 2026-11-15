import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ComponentProps, FC, ReactNode } from 'react';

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
  default: 'border-b-2 border-secondary text-secondary-foreground',
};

const accordionTriggerStyle: Record<variantsDisplay, string> = {
  asCard: 'py-3 font-light',
  default: 'py-[15px] font-light justify-center gap-1.5',
};

const accordionContentStyle: Record<variantsDisplay, string> = {
  asCard: 'font-light',
  default: 'font-light',
};

type TypeAccordion = ComponentProps<typeof AccordionPrimitive.Root> & {
  accordionItems: { title: string; content: ReactNode }[];
  variant?: variantsDisplay;
};

/**
 * Компонент аккордеона с поддержкой 2 вариантов отображения
 * @param props - Свойства аккордеона
 * @param props.accordionItems - Элементы аккордеона с заголовками и контентом
 * @param props.variant - Разное отображение 'asCard' | 'default'
 * @returns JSX элемент аккордеона
 */
export const Accordion: FC<TypeAccordion> = ({ accordionItems, variant = 'default', ...props }) => {
  return (
    <AccordionShadcn className={accordionStyle[variant]} {...props}>
      {accordionItems.map((item, index) => (
        <AccordionItem className={accordionItemsStyle[variant]} key={index} value={`item-${index}`}>
          <AccordionTrigger className={accordionTriggerStyle[variant]}>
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
