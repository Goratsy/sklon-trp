// Select.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { useState } from 'react';

import { Label } from '../';
import { Button } from '../';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../';

const meta: Meta<typeof Select> = {
  argTypes: {
    disabled: { control: 'boolean' },
  },
  component: Select,
  tags: ['autodocs'],
  title: 'Shared/UI/Select',
};

export default meta;
type Story = StoryObj<typeof Select>;

// 1. Базовый селект
export const Basic: Story = {
  render: () => (
    <Select>
      <SelectTrigger>
        <SelectValue placeholder="Выберите город" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="moscow">Москва</SelectItem>
        <SelectItem value="spb">Санкт-Петербург</SelectItem>
        <SelectItem value="kazan">Казань</SelectItem>
        <SelectItem value="ekb">Екатеринбург</SelectItem>
      </SelectContent>
    </Select>
  ),
};

// 2. С значением по умолчанию
export const WithDefaultValue: Story = {
  render: () => (
    <Select defaultValue="spb">
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="moscow">Москва</SelectItem>
        <SelectItem value="spb">Санкт-Петербург</SelectItem>
        <SelectItem value="kazan">Казань</SelectItem>
      </SelectContent>
    </Select>
  ),
};

// 3. С меткой (label)
export const WithLabel: Story = {
  render: () => (
    <div className="grid w-[180px] gap-2">
      <Label htmlFor="city-select">Город проживания</Label>
      <Select>
        <SelectTrigger id="city-select">
          <SelectValue placeholder="Выберите город" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="moscow">Москва</SelectItem>
          <SelectItem value="spb">Санкт-Петербург</SelectItem>
          <SelectItem value="kazan">Казань</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

// 5. Отключенный селект
export const Disabled: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Select disabled>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Отключено" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Опция 1</SelectItem>
          <SelectItem value="2">Опция 2</SelectItem>
        </SelectContent>
      </Select>

      <Select defaultValue="2" disabled>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Опция 1</SelectItem>
          <SelectItem value="2">Опция 2</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

// 6. С группами и разделителями
export const WithGroups: Story = {
  render: () => (
    <Select>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Выберите язык" />
      </SelectTrigger>
      <SelectContent align="start">
        <SelectGroup>
          <SelectLabel>Европа</SelectLabel>
          <SelectItem value="en">Английский</SelectItem>
          <SelectItem value="de">Немецкий</SelectItem>
          <SelectItem value="fr">Французский</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Азия</SelectLabel>
          <SelectItem value="zh">Китайский</SelectItem>
          <SelectItem value="ja">Японский</SelectItem>
          <SelectItem value="ko">Корейский</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Россия</SelectLabel>
          <SelectItem value="ru">Русский</SelectItem>
          <SelectItem value="tt">Татарский</SelectItem>
          <SelectItem value="ce">Чеченский</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

// 7. Длинный список с прокруткой
export const LongList: Story = {
  render: () => {
    const countries = [
      'Россия',
      'США',
      'Китай',
      'Германия',
      'Франция',
      'Япония',
      'Великобритания',
      'Италия',
      'Испания',
      'Канада',
      'Австралия',
      'Бразилия',
      'Индия',
      'Южная Корея',
      'Мексика',
      'Нидерланды',
      'Швейцария',
      'Швеция',
      'Норвегия',
      'Финляндия',
      'Дания',
    ];

    return (
      <Select>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Выберите страну" />
        </SelectTrigger>
        <SelectContent>
          {countries.map((country) => (
            <SelectItem key={country} value={country.toLowerCase()}>
              {country}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },
};

// 8. Контролируемое состояние
export const Controlled: Story = {
  render: function Render() {
    const [value, setValue] = useState('');

    return (
      <div className="space-y-4">
        <Select onValueChange={setValue} value={value}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Выберите фрукт" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">🍎 Яблоко</SelectItem>
            <SelectItem value="banana">🍌 Банан</SelectItem>
            <SelectItem value="orange">🍊 Апельсин</SelectItem>
            <SelectItem value="grape">🍇 Виноград</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-sm space-y-1">
          <div>
            Выбрано: <span className="font-medium">{value || 'ничего'}</span>
          </div>
          <Button disabled={!value} onClick={() => setValue('')} size="sm" variant="ghost">
            Сбросить выбор
          </Button>
        </div>
      </div>
    );
  },
};

// 9. Форма с несколькими селектами
export const FormExample: Story = {
  render: () => (
    <div className="space-y-6 p-4 border rounded-lg max-w-maximum">
      <h3 className="text-lg font-medium">Регистрация</h3>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="country">Страна</Label>
          <Select>
            <SelectTrigger id="country">
              <SelectValue placeholder="Выберите страну" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ru">Россия</SelectItem>
              <SelectItem value="by">Беларусь</SelectItem>
              <SelectItem value="kz">Казахстан</SelectItem>
              <SelectItem value="ua">Украина</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="language">Язык интерфейса</Label>
          <Select defaultValue="ru">
            <SelectTrigger id="language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ru">Русский</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Валюта</Label>
          <Select defaultValue="rub">
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rub">₽ RUB</SelectItem>
              <SelectItem value="usd">$ USD</SelectItem>
              <SelectItem value="eur">€ EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  ),
};

// 10. С иконками в элементах
export const WithIcons: Story = {
  render: () => (
    <Select defaultValue="light">
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="light">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <span>Светлая тема</span>
          </div>
        </SelectItem>
        <SelectItem value="dark">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-800" />
            <span>Темная тема</span>
          </div>
        </SelectItem>
        <SelectItem value="auto">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-linear-to-r from-yellow-400 to-gray-800" />
            <span>Автоматически</span>
          </div>
        </SelectItem>
      </SelectContent>
    </Select>
  ),
};

// 11. Ошибка состояния
export const ErrorState: Story = {
  render: () => (
    <div className="space-y-2">
      <Label className="text-destructive" htmlFor="error-select">
        Поле с ошибкой
      </Label>
      <Select>
        <SelectTrigger
          className="w-[180px] border-destructive focus-visible:ring-destructive/20"
          id="error-select"
        >
          <SelectValue placeholder="Выберите" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">Опция 1</SelectItem>
          <SelectItem value="2">Опция 2</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-sm text-destructive">Это поле обязательно для заполнения</p>
    </div>
  ),
};

// 12. В составе других компонентов
export const InCard: Story = {
  render: () => (
    <div className="border rounded-lg p-4 space-y-4 max-w-sm">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium">Настройки уведомлений</h4>
          <p className="text-sm text-muted-foreground">Настройте как получать уведомления</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="frequency">Частота уведомлений</Label>
          <Select defaultValue="daily">
            <SelectTrigger className="w-[140px]" id="frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="instant">Мгновенно</SelectItem>
              <SelectItem value="hourly">Каждый час</SelectItem>
              <SelectItem value="daily">Ежедневно</SelectItem>
              <SelectItem value="weekly">Еженедельно</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="channel">Канал отправки</Label>
          <Select defaultValue="email">
            <SelectTrigger className="w-[140px]" id="channel">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="push">Push</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="all">Все</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  ),
};
