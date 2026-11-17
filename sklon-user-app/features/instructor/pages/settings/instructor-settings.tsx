'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAuth } from '@/shared/auth';
import { cn } from '@/shared/lib/utils';
import {
  Button,
  Input,
  Label,
  Link,
  Navbar,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Toggle,
  Typography,
} from '@/shared/ui';

export function InstructorSettings() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const [description, setDescription] = useState('');
  const [groupClasses, setGroupClasses] = useState(false);
  const [childrenTariff, setChildrenTariff] = useState(true);
  const [adultTariff, setAdultTariff] = useState(true);
  const [sport, setSport] = useState('Сноуборд');
  const [breaksEnabled, setBreaksEnabled] = useState(true);
  const [breakDuration, setBreakDuration] = useState('30 минут');
  const [email, setEmail] = useState(user?.email || 'redich.m4@gmail.com');
  const [phone, setPhone] = useState(user?.phoneNumber || '+7(982) 110-56-58');

  const maxDescriptionLength = 250;
  const descriptionLength = description.length;

  const handleSave = async (): Promise<void> => {
    try {
      console.log('Сохранить настройки', {
        adultTariff,
        breakDuration,
        breaksEnabled,
        childrenTariff,
        description,
        email,
        groupClasses,
        phone,
        sport,
      });
      router.back();
    } catch (error) {
      console.error('Ошибка при сохранении настроек:', error);
    }
  };

  const handleLogout = async (): Promise<void> => {
    await logout();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <div className="flex items-center justify-center px-4 pt-4 pb-6">
        <div className="w-full max-w-[400px] flex items-center gap-4">
          <button
            className="flex items-center gap-2 text-link font-light transition-opacity hover:opacity-70"
            onClick={() => router.back()}
            type="button"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Назад
          </button>
          <Typography className="flex-1 text-center" color="primary" variant="h2" weight="medium">
            Настройки
          </Typography>
          <div className="w-[70px]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center px-4 py-6">
        <div className="w-full max-w-[380px] flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Описание</Label>
              <Typography color="secondary" variant="span" weight="light">
                {descriptionLength}/{maxDescriptionLength}
              </Typography>
            </div>
            <textarea
              className={cn(
                'min-h-[80px] w-full rounded-xl border border-input bg-white',
                'px-[15px] py-2 font-ga text-sm text-accent-foreground',
                'outline-none duration-200 ease-in-out placeholder:text-secondary',
                'focus:border-primary hover:border-border resize-none',
              )}
              id="description"
              maxLength={maxDescriptionLength}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Добавьте описание"
              value={description}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="groupClasses">Групповые занятия</Label>
            <Toggle
              checked={groupClasses}
              id="groupClasses"
              onChange={(e) => setGroupClasses(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="childrenTariff">Детский тариф</Label>
            <Toggle
              checked={childrenTariff}
              id="childrenTariff"
              onChange={(e) => setChildrenTariff(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="adultTariff">Взрослый тариф</Label>
            <Toggle
              checked={adultTariff}
              id="adultTariff"
              onChange={(e) => setAdultTariff(e.target.checked)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-r border-secondary pr-4">
            <Label className="flex-shrink-0" htmlFor="sport">
              Вид спорта
            </Label>
            <Select onValueChange={setSport} value={sport}>
              <SelectTrigger className="w-[130px] shadow-none" id="sport">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Сноуборд">Сноуборд</SelectItem>
                <SelectItem value="Горные лыжи">Горные лыжи</SelectItem>
                <SelectItem value="Фрирайд">Фрирайд</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-2">
            <Label htmlFor="breaksEnabled">Перерывы между бронями</Label>
            <Toggle
              checked={breaksEnabled}
              id="breaksEnabled"
              onChange={(e) => setBreaksEnabled(e.target.checked)}
            />
          </div>

          {breaksEnabled && (
            <div className="flex items-center justify-between gap-4">
              <Label className="flex-shrink-0" htmlFor="breakDuration">
                Длительность перерыва
              </Label>
              <Select onValueChange={setBreakDuration} value={breakDuration}>
                <SelectTrigger className="w-[130px] shadow-none" id="breakDuration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15 минут">15 минут</SelectItem>
                  <SelectItem value="30 минут">30 минут</SelectItem>
                  <SelectItem value="45 минут">45 минут</SelectItem>
                  <SelectItem value="1 час">1 час</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-border pt-2">
            <Label htmlFor="email">Электронная почта</Label>
            <Input
              id="email"
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              value={email}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Номер телефона</Label>
            <Input id="phone" onChange={(e) => setPhone(e.target.value)} type="tel" value={phone} />
          </div>

          <Link className="text-left font-light" href="/terms">
            Пользовательские соглашения
          </Link>

          <div className="px-[25px] max-w-md mx-auto w-full">
            <Button
              className={cn(
                'bg-button-delete text-destructive hover:bg-button-delete/90',
                'w-full',
              )}
              onClick={handleLogout}
              size="default"
              variant="custom"
            >
              Выйти
            </Button>
          </div>

          <div className="px-[25px] max-w-md mx-auto w-full">
            <Button
              className="bg-orange text-white hover:bg-orange/90 w-full"
              onClick={handleSave}
              size="default"
              variant="custom"
            >
              Сохранить
            </Button>
          </div>
        </div>
      </div>

      <Navbar
        numberOfMessages={0}
        paths={{
          chat: '/instructor/chat',
          history: '/instructor/history',
          home: '/instructor',
          profile: '/instructor/profile',
        }}
      />
    </div>
  );
}
