'use client';

import useEmblaCarousel from 'embla-carousel-react';
import React, { ReactNode, useEffect, useState } from 'react';

import { cn } from '@/shared/lib/utils';

type CarouselProps = {
  children: ReactNode[];
  className?: string;
  classNameSlideContainer?: string;
  classNameSlide?: string;
  shouldDisplayDots?: boolean;
};

export const Carousel: React.FC<CarouselProps> = ({
  children,
  className,
  classNameSlide,
  classNameSlideContainer,
  shouldDisplayDots = true,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: false,
  });

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!emblaApi) return;

    const handleSelect = (): void => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    const handleInit = (): void => {
      setScrollSnaps(emblaApi.scrollSnapList());
      handleSelect();
    };

    emblaApi.on('init', handleInit);
    emblaApi.on('select', handleSelect);

    handleInit();

    return () => {
      emblaApi.off('init', handleInit);
      emblaApi.off('select', handleSelect);
    };
  }, [emblaApi]);

  const scrollTo = (index: number): void => {
    emblaApi?.scrollTo(index);
  };

  return (
    <div className={className}>
      <div className="overflow-hidden" ref={emblaRef}>
        <div className={cn('flex', classNameSlideContainer)}>
          {children.map((slide, index) => (
            <div className={cn('flex-[0_0_74%] pl-4 py-2.5', classNameSlide)} key={index}>
              {slide}
            </div>
          ))}
        </div>
      </div>

      {shouldDisplayDots && (
        <div className="flex justify-center mt-5 gap-2.25">
          {scrollSnaps.map((_, index) => (
            <button
              aria-label={`Go to slide ${index + 1}`}
              className={cn(
                'w-1.25 h-1.25 rounded-full border-none cursor-pointer transition-colors',
                index === selectedIndex ? 'bg-primary' : 'bg-secondary',
              )}
              key={index}
              onClick={() => scrollTo(index)}
              type="button"
            />
          ))}
        </div>
      )}
    </div>
  );
};
