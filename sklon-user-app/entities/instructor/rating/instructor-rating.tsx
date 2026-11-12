import { Star } from "lucide-react";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

import { InstructorRatingHelper } from "./instructor-rating.helpers";

export interface RatingsDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export interface InstructorRatingProps
  extends React.HTMLAttributes<HTMLDivElement> {
  averageRating: number;
  ratingsDistribution: RatingsDistribution;
}

export const InstructorRating = React.forwardRef<
  HTMLDivElement,
  InstructorRatingProps
>(({ averageRating, className, ratingsDistribution, ...props }, ref) => {
  const totalReviews =
    InstructorRatingHelper.getTotalReviews(ratingsDistribution);

  return (
    <div className={cn("flex flex-col gap-4", className)} ref={ref} {...props}>
      <div className="flex items-end justify-center gap-4">
        <h3 className="text-[18px] font-medium text-slate-900">
          Оценка пользователей
        </h3>
        <div
          className="text-[32px] font-bold h-[42px]"
          style={{ color: "#3721DD" }}
        >
          {averageRating.toFixed(1)}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {InstructorRatingHelper.ratings.map((rating) => {
          const count = ratingsDistribution[rating];
          const percentage = InstructorRatingHelper.getPercentage(
            count,
            totalReviews
          );

          return (
            <div className="flex items-center gap-3" key={rating}>
              <div
                className="flex items-center gap-1 min-w-[60px]"
                style={{ color: "#3721DD" }}
              >
                <span className="text-sm font-medium">{rating}</span>
                <Star className="h-4 w-4 fill-current" />
              </div>
              <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: "#3721DD",
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

InstructorRating.displayName = "InstructorRating";
