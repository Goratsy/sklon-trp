import {
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui';

import { handleAgeChange } from '../utils/age-input-handler';

interface AgeGenderSelectsProps {
  age?: string;
  gender?: string;
  onAgeChange: (_value: string) => void;
  onGenderChange: (_value: string) => void;
}

/**
 * Компонент выбора возраста и пола
 * @param props - Свойства компонента
 * @returns JSX элемент с полем ввода возраста и селектом пола
 */
export function AgeGenderSelects({
  age,
  gender,
  onAgeChange,
  onGenderChange,
}: AgeGenderSelectsProps) {
  const handleAgeChangeWrapper = (e: React.ChangeEvent<HTMLInputElement>): void => {
    handleAgeChange(e, onAgeChange);
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label className="p-2" htmlFor="age">
          Возраст
        </Label>
        <Input
          className="w-full"
          id="age"
          inputMode="numeric"
          max={110}
          min={0}
          onChange={handleAgeChangeWrapper}
          placeholder="Введите возраст"
          type="number"
          value={age || ''}
        />
      </div>

      <div className="space-y-2">
        <Label className="p-2" htmlFor="gender">
          Пол
        </Label>
        <Select onValueChange={onGenderChange} value={gender || ''}>
          <SelectTrigger
            className="w-full border border-input shadow-none data-placeholder:text-secondary text-black"
            id="gender"
          >
            <SelectValue placeholder="Не выбрано" />
          </SelectTrigger>
          <SelectContent className="shadow-none border border-input">
            <SelectItem value="male">Мужской</SelectItem>
            <SelectItem value="female">Женский</SelectItem>
            <SelectItem value="not-stated">Не указан</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
