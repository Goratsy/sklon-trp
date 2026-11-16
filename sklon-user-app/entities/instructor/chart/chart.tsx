'use client';

import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';

import { cn } from '@/shared/lib/utils';
import { ChartContainer, ChartTooltipContent } from '@/shared/shadcn';

import { getCellColor, normalized, tooltipValueNode, yTickFormatter } from './chart.helpers';

export type DayData = {
  day: string;
  earnings: number;
  lessons: number;
};

export interface InstructorChartProps {
  data: DayData[];
  className?: string;
  classNameChartContainer?: string;
  id?: string;
}

const chartConfig = {
  earnings: { label: 'Заработок' },
} as const;

export function InstructorChart({
  className,
  classNameChartContainer,
  data,
  id,
}: InstructorChartProps) {
  const tooltipFormatter = (value: number, lessons: number) => (
    <div className="font-light text-sm flex flex-col gap-2.5 leading-none">
      <span>Кол-во занятий: {lessons}</span>
      <span>{tooltipValueNode(value)}</span>
    </div>
  );

  const normalizedData = normalized(data);
  const sumEarnings = normalizedData.reduce((sum, arrya) => sum + arrya.earnings, 0);
  const averageEarnings = sumEarnings / normalizedData.length;

  return (
    <div className={cn('w-full min-w-0', className)}>
      <ChartContainer
        className={cn('w-full h-[40vw] -translate-x-5', classNameChartContainer)}
        config={chartConfig}
        id={id}
      >
        <BarChart barCategoryGap="20%" data={normalizedData}>
          <ReferenceLine
            stroke="var(--color-secondary)"
            strokeDasharray="6 6"
            strokeWidth={1}
            y={averageEarnings}
          />

          <CartesianGrid horizontal={false} vertical={false} />

          <XAxis
            axisLine={false}
            className="font-light"
            color="var(--color-secondary)"
            dataKey="day"
            tickLine={false}
          />
          <YAxis
            axisLine={false}
            className="font-light"
            color="var(--color-secondary)"
            tickFormatter={yTickFormatter}
            tickLine={false}
          />

          <Tooltip
            content={
              <ChartTooltipContent
                className="p-2.5 rounded-[10px] text-black shadow-xl"
                formatter={(v, ...rest) => tooltipFormatter(Number(v), rest[1].payload?.lessons)}
                labelKey="day"
                nameKey="day"
              />
            }
            labelClassName="bg-transparent"
          />

          <Bar dataKey="earnings" isAnimationActive={false} name="Заработок" radius={9}>
            {normalizedData.map((entry, index) => (
              <Cell fill={getCellColor(entry.earnings, averageEarnings)} key={`cell-${index}`} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
