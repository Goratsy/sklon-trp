import { type FC, type HTMLAttributes } from 'react';

import { InstructorLgCard } from '@/entities';
import { Carousel, Typography } from '@/shared/ui';

import { InstructorCardVM } from '../../home.types';

type HomeCarouselProps = HTMLAttributes<HTMLDivElement> & { instructors: InstructorCardVM[] };

export const HomeCarousel: FC<HomeCarouselProps> = ({ instructors, ...props }) => {
  return (
    <div {...props}>
      <Typography className="text-center leading-none mb-5" color="primary" variant="h2">
        Предстоящие занятия
      </Typography>

      {instructors.length > 0 ? (
        <Carousel
          className="w-full"
          classNameSlide="min-w-[290px] last:pr-4 py-0"
          classNameSlideContainer="pr-4 mb-0 py-0"
        >
          {instructors.map((instructor) => (
            <InstructorLgCard
              action={instructor.action}
              category={instructor.category}
              date={instructor.date}
              imageUrl={instructor.imageUrl}
              key={instructor.id}
              location={instructor.location}
              name={instructor.name}
              numberReviews={instructor.numberReviews}
              rating={instructor.rating}
              resort={instructor.resort}
              sport={instructor.sport}
              time={instructor.time}
            />
          ))}
        </Carousel>
      ) : (
        <Typography className="mt-[15vh] text-center" color="greyLight" variant="p">
          На данный момент у Вас
          <br /> нет предстоящих занятий.
        </Typography>
      )}
    </div>
  );
};
