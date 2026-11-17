'use client';

import { SquarePen } from 'lucide-react';
import { useState } from 'react';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  QuantitiesButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

// const time = [
//   '4:00',
//   '5:00',
//   '6:00',
//   '7:00',
//   '8:00',
//   '9:00',
//   '10:00',
//   '11:00',
//   '12:00',
//   '13:00',
//   '14:00',
//   '15:00',
//   '16:00',
//   '17:00',
//   '18:00',
//   '19:00',
//   '20:00',
//   '21:00',
//   '22:00',
//   '23:00',
// ] as const;

export const DrawerEdit = ({ page }: { page: string }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const localDuration = 1.5;
  const type = 'children';

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        {page === 'schedule' && (
          <div className="relative cursor-pointer after:absolute after:bg-destructive after:size-[7px] after:rounded-full after:-left-0.5 after:-top-0.5 duration-200 ease-in-out hover:opacity-70 active:opacity-50">
            <SquarePen className="relative size-[17px] text-link" />
          </div>
        )}
      </DrawerTrigger>

      <DrawerContent
        className="data-[vaul-drawer-direction=bottom]:max-h-[90vh] data-[vaul-drawer-direction=bottom]:mt-12"
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="w-[100vw]"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button onClick={handleCancel}>Сохранить</Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Отредактируйте параметры занятия</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="flex justify-between items-center mb-[25px]">
            <Typography variant="h3">Занятие №1</Typography>

            <Button className="w-1/3" size="md" variant="delete">
              Удалить
            </Button>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Курорт</Typography>

            <Select disabled>
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="smt" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="smt">Архыз</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Вид спорта</Typography>

            <Select>
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="smt" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="smt">Горные лыжи</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Дата занятия</Typography>

            <Select>
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="smt" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="smt">18.01.2026</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-6">
            <Typography variant="h3">Время начала занятия</Typography>

            <Select>
              <SelectTrigger className="shadow-sm">
                <SelectValue defaultValue="14:00" placeholder="mst:00" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="14:00">14:00</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Typography className="mb-5" variant="h3">
              Ученики
            </Typography>

            <div className="flex flex-col gap-[18px] pl-2.5">
              {/* Взрослые */}
              <div className="flex justify-between items-center">
                <div className="flex flex-col gap-2">
                  <Typography className="leading-none" variant="p">
                    Взрослые
                  </Typography>
                  <Typography className="leading-none" color="greyLight" variant="span">
                    старше 16 лет
                  </Typography>
                </div>
                <div className="flex gap-[22px] items-center">
                  <QuantitiesButton
                    //   disabled={type === 'children'}
                    isIncrement={false}
                    //   onClick={decAdults}
                  />
                  <span
                    className={`w-4 text-center duration-200 transition-colors ease-in-out ${type === 'children' ? 'text-secondary' : ''}`}
                  >
                    {/* {adults} */}1
                  </span>
                  <QuantitiesButton
                  // disabled={type === 'children'} isIncrement onClick={incAdults}
                  />
                </div>
              </div>

              {/* Дети */}
              <div className="flex justify-between items-center">
                <div className="flex flex-col gap-2">
                  <Typography className="leading-none" variant="p">
                    Дети
                  </Typography>
                  <Typography className="leading-none" color="greyLight" variant="span">
                    от 3-х до 16-ти лет
                  </Typography>
                </div>
                <div className="flex gap-[22px] items-center">
                  <QuantitiesButton
                    //   disabled={type === 'adults'}
                    isIncrement={false}
                    //   onClick={decChildren}
                  />
                  <span
                    className={`w-4 text-center duration-200 transition-colors ease-in-out 
                      `}
                    //                       ${type === 'adults' ? 'text-secondary' : ''}
                  >
                    {/* {children} */}0
                  </span>
                  <QuantitiesButton
                  // disabled={type === 'adults'} isIncrement onClick={incChildren}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Выбор длительности */}
          <div className="px-[66px]">
            <Typography
              className="mb-[15px] mt-4 text-center"
              color="grey"
              variant="p"
              weight="light"
            >
              Длительность занятия в часах
            </Typography>

            <div className="grid grid-cols-3 gap-2.5">
              {[1.5, 2, 3, 4, 5, 6].map((value) => (
                <Button
                  className={`${value === localDuration ? 'bg-button-tertiary text-white' : 'bg-white text-secondary-foreground shadow-sm'}`}
                  key={value}
                  size="md"
                  type="button"
                  variant="custom"
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
