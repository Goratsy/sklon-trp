import { Slot } from '@radix-ui/react-slot'
import { CalendarDays, Clock, MapPin } from 'lucide-react'
import Image from 'next/image'
import * as React from 'react'

import { cn } from '@/shared/lib/utils'

type InstructorCardSize = 'default' | 'compact'

export interface InstructorCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  name: string
  sport: string
  category?: string
  date: string
  time?: string
  location: string
  imageUrl: string
  imageAlt?: string
  action?: React.ReactNode
  size?: InstructorCardSize
}

const sizeClasses: Record<
  InstructorCardSize,
  { container: string, content: string, action: string }
> = {
  compact: {
    action: 'mt-3',
    container: 'min-h-[240px] sm:min-h-[260px] aspect-[4/4.5]',
    content: 'p-5 gap-4',
  },
  default: {
    action: 'mt-4',
    container: 'min-h-[320px] sm:min-h-[360px] aspect-[4/5]',
    content: 'p-6 sm:p-8 gap-5',
  },
}

export const InstructorCard = React.forwardRef<
  HTMLDivElement,
  InstructorCardProps
>(
  (
    {
      action,
      category,
      className,
      date,
      imageAlt,
      imageUrl,
      location,
      name,
      size = 'default',
      sport,
      time,
      ...props
    },
    ref,
  ) => {
    const sizeConfig = sizeClasses[size]

    return (
      <div
        className={cn(
          'group relative overflow-hidden rounded-3xl bg-slate-900 shadow-[0_16px_40px_rgba(15,23,42,0.3)] transition-transform duration-300 hover:-translate-y-1',
          sizeConfig.container,
          className,
        )}
        ref={ref}
        {...props}
      >
        <Image
          alt={imageAlt ?? name}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          fill
          priority={false}
          sizes="(max-width: 768px) 100vw, 400px"
          src={imageUrl}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/45 to-black/90" />

        <div className="relative flex h-full flex-col text-white">
          <div
            className={cn('mt-auto flex flex-col gap-4', sizeConfig.content)}
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold sm:text-2xl">
                    {name}
                  </span>
                </div>
                <span className="text-sm sm:text-base text-white/80">
                  {sport}
                  {category ? ` / ${category}` : ''}
                </span>
              </div>

              <div className="flex flex-col gap-2 text-sm sm:text-base text-white/80">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-white/70" />
                  <span className="font-medium text-white">{date}</span>
                  {time
                    ? (
                        <>
                          <Clock className="h-4 w-4 text-orange-300" />
                          <span className="font-semibold text-orange-300">
                            {time}
                          </span>
                        </>
                      )
                    : null}
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-white/70" />
                  <span className="text-white">{location}</span>
                </div>
              </div>
            </div>

            <div className={cn('w-full', sizeConfig.action)}>
              {action !== undefined
                ? (
                    <Slot className="inline-flex w-full items-center justify-center">
                      {action}
                    </Slot>
                  )
                : undefined}
            </div>
          </div>
        </div>
      </div>
    )
  },
)

InstructorCard.displayName = 'InstructorCard'
