// Drawer.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '../';
import { Input } from '../';
import { Label } from '../';
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerTrigger } from '../';

const meta = {
  argTypes: {
    direction: {
      control: 'select',
      description: 'С какой стороны открывать drawer',
      options: ['top', 'bottom', 'left', 'right'],
    },
    scrollLockTimeout: {
      control: 'number',
      description: 'Таймаут блокировки прокрутки',
    },
    shouldScaleBackground: {
      control: 'boolean',
      description: 'Масштабировать ли фон при открытии',
    },
  },
  component: Drawer,
  parameters: {
    docs: {
      description: {
        component:
          'Drawer компонент построенный на основе Vaul. Поддерживает открытие с разных сторон экрана.',
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Drawer',
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

// Базовая история - Drawer снизу
export const Default: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="ghost">Открыть Drawer (снизу)</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="p-4 pb-0 space-y-4">
          <p>Содержимое drawer. Здесь может быть любой контент: формы, списки, настройки и т.д.</p>
          <p>
            Drawer автоматически адаптируется под высоту контента, но не превысит 80% высоты экрана.
          </p>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">Отмена</Button>
          </DrawerClose>
          <Button>Сохранить</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// Drawer с формой
export const WithForm: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Настройки профиля</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="p-4 pb-0">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Имя</Label>
              <Input id="name" placeholder="Введите ваше имя" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" placeholder="example@mail.com" type="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">О себе</Label>
              <textarea
                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                id="bio"
                placeholder="Расскажите о себе"
              />
            </div>
          </div>
        </div>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="ghost">Отмена</Button>
          </DrawerClose>
          <Button>Сохранить изменения</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// Drawer справа
export const FromRight: Story = {
  render: () => (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button variant="ghost">Меню справа</Button>
      </DrawerTrigger>
      <DrawerContent className="sm:max-w-sm">
        <div className="p-4 pb-0">
          <nav className="space-y-2">
            <Button className="w-full justify-start" variant="ghost">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              Главная
            </Button>
            <Button className="w-full justify-start" variant="ghost">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              Профиль
            </Button>
            <Button className="w-full justify-start" variant="ghost">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
                <path
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              Настройки
            </Button>
          </nav>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button className="w-full" variant="ghost">
              Закрыть
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// Drawer с масштабированием фона
export const WithBackgroundScaling: Story = {
  render: () => (
    <Drawer shouldScaleBackground>
      <DrawerTrigger asChild>
        <Button>Drawer с масштабированием</Button>
      </DrawerTrigger>
      <DrawerContent className="mt-0">
        <div className="p-4 pb-0">
          <p>
            Этот drawer использует эффект масштабирования фона для создания глубины и фокуса на
            контенте.
          </p>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">Закрыть</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const OnlyContent: Story = {
  render: () => (
    <Drawer shouldScaleBackground>
      <DrawerTrigger asChild>
        <Button>Drawer с масштабированием</Button>
      </DrawerTrigger>
      <DrawerContent className="mt-0">
        <div className="p-4 pb-0">
          <p>
            Этот drawer использует эффект масштабирования фона для создания глубины и фокуса на
            контенте. Этот drawer использует эффект масштабирования фона для создания глубины и
            фокуса на контенте. Этот drawer использует эффект масштабирования фона для создания
            глубины и фокуса на контенте. Этот drawer использует эффект масштабирования фона для
            создания глубины и фокуса на контенте. Этот drawer использует эффект масштабирования
            фона для создания глубины и фокуса на контенте. Этот drawer использует эффект
            масштабирования фона для создания глубины и фокуса на контенте. Этот drawer использует
            эффект масштабирования фона для создания глубины и фокуса на контенте. Этот drawer
            использует эффект масштабирования фона для создания глубины и фокуса на контенте. Этот
            drawer использует эффект масштабирования фона для создания глубины и фокуса на контенте.
            Этот drawer использует эффект масштабирования фона для создания глубины и фокуса на
            контенте. Этот drawer использует эффект масштабирования фона для создания глубины и
            фокуса на контенте. Этот drawer использует эффект масштабирования фона для создания
            глубины и фокуса на контенте. Этот drawer использует эффект масштабирования фона для
            создания глубины и фокуса на контенте. drawer использует эффект масштабирования фона для
            создания глубины и фокуса на контенте. Этот drawer использует эффект масштабирования
            фона для создания глубины и фокуса на контенте. Этот drawer использует эффект
            масштабирования фона для создания глубины и фокуса на контенте. Этот drawer использует
            эффект масштабирования фона для создания глубины и фокуса на контенте. Этот drawer
            использует эффект масштабирования фона для создания глубины и фокуса на контенте.
          </p>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">Закрыть</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const WithCloserIcon: Story = {
  render: () => (
    <Drawer shouldScaleBackground>
      <DrawerTrigger asChild>
        <Button>Drawer с масштабированием</Button>
      </DrawerTrigger>
      <DrawerContent className="mt-0" shouldDisplayCloser>
        <div className="p-4 pb-0">
          <p>Здесь был Гор</p>
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="ghost">Закрыть</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

// Контролируемая история для демонстрации разных props
export const Controlled: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Drawer direction="top">
          <DrawerTrigger asChild>
            <Button className="w-full" variant="ghost">
              Сверху
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="p-4">Контент</div>
          </DrawerContent>
        </Drawer>
        <Drawer direction="bottom">
          <DrawerTrigger asChild>
            <Button className="w-full" variant="ghost">
              Снизу
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="p-4">Контент</div>
          </DrawerContent>
        </Drawer>
        <Drawer direction="left">
          <DrawerTrigger asChild>
            <Button className="w-full" variant="ghost">
              Слева
            </Button>
          </DrawerTrigger>
          <DrawerContent className="sm:max-w-sm">
            <div className="p-4">Контент</div>
          </DrawerContent>
        </Drawer>
        <Drawer direction="right">
          <DrawerTrigger asChild>
            <Button className="w-full" variant="ghost">
              Справа
            </Button>
          </DrawerTrigger>
          <DrawerContent className="sm:max-w-sm">
            <div className="p-4">Контент</div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  ),
};

// История для демонстрации бездеятельности (все компоненты отдельно)
export const Anatomy: Story = {
  render: () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Полная структура компонента:</h3>
        <pre className="bg-gray-100 p-4 rounded-md text-sm">
          {`<Drawer>
  <DrawerTrigger>Кнопка открытия</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Заголовок</DrawerTitle>
      <DrawerDescription>Описание</DrawerDescription>
    </DrawerHeader>
    <div>Основной контент</div>
    <DrawerFooter>
      <DrawerClose>Закрыть</DrawerClose>
      <Button>Действие</Button>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`}
        </pre>
      </div>
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Посмотреть пример</Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="p-4">
            <p className="text-sm text-gray-600">
              Этот drawer демонстрирует использование всех частей компонента.
            </p>
          </div>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="ghost">Закрыть</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  ),
};
