'use client';

import { ChangeEvent, Dispatch, FC, SetStateAction, useEffect, useState } from 'react';

import { IS_DEV_MODE } from '@/features/common/common.utils';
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

import { useAddUserReview, useCancelPendingLessonOnClose } from './hooks';

type DrawerReviewProps = {
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
  isDrawerOpen: boolean;
  lessonDate: string;
  onOpenChange: () => void;
  lessonId: string;
  shouldCancelReview?: boolean;
};

export const DrawerReview: FC<DrawerReviewProps> = ({
  isDrawerOpen,
  lessonDate,
  lessonId,
  onOpenChange,
  setIsDrawerOpen,
  shouldCancelReview = true,
}) => {
  const [reviewNumber, setReviewNumber] = useState<number | null>(null);
  const [userTextReview, setUserTextReview] = useState<string | null>(null);

  const { addUserReview, isLoading, statusResponse } = useAddUserReview();

  const { cancelPending, resetCancelState } = useCancelPendingLessonOnClose({
    lessonId,
  });

  const sendReview = () => {
    if (!reviewNumber) return;

    if (IS_DEV_MODE) {
      console.group('Отправить');
      console.log(`Оценка: ${reviewNumber}`);
      console.log(`Отзыв: ${userTextReview}`);
      console.groupEnd();
    }

    addUserReview({
      lessonId,
      notes: userTextReview ?? '',
      score: reviewNumber,
    });
  };

  const handleOpenChange = () => {
    if (isDrawerOpen && shouldCancelReview) {
      // Drawer был открыт и сейчас закрывается пользователем
      cancelPending();
    }

    onOpenChange();
  };

  useEffect(() => {
    if (statusResponse >= 200 && statusResponse <= 299) {
      resetCancelState();
      setIsDrawerOpen(false);
    }
  }, [statusResponse, resetCancelState, setIsDrawerOpen]);

  return (
    <Drawer onOpenChange={handleOpenChange} open={isDrawerOpen}>
      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-full text-center px-[25px] pb-[34px] pt-0"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button
                  disabled={!reviewNumber || isLoading}
                  onClick={sendReview}
                  variant="confirm"
                >
                  {isLoading ? 'Отправка...' : 'Оставить отзыв'}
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
                onClick={() =>
                  isLoading || setReviewNumber(review !== reviewNumber ? review : null)
                }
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
            disabled={isLoading}
            onInput={(e: ChangeEvent<HTMLInputElement>) => setUserTextReview(e.target.value)}
            placeholder="Опишите свои впечатления"
          />
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
