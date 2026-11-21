'use client';

import { ChangeEvent, Dispatch, FC, SetStateAction, useState } from 'react';

import Star from '@/public/reactSVG/Star';
import { cn } from '@/shared/lib/utils';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  Input,
} from '@/shared/ui';

type DrawerReviewProps = {
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
  isDrawerOpen: boolean;
  lessonDate: string;
};

export const DrawerReview: FC<DrawerReviewProps> = ({
  isDrawerOpen,
  lessonDate,
  setIsDrawerOpen,
}) => {
  const [reviewNumber, setReviewNumber] = useState<number | null>(null);
  const [userTextReview, setUserTextReview] = useState<string | null>(null);

  const onOpenChange = () => {
    setIsDrawerOpen(false);
  };

  const sendReview = () => {
    // todo: отправка сообщения отзыва - здесь должен быть запрос
    console.group('Отправить');
    console.log(`Оценка: ${reviewNumber}`);
    console.log(`Отзыв: ${userTextReview}`);
    console.groupEnd();
  };

  return (
    <Drawer onOpenChange={onOpenChange} open={isDrawerOpen}>
      <DrawerContent>
        <DrawerLayout
          contentClassName="w-full text-center px-[25px] pb-[34px] pt-0"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button disabled={!reviewNumber} onClick={sendReview} variant="confirm">
                  Оставить отзыв
                </Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="text-black font-medium">
                Как прошло занятие
                <br />
                {lessonDate}?
              </DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="mb-7 flex justify-center">
            {[1, 2, 3, 4, 5].map((review) => (
              <div
                key={review}
                onClick={() => setReviewNumber(review !== reviewNumber ? review : null)}
              >
                <Star
                  className={cn(
                    'size-11 text-secondary',
                    reviewNumber && review <= reviewNumber ? 'text-star' : null,
                  )}
                />
              </div>
            ))}
          </div>

          <Input
            onInput={(e: ChangeEvent<HTMLInputElement>) => setUserTextReview(e.target.value)}
            placeholder="Опишите свои впечатления"
          />
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
