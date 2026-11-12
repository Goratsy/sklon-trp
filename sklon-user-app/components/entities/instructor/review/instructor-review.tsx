import * as React from "react";
import { Star } from "lucide-react";

import { cn } from "@/shared/lib/utils";

export interface InstructorReviewProps
  extends React.HTMLAttributes<HTMLDivElement> {
  firstName: string;
  lastName: string;
  daysAgo: number;
  rating: number;
  text: string;
}

const formatDaysAgo = (days: number): string => {
  if (days === 0) return "сегодня";
  if (days === 1) return "вчера";
  
  const lastDigit = days % 10;
  const lastTwoDigits = days % 100;
  
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${days} дней назад`;
  }
  
  if (lastDigit === 1) {
    return `${days} день назад`;
  }
  
  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${days} дня назад`;
  }
  
  return `${days} дней назад`;
};

export const InstructorReview = React.forwardRef<
  HTMLDivElement,
  InstructorReviewProps
>(
  (
    {
      firstName,
      lastName,
      daysAgo,
      rating,
      text,
      className,
      ...props
    },
    ref
  ) => {
    const [isExpanded, setIsExpanded] = React.useState(false);

    const handleExpand = () => {
      setIsExpanded(true);
    };

    const displayName = `${firstName} ${lastName.charAt(0)}.`;
    const maxLength = 90;
    const needsExpansion = text.length > maxLength;
    const displayText = !isExpanded && needsExpansion 
      ? `${text.slice(0, maxLength)}...` 
      : text;

    return (
      <div
        ref={ref}
        className={cn(
          "w-[363px] rounded-2xl bg-slate-100 p-4 relative",
          !isExpanded && "h-[138px]",
          className
        )}
        {...props}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="h-4 text-base font-semibold leading-4 text-slate-700">
                {displayName}
              </span>
              <span className="h-3 text-xs leading-3 text-slate-500">
                {formatDaysAgo(daysAgo)}
              </span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn(
                    "h-4 w-4",
                    index < rating
                      ? "fill-orange-500 text-orange-500"
                      : "fill-slate-300 text-slate-300"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="relative">
            <p className="text-slate-700">
              {displayText}
            </p>
          </div>
        </div>

        {!isExpanded && needsExpansion && (
          <button
            type="button"
            onClick={handleExpand}
            className="absolute bottom-2 right-2 text-sm text-sky-500 hover:text-sky-600 transition-colors cursor-pointer"
          >
            Посмотреть полностью
          </button>
        )}
      </div>
    );
  }
);

InstructorReview.displayName = "InstructorReview";
