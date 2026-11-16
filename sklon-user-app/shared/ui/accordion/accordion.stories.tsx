import type { Meta, StoryObj } from '@storybook/nextjs';

import { Accordion } from './accordion';

const meta: Meta<typeof Accordion> = {
  argTypes: {
    type: {
      control: 'select',
      description: 'Тип аккордеона (один или несколько открытых)',
      options: ['single', 'multiple'],
    },
    variant: {
      control: 'select',
      description: 'Вариант отображения аккордеона',
      options: ['default', 'asCard'],
    },
  },
  component: Accordion,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Accordion',
};

export default meta;
type Story = StoryObj<typeof Accordion>;

// Пример 1: Default вариант (стандартный)
export const DefaultVariant: Story = {
  args: {
    accordionItems: [
      {
        content: (
          <div className="space-y-2">
            <p>В этом разделе вы можете настроить основные параметры вашего профиля:</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              <li>Изменить имя и фамилию</li>
              <li>Обновить аватар профиля</li>
              <li>Настроить контактную информацию</li>
              <li>Указать дополнительные данные</li>
            </ul>
          </div>
        ),
        title: 'Основные настройки профиля',
      },
      {
        content: (
          <div className="space-y-3">
            <p>Настройки безопасности помогают защитить ваш аккаунт:</p>
            <div className="bg-muted/30 p-3 rounded-md">
              <p className="font-medium text-sm">Рекомендуемые действия:</p>
              <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                <li>• Включить двухфакторную аутентификацию</li>
                <li>• Регулярно менять пароль</li>
                <li>• Проверять историю входов</li>
              </ul>
            </div>
          </div>
        ),
        title: 'Настройки безопасности',
      },
      {
        content: (
          <div className="space-y-2">
            <p>Настройте получение уведомлений:</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <p className="font-medium">Электронная почта:</p>
                <label className="flex items-center gap-2">
                  <input defaultChecked type="checkbox" />
                  <span>Новости и обновления</span>
                </label>
                <label className="flex items-center gap-2">
                  <input defaultChecked type="checkbox" />
                  <span>Личные сообщения</span>
                </label>
              </div>
              <div className="space-y-1">
                <p className="font-medium">Push-уведомления:</p>
                <label className="flex items-center gap-2">
                  <input type="checkbox" />
                  <span>Напоминания</span>
                </label>
                <label className="flex items-center gap-2">
                  <input defaultChecked type="checkbox" />
                  <span>Важные события</span>
                </label>
              </div>
            </div>
          </div>
        ),
        title: 'Уведомления и рассылки',
      },
    ],
    type: 'single',
    variant: 'default',
  },
  render: (args) => (
    <div className="w-full max-w-2xl p-6">
      <h2 className="text-xl font-bold mb-4">Настройки аккаунта</h2>
      <Accordion {...args} />
    </div>
  ),
};

// Пример 2: AsCard вариант (карточный)
export const AsCardVariant: Story = {
  args: {
    accordionItems: [
      {
        content: (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Шаг 1 из 4</span>
              <span className="font-medium">Заполнение данных</span>
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Имя</label>
                  <input
                    className="w-full border rounded-md px-3 py-1.5 text-sm"
                    placeholder="Введите имя"
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Телефон</label>
                  <input
                    className="w-full border rounded-md px-3 py-1.5 text-sm"
                    placeholder="+7 (___) ___-__-__"
                    type="tel"
                  />
                </div>
              </div>
              <button className="w-full bg-primary text-primary-foreground py-2 rounded-md text-sm font-medium">
                Продолжить
              </button>
            </div>
          </div>
        ),
        title: 'Оформление заказа',
      },
      {
        content: (
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input defaultChecked name="delivery" type="radio" />
                <div className="flex-1">
                  <p className="font-medium">Курьерская доставка</p>
                  <p className="text-sm text-muted-foreground">Доставка до двери, 1-2 дня</p>
                </div>
                <span className="font-medium">от 300₽</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input name="delivery" type="radio" />
                <div className="flex-1">
                  <p className="font-medium">Пункт выдачи</p>
                  <p className="text-sm text-muted-foreground">Самовывоз, 2-3 дня</p>
                </div>
                <span className="font-medium">бесплатно</span>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input name="delivery" type="radio" />
                <div className="flex-1">
                  <p className="font-medium">Экспресс доставка</p>
                  <p className="text-sm text-muted-foreground">В течение 3 часов</p>
                </div>
                <span className="font-medium">от 800₽</span>
              </label>
            </div>
          </div>
        ),
        title: 'Способ доставки',
      },
      {
        content: (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input defaultChecked name="payment" type="radio" />
                <span className="font-medium">Картой онлайн</span>
              </label>

              <label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input name="payment" type="radio" />
                <span className="font-medium">Наличными</span>
              </label>

              <label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input name="payment" type="radio" />
                <span className="font-medium">СБП</span>
              </label>

              <label className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-muted/30">
                <input name="payment" type="radio" />
                <span className="font-medium">Рассрочка</span>
              </label>
            </div>

            <div className="bg-muted/30 p-3 rounded-md">
              <p className="text-sm font-medium mb-1">Итоговая сумма:</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">4 850₽</span>
                <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium">
                  Оплатить
                </button>
              </div>
            </div>
          </div>
        ),
        title: 'Оплата',
      },
    ],
    defaultValue: 'item-0',
    type: 'single',
    variant: 'asCard',
  },
  render: (args) => (
    <div className="w-full max-w-2xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Оформление заказа</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Заполните все этапы для завершения покупки
        </p>
      </div>
      <Accordion {...args} />
      <div className="mt-4 text-sm text-muted-foreground">
        * Все этапы можно заполнять в любом порядке
      </div>
    </div>
  ),
};
