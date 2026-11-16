import type { Meta, StoryObj } from '@storybook/nextjs';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from './';

const meta: Meta<typeof ChartContainer> = {
  component: ChartContainer,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/Shadcn/Chart',
};

export default meta;
type Story = StoryObj<typeof ChartContainer>;

// Данные для всех графиков
const salesData = [
  { expenses: 2400, month: 'Янв', revenue: 4000 },
  { expenses: 1398, month: 'Фев', revenue: 3000 },
  { expenses: 2000, month: 'Мар', revenue: 9800 },
  { expenses: 2780, month: 'Апр', revenue: 3908 },
  { expenses: 1890, month: 'Май', revenue: 4800 },
  { expenses: 2390, month: 'Июн', revenue: 3800 },
];

const categoryData = [
  { category: 'Электроника', color: '#8884d8', value: 400 },
  { category: 'Одежда', color: '#82ca9d', value: 300 },
  { category: 'Книги', color: '#ffc658', value: 200 },
  { category: 'Продукты', color: '#ff8042', value: 278 },
  { category: 'Красота', color: '#0088fe', value: 189 },
];

const websiteTrafficData = [
  { date: '1', users: 2400, visits: 4000 },
  { date: '2', users: 1398, visits: 3000 },
  { date: '3', users: 9800, visits: 2000 },
  { date: '4', users: 3908, visits: 2780 },
  { date: '5', users: 4800, visits: 1890 },
  { date: '6', users: 3800, visits: 2390 },
  { date: '7', users: 4300, visits: 3490 },
];

// Конфигурации для графиков
const barChartConfig = {
  expenses: {
    color: '#ef4444', // red-500
    label: 'Расходы',
  },
  revenue: {
    color: '#3b82f6', // blue-500
    label: 'Доход',
  },
} as const;

const lineChartConfig = {
  users: {
    color: '#8b5cf6', // violet-500
    label: 'Пользователи',
  },
  visits: {
    color: '#10b981', // emerald-500
    label: 'Визиты',
  },
} as const;

const pieChartConfig = {
  Книги: {
    color: '#ffc658',
    label: 'Книги',
  },
  Красота: {
    color: '#0088fe',
    label: 'Красота',
  },
  Одежда: {
    color: '#82ca9d',
    label: 'Одежда',
  },
  Продукты: {
    color: '#ff8042',
    label: 'Продукты',
  },
  Электроника: {
    color: '#8884d8',
    label: 'Электроника',
  },
} as const;

// Пример 1: Столбчатая диаграмма (Bar Chart)
export const BarChartExample: Story = {
  render: () => (
    <div className="p-6 space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">Финансовые показатели по месяцам</h2>
        <p className="text-sm text-muted-foreground">Доходы и расходы за первое полугодие</p>
      </div>

      <ChartContainer className="h-[300px] w-full" config={barChartConfig}>
        <BarChart data={salesData}>
          <CartesianGrid vertical={false} />
          <XAxis axisLine={false} dataKey="month" tickLine={false} tickMargin={8} />
          <YAxis
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
            tickLine={false}
            tickMargin={8}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[4, 4, 0, 0]} />
          <ChartLegend content={<ChartLegendContent />} verticalAlign="bottom" />
        </BarChart>
      </ChartContainer>

      <div className="text-sm text-muted-foreground">* Данные представлены в тысячах долларов</div>
    </div>
  ),
};

// Пример 2: Линейный график (Line Chart)
export const LineChartExample: Story = {
  render: () => (
    <div className="p-6 space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">Статистика посещаемости сайта</h2>
        <p className="text-sm text-muted-foreground">Ежедневные показатели за неделю</p>
      </div>

      <ChartContainer className="h-[300px] w-full" config={lineChartConfig}>
        <LineChart data={websiteTrafficData}>
          <CartesianGrid vertical={false} />
          <XAxis axisLine={false} dataKey="date" tickLine={false} tickMargin={8} />
          <YAxis axisLine={false} tickLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line
            activeDot={{ r: 6 }}
            dataKey="visits"
            dot={{ r: 4 }}
            stroke="var(--color-visits)"
            strokeWidth={2}
            type="monotone"
          />
          <Line
            activeDot={{ r: 6 }}
            dataKey="users"
            dot={{ r: 4 }}
            stroke="var(--color-users)"
            strokeWidth={2}
            type="monotone"
          />
          <ChartLegend content={<ChartLegendContent />} verticalAlign="bottom" />
        </LineChart>
      </ChartContainer>

      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span>Визиты</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-violet-500"></div>
          <span>Пользователи</span>
        </div>
      </div>
    </div>
  ),
};

// Пример 3: Круговая диаграмма (Pie Chart)
export const PieChartExample: Story = {
  render: () => (
    <div className="p-6 space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">Распределение продаж по категориям</h2>
        <p className="text-sm text-muted-foreground">Доля категорий в общем объеме продаж</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <ChartContainer className="h-[300px] w-full" config={pieChartConfig}>
          <PieChart>
            <Pie
              cx="50%"
              cy="50%"
              data={categoryData}
              dataKey="value"
              label
              nameKey="category"
              outerRadius={100}
            >
              {categoryData.map((entry, index) => (
                <Cell fill={entry.color} key={`cell-${index}`} />
              ))}
            </Pie>
            <ChartTooltip content={<ChartTooltipContent />} />
          </PieChart>
        </ChartContainer>

        <div className="space-y-3">
          {categoryData.map((item, index) => (
            <div className="flex items-center justify-between" key={index}>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }} />
                <span className="text-sm">{item.category}</span>
              </div>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        Всего продаж: {categoryData.reduce((sum, item) => sum + item.value, 0)} единиц
      </div>
    </div>
  ),
};

// Пример 4: Смешанный график
export const MixedChartExample: Story = {
  render: () => (
    <div className="p-6 space-y-4 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">Анализ эффективности кампании</h2>
        <p className="text-sm text-muted-foreground">Конверсии и затраты по дням кампании</p>
      </div>

      <ChartContainer
        className="h-[350px] w-full"
        config={{
          conversions: { color: '#10b981', label: 'Конверсии' },
          cost: { color: '#f59e0b', label: 'Затраты' },
          cpa: { color: '#8b5cf6', label: 'CPA' },
        }}
      >
        <BarChart
          data={salesData.map((item) => ({
            ...item,
            cpa: ((item.expenses / item.revenue) * 100).toFixed(1),
          }))}
        >
          <CartesianGrid vertical={false} />
          <XAxis axisLine={false} dataKey="month" tickLine={false} tickMargin={8} />
          <YAxis
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
            tickLine={false}
            tickMargin={8}
            yAxisId="left"
          />
          <YAxis
            axisLine={false}
            orientation="right"
            tickFormatter={(value) => `${value}%`}
            tickLine={false}
            tickMargin={8}
            yAxisId="right"
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="revenue"
            fill="var(--color-conversions)"
            radius={[4, 4, 0, 0]}
            yAxisId="left"
          />
          <Bar dataKey="expenses" fill="var(--color-cost)" radius={[4, 4, 0, 0]} yAxisId="left" />
          <Line
            activeDot={{ r: 6 }}
            dataKey="cpa"
            dot={{ r: 4 }}
            stroke="var(--color-cpa)"
            strokeWidth={2}
            type="monotone"
            yAxisId="right"
          />
          <ChartLegend content={<ChartLegendContent />} verticalAlign="bottom" />
        </BarChart>
      </ChartContainer>

      <div className="text-sm text-muted-foreground grid grid-cols-3 gap-4">
        <div className="p-3 bg-muted/30 rounded-lg">
          <p className="font-medium">Средняя конверсия</p>
          <p className="text-lg font-bold text-emerald-600">12.4%</p>
        </div>
        <div className="p-3 bg-muted/30 rounded-lg">
          <p className="font-medium">Общие затраты</p>
          <p className="text-lg font-bold text-amber-600">$12,458</p>
        </div>
        <div className="p-3 bg-muted/30 rounded-lg">
          <p className="font-medium">Средний CPA</p>
          <p className="text-lg font-bold text-violet-600">$24.18</p>
        </div>
      </div>
    </div>
  ),
};
