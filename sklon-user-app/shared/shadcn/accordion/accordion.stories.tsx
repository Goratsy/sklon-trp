import type { Meta, StoryObj } from '@storybook/nextjs';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './';

const meta: Meta<typeof Accordion> = {
  argTypes: {
    collapsible: {
      control: 'boolean',
      description: 'Можно ли сворачивать все элементы',
    },
    type: {
      control: 'select',
      description: 'Тип аккордеона',
      options: ['single', 'multiple'],
    },
  },
  component: Accordion,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/Shadcn/Accordion',
};

export default meta;
type Story = StoryObj<typeof Accordion>;

// Пример 1: Простой FAQ
export const FAQExample: Story = {
  args: {
    collapsible: true,
    defaultValue: 'item-1',
    type: 'single',
  },
  render: (args) => (
    <div className="w-full max-w-2xl p-6">
      <h2 className="text-2xl font-bold mb-6">Часто задаваемые вопросы</h2>
      <Accordion {...args} className="space-y-2">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-lg font-medium">
            Как начать пользоваться сервисом?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Для начала использования сервиса необходимо зарегистрироваться, подтвердить email и
            заполнить профиль. После этого вы получите доступ ко всем основным функциям платформы.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2">
          <AccordionTrigger className="text-lg font-medium">
            Какие способы оплаты поддерживаются?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Мы принимаем банковские карты Visa, Mastercard, МИР, а также платежи через Apple Pay,
            Google Pay и СБП.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3">
          <AccordionTrigger className="text-lg font-medium">
            Можно ли отменить подписку?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Да, вы можете отменить подписку в любое время в разделе Настройки аккаунта. Доступ к
            услугам сохранится до конца оплаченного периода.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-4">
          <AccordionTrigger className="text-lg font-medium">
            Как связаться с техподдержкой?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Вы можете написать на почту support@example.com или воспользоваться онлайн-чатом в
            приложении. Среднее время ответа — 2 часа в рабочее время.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

// Пример 2: Развернутые инструкции с множественным выбором
export const InstructionsExample: Story = {
  args: {
    defaultValue: ['step-1'],
    type: 'multiple',
  },
  render: (args) => (
    <div className="w-full max-w-3xl p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Пошаговая инструкция по настройке</h2>
        <p className="text-muted-foreground mt-2">
          Откройте нужные шаги для получения подробных инструкций
        </p>
      </div>

      <Accordion {...args} className="space-y-3">
        <AccordionItem value="step-1">
          <AccordionTrigger className="text-base">
            <div className="flex items-center gap-3">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                1
              </div>
              <span className="text-left">Подготовка документов</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-9 space-y-3">
              <p>Для начала работы потребуются следующие документы:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Паспорт или иной документ, удостоверяющий личность</li>
                <li>СНИЛС (при наличии)</li>
                <li>ИНН (при наличии)</li>
                <li>Документы об образовании</li>
              </ul>
              <p className="text-sm text-muted-foreground">
                Подготовьте сканы или фотографии документов хорошего качества.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="step-2">
          <AccordionTrigger className="text-base">
            <div className="flex items-center gap-3">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                2
              </div>
              <span className="text-left">Регистрация аккаунта</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-9 space-y-3">
              <p>Процесс регистрации состоит из следующих этапов:</p>
              <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                <li>Введите ваш email и придумайте надежный пароль</li>
                <li>Подтвердите email по ссылке в письме</li>
                <li>Заполните личную информацию в профиле</li>
                <li>Загрузите подготовленные документы</li>
              </ol>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="step-3">
          <AccordionTrigger className="text-base">
            <div className="flex items-center gap-3">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                3
              </div>
              <span className="text-left">Верификация профиля</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-9 space-y-3">
              <p>После регистрации необходимо пройти верификацию:</p>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="font-medium mb-2">Среднее время проверки:</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Автоматическая проверка — 15 минут</li>
                  <li>• Ручная проверка документов — 1-2 рабочих дня</li>
                  <li>• В случае вопросов мы свяжемся с вами</li>
                </ul>
              </div>
              <p className="text-sm text-muted-foreground">
                Статус проверки можно отслеживать в личном кабинете.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="step-4">
          <AccordionTrigger className="text-base">
            <div className="flex items-center gap-3">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                4
              </div>
              <span className="text-left">Начало работы</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="pl-9 space-y-4">
              <p>После успешной верификации вы получите доступ к системе:</p>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="font-medium text-sm">Что можно делать сразу:</p>
                  <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                    <li>• Просматривать доступные возможности</li>
                    <li>• Настраивать профиль</li>
                    <li>• Знакомиться с интерфейсом</li>
                  </ul>
                </div>

                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="font-medium text-sm">После обучения:</p>
                  <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                    <li>• Приступать к основным задачам</li>
                    <li>• Использовать все функции</li>
                    <li>• Получать поддержку</li>
                  </ul>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                Рекомендуем пройти краткое обучение в разделе Обучающие материалы.
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
