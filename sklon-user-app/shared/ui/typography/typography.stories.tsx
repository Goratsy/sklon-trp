import type { Meta, StoryObj } from '@storybook/nextjs';

import { Typography } from './typography';

const meta: Meta<typeof Typography> = {
  argTypes: {
    as: {
      control: 'text',
      description: 'Кастомный HTML тег',
    },
    color: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'destructive',
        'black',
        'white',
        'muted',
        'grey',
        'greyLight',
        'orange',
        'foreground',
        'inherit',
        'none',
      ],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'title', 'none'],
    },
    variant: {
      control: 'select',
      options: ['h2', 'h3', 'p', 'span', 'interpunct', 'none'],
    },
    weight: {
      control: 'select',
      options: ['light', 'regular', 'medium', 'semibold', 'bold', 'none'],
    },
  },
  component: Typography,
  tags: ['autodocs'],
  title: 'Shared/UI/Typography',
};

export default meta;
type Story = StoryObj<typeof Typography>;

// 1. Заголовки
export const Heading2: Story = {
  args: {
    children: 'Заголовок H2',
    color: 'black',
    variant: 'h2',
  },
};

export const Heading3: Story = {
  args: {
    children: 'Заголовок H3',
    color: 'primary',
    variant: 'h3',
  },
};

// 2. Основной текст
export const Paragraph: Story = {
  args: {
    children: 'Это основной текст параграфа, который используется для длинных описаний и контента.',
    color: 'foreground',
    variant: 'p',
  },
};

// 3. Мелкий текст
export const SmallText: Story = {
  args: {
    children: 'Мелкий текст для подписей и деталей',
    color: 'muted',
    size: 'sm',
    variant: 'span',
  },
};

// 4. Интерпункт (точка-разделитель)
export const Interpunct: Story = {
  args: {
    children: ' • ',
    color: 'grey',
    variant: 'interpunct',
  },
};

// 5. Цветовые варианты
export const ColorVariants: Story = {
  render: () => (
    <div className="space-y-2">
      <Typography color="primary" variant="p">
        Primary текст
      </Typography>
      <br />
      <Typography color="destructive" variant="p">
        Ошибка (destructive)
      </Typography>
      <br />
      <Typography color="orange" variant="p">
        Предупреждение (orange)
      </Typography>
      <br />
      <Typography color="greyLight" variant="p">
        Светло-серый текст
      </Typography>
      <br />
    </div>
  ),
};

// 6. Размеры текста
export const SizeVariants: Story = {
  render: () => (
    <div className="space-y-3">
      <Typography size="sm">Мелкий текст (12px)</Typography>
      <br />
      <Typography size="md">Средний текст (14px)</Typography>
      <br />
      <Typography size="lg">Крупный текст (16px)</Typography>
      <br />
      <Typography size="title">Заголовочный размер (16px)</Typography>
      <br />
    </div>
  ),
};

// 7. Начертания (weight)
export const WeightVariants: Story = {
  render: () => (
    <div className="space-y-2">
      <Typography weight="light">Light (300)</Typography>
      <br />
      <Typography weight="regular">Regular (400)</Typography>
      <br />
      <Typography weight="medium">Medium (500)</Typography>
      <br />
      <Typography weight="semibold">Semibold (600)</Typography>
      <br />
      <Typography weight="bold">Bold (700)</Typography>
      <br />
    </div>
  ),
};

// 8. Кастомный HTML тег
export const CustomTag: Story = {
  args: {
    as: 'div',
    children: 'Это div с стилями параграфа',
    className: 'p-4 bg-gray-100 rounded',
    variant: 'p',
  },
};

// 9. Композиция в интерфейсе
export const InterfaceExample: Story = {
  render: () => (
    <div className="max-w-sm space-y-3 p-4 border rounded-lg">
      <Typography variant="h2">Заголовок карточки</Typography>
      <br />
      <Typography variant="p">
        Описание карточки с основной информацией для пользователя.
      </Typography>
      <br />
      <div className="flex items-center gap-2">
        <Typography color="muted" size="sm" variant="span">
          Категория
        </Typography>
        <br />
        <Typography variant="interpunct">•</Typography>
        <br />
        <Typography color="grey" size="sm" variant="span">
          5 мин чтения
        </Typography>
        <br />
      </div>
    </div>
  ),
};

// 10. Комбинация пропсов
export const CombinedProps: Story = {
  args: {
    children: 'Обязательное поле',
    className: 'block mt-1',
    color: 'destructive',
    size: 'md',
    variant: 'span',
    weight: 'semibold',
  },
};
