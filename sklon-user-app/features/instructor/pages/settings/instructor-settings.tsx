'use client';

import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { InstructorAllInfoResponse } from '@/shared/network/instructor';

import { cn } from '@/shared/lib/utils';
import { instructorApi } from '@/shared/network/instructor';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/shadcn/popover';
import { useAppStorage } from '@/shared/store/app';
import { useAuth } from '@/shared/store/auth';
import {
  Button,
  Checkbox,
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
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

const BREAK_DURATION_OPTIONS = [
  { minutes: 15, value: '15 минут' },
  { minutes: 30, value: '30 минут' },
  { minutes: 45, value: '45 минут' },
  { minutes: 60, value: '1 час' },
];

function breakMinutesToLabel(minutes?: number | null): string {
  if (minutes == null || minutes <= 0) return BREAK_DURATION_OPTIONS[1].value;
  const found = BREAK_DURATION_OPTIONS.find((o) => o.minutes === minutes);
  return found?.value ?? `${minutes} мин.`;
}

function breakLabelToMinutes(label: string): number {
  const found = BREAK_DURATION_OPTIONS.find((o) => o.value === label);
  return found?.minutes ?? 30;
}

export function InstructorSettings() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { state: appStorage } = useAppStorage();

  const [, setProfile] = useState<InstructorAllInfoResponse | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [description, setDescription] = useState('');
  const [groupClasses, setGroupClasses] = useState(false);
  const [childrenTariff, setChildrenTariff] = useState(true);
  const [adultTariff, setAdultTariff] = useState(true);
  const [sports, setSports] = useState<string[]>([]);
  const [breaksEnabled, setBreaksEnabled] = useState(true);
  const [breakDuration, setBreakDuration] = useState('30 минут');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const maxDescriptionLength = 250;
  const descriptionLength = description.length;

  const sportsOptions = appStorage.sports ?? [];
  const sportsOptionNames =
    sportsOptions.length > 0
      ? sportsOptions.map((s) => String(s.name ?? '')).filter(Boolean)
      : ['Сноуборд', 'Горные лыжи', 'Фрирайд'];
  const selectedSportsSet = new Set(sports);
  const sportsTriggerLabel = sports.length > 0 ? sports.join(', ') : 'Выберите виды спорта';
  const allSportsSelected =
    sportsOptionNames.length > 0 && selectedSportsSet.size === sportsOptionNames.length;
  const noSportsSelected = selectedSportsSet.size === 0;
  const someSportsSelected = !noSportsSelected && !allSportsSelected;

  const handleToggleSport = (name: string, checked: boolean) => {
    if (checked) {
      setSports((prev) => (prev.includes(name) ? prev : [...prev, name]));
    } else {
      setSports((prev) => prev.filter((s) => s !== name));
    }
  };

  const handleSelectAllSports = (checked: boolean | 'indeterminate') => {
    setSports(checked === true ? [...sportsOptionNames] : []);
  };

  useEffect(() => {
    if (!user?.id) return;

    setProfileLoading(true);

    let cancelled = false;

    void (async () => {
      try {
        // 1. Профиль настроек /api/instructors/{id}/profile
        try {
          const profileResult = await instructorApi.getProfile(user.id);
          const profile = profileResult.data as
            | {
                description?: string;
                excludedTariff?: {
                  ages?: Array<'Child' | 'GrownUp'>;
                  isGroupAllowed?: boolean;
                };
                isGapActive?: boolean;
                lessonsGapInMinutes?: number;
                email?: string;
                phoneNumber?: string;
              }
            | undefined;

          if (!cancelled && profile) {
            setDescription(profile.description ?? '');

            const isGapActive = profile.isGapActive ?? (profile.lessonsGapInMinutes ?? 0) > 0;
            setBreaksEnabled(isGapActive);
            setBreakDuration(breakMinutesToLabel(profile.lessonsGapInMinutes));

            const ages = profile.excludedTariff?.ages ?? [];
            setChildrenTariff(!ages.includes('Child'));
            setAdultTariff(!ages.includes('GrownUp'));

            setGroupClasses(profile.excludedTariff?.isGroupAllowed ?? false);

            setEmail(profile.email ?? user.email ?? '');
            setPhone(profile.phoneNumber ?? user.phoneNumber ?? '');
          }
        } catch {
          // игнорируем, отработает фоллбэк ниже
        }

        // 2. Полная инфа /api/instructors/{id} — описание, виды спорта, lessonsGapInMinutes (фоллбэк + дополнение)
        const result = await instructorApi.getById({ path: { id: user.id } });
        if (cancelled) return;

        const data = result.data as InstructorAllInfoResponse | undefined;
        if (data) {
          setProfile(data);

          // Если description ещё пустое (профиль не вернул), берём из основного ответа
          setDescription((prev) => prev || data.description || '');

          setBreaksEnabled((data.lessonsGapInMinutes ?? 0) > 0);
          setBreakDuration(breakMinutesToLabel(data.lessonsGapInMinutes));

          if (data.sports?.length) {
            setSports([...data.sports]);
          }

          const tariffs = (data.tariffs ?? []).map((t) => t.toLowerCase());
          setChildrenTariff((prev) => prev || tariffs.some((t) => t.includes('детск')));
          setAdultTariff((prev) => prev || tariffs.some((t) => t.includes('взросл')));

          setEmail((prev) => prev || user.email || '');
          setPhone((prev) => prev || user.phoneNumber || '');
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.email, user?.phoneNumber]);

  const handleSave = async (): Promise<void> => {
    if (!user?.id || isSaving) return;

    try {
      setIsSaving(true);

      const lessonsGapInMinutes = breaksEnabled ? breakLabelToMinutes(breakDuration) : 0;

      const ages: Array<'Child' | 'GrownUp'> = [];
      if (!childrenTariff) ages.push('Child');
      if (!adultTariff) ages.push('GrownUp');

      const payload = {
        description,
        excludedTariff: {
          ages,
          clientsCount: [] as number[],
          instructionsDurationsInMinutes: [] as number[],
          isGroupAllowed: groupClasses,
          subscriptionsDurationsInDays: [] as number[],
        },
        isGapActive: breaksEnabled,
        lessonsGapInMinutes,
      };

      await instructorApi.updateProfile(payload);

      router.back();
    } catch (error) {
      console.error('Ошибка при сохранении настроек профиля инструктора:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async (): Promise<void> => {
    await logout();
  };

  const showInitialLoader = profileLoading && !description && sports.length === 0;

  if (showInitialLoader) {
    return (
      <div className="flex min-h-screen flex-col bg-background pb-24 pt-4">
        <div className="flex w-full max-w-maximum flex-1 flex-col mx-auto">
          <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px] w-full">
            <BackLink href="/instructor" />
            <Typography
              className="absolute left-1/2 -translate-x-1/2 text-center"
              color="primary"
              variant="h2"
              weight="medium"
            >
              Настройки
            </Typography>
            <div className="w-8 shrink-0" />
          </div>

          <div className="flex flex-1 items-center justify-center px-4 py-6 w-full">
            <SpinnerLogo className="size-9" />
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

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24 pt-4">
      <div className="flex w-full max-w-maximum flex-1 flex-col mx-auto">
        <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px] w-full">
          <BackLink href="/instructor" />
          <Typography
            className="absolute left-1/2 -translate-x-1/2 text-center"
            color="primary"
            variant="h2"
            weight="medium"
          >
            Настройки
          </Typography>
          <div className="w-8 shrink-0" />
        </div>

        <div className="flex flex-1 flex-col items-center px-4 py-6 w-full">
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

            <div className="flex items-center justify-between gap-4">
              <Label className="flex-shrink-0" htmlFor="sport">
                Вид спорта
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className={cn(
                      'flex min-h-9 w-[180px] items-center justify-between gap-2 rounded-xl border border-input bg-white px-3 py-2 text-left text-sm font-normal shadow-none outline-none transition-colors',
                      'hover:border-border focus:border-primary disabled:cursor-not-allowed disabled:opacity-50',
                    )}
                    disabled={profileLoading}
                    id="sport"
                    type="button"
                  >
                    <span className={cn('truncate', sports.length === 0 && 'text-secondary')}>
                      {sportsTriggerLabel}
                    </span>
                    <ChevronDown className="size-4 shrink-0 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-[240px] p-2" sideOffset={6}>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50">
                      <Checkbox
                        checked={
                          allSportsSelected ? true : someSportsSelected ? 'indeterminate' : false
                        }
                        id="sports-select-all"
                        onCheckedChange={handleSelectAllSports}
                      />
                      <Label
                        className="cursor-pointer text-sm font-normal"
                        htmlFor="sports-select-all"
                      >
                        Выбрать всё
                      </Label>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    {sportsOptionNames.map((name) => (
                      <div
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50"
                        key={name}
                        onClick={() => handleToggleSport(name, !selectedSportsSet.has(name))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleToggleSport(name, !selectedSportsSet.has(name));
                          }
                        }}
                        role="button"
                        tabIndex={0}
                      >
                        <Checkbox
                          checked={selectedSportsSet.has(name)}
                          id={`sport-${name}`}
                          onCheckedChange={(checked) => handleToggleSport(name, checked === true)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Label
                          className="cursor-pointer flex-1 text-sm font-normal"
                          htmlFor={`sport-${name}`}
                        >
                          {name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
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
              <Input
                id="phone"
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                value={phone}
              />
            </div>

            <Link className="text-left font-light" href="/terms">
              Пользовательские соглашения
            </Link>

            <div className="px-[25px] max-w-maximum mx-auto w-full">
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

            <div className="px-[25px] max-w-maximum mx-auto w-full">
              <Button
                className="w-full"
                disabled={profileLoading || isSaving}
                onClick={handleSave}
                size="default"
                variant="orange"
              >
                Сохранить
              </Button>
            </div>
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
