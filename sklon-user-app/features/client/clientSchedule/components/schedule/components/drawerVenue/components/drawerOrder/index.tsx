'use client';

import { ComponentProps, FC, useState } from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';

import {
  Accordion,
  Button,
  Checkbox,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Label,
  Typography,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

type DrawerOrderProps = ComponentProps<typeof DrawerPrimitive.Root> & {};

export const DrawerOrder: FC<DrawerOrderProps> = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const accordionItems = [
    {
      content: <div>Описание</div>,
      title: 'Занятие 21.01.2026 в 14:00',
    },
    {
      content: (
        <div className="flex flex-col justify-center items-center gap-4">
          <div className="w-full">
            {[1, 1, 1].map((item, index) => (
              <div
                className="flex flex-col gap-1.5 py-5  border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                key={index}
              >
                <Typography color="foreground" variant="p" weight="light">
                  Количество часов: 2 часа
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Место встречи: Здание администрации
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Дата: 18.08.2025
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Время занятия: 10:30 – 12:30
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Стоимость: 5000₽
                </Typography>
              </div>
            ))}
          </div>

          <Button className="w-1/3" size="md" variant="delete">
            Удалить
          </Button>
        </div>
      ),
      title: 'Абонемент (3 занятия)',
    },
  ];

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <Button variant="confirm">Продолжить</Button>
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pb-[100px] pt-0 w-full flex flex-col gap-2.5"
          header={
            <DrawerHeader className="pb-8 px-0 pt-0">
              <div className="relative mt-top">
                <DrawerTitle className="relative block font-nl text-[16px]">Ваш заказ</DrawerTitle>
                <BackLink className="absolute left-0 -top-0.5" onClick={handleCancel} />
              </div>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-2.5 mb-2.5">
            <Typography variant="p" weight="light">
              Инструктор: Иван Иванов
            </Typography>
            <Typography variant="p" weight="light">
              Количество учеников: 1
            </Typography>
            <Typography variant="p" weight="light">
              Тариф: Взрослый
            </Typography>
            <Typography variant="p" weight="light">
              Вид спорта: Сноуборд
            </Typography>
            <Typography variant="p" weight="light">
              Курорт: Горнолыжный курорт Архыз
            </Typography>
            <Typography variant="p" weight="light">
              Занятия:
            </Typography>
          </div>

          <div className="mb-2.5">
            <Accordion
              accordionItems={accordionItems}
              collapsible
              triggerClassName="relative text-[16px]"
              type="single"
              variant="asCard"
            />
          </div>

          <div className="mb-4">
            <Typography className="mb-0.5" color="destructive" variant="p" weight="light">
              Скидка: -3000₽
            </Typography>
            <Typography
              as="div"
              className="leading-none mb-2"
              color="destructive"
              variant="span"
              weight="light"
            >
              Скидка предоставляется в соответствии с тарифным планом
            </Typography>
            <Typography color="black" variant="p" weight="light">
              Итого: 12000₽
            </Typography>
          </div>

          <form>
            <div className="mb-[15px]">
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample" required>
                ФИО
              </Label>
              <Input id="sample" placeholder="Введите ФИО" />
            </div>

            <div className="mb-7">
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample1" required>
                Номер телефона
              </Label>
              <Input id="sample1" placeholder="Введите номер телефона" />
            </div>

            <div className="flex items-center gap-2.5 mb-[15px]">
              <Checkbox id="terms" />
              <Label htmlFor="terms">
                <a
                  className="text-link duration-200 ease-in-out hover:opacity-70 active:opacity-50"
                  href="/"
                >
                  Согласие на обработку персональных данных
                </a>
              </Label>
            </div>

            <div className="flex items-center gap-2.5 ">
              <Checkbox id="terms1" />
              <Label htmlFor="terms1">
                <a
                  className="text-link duration-200 ease-in-out hover:opacity-70 active:opacity-50"
                  href="/"
                >
                  Соглашение с политикой сервиса
                </a>
              </Label>
            </div>

            <div className="fixed bottom-2 gap-0 left-1/2 -translate-x-1/2 w-full px-[25px] pb-5 max-w-maximum">
              <Button type="submit" variant="confirm">
                Оплатить
              </Button>
            </div>
          </form>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
