import { Input } from '@/shared/ui/input/input';
import { Label } from '@/shared/ui/label/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select/select';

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
  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    // Разрешаем только цифры
    if (value === '' || /^\d+$/.test(value)) {
      const numValue = Number.parseInt(value, 10);
      // Ограничиваем значение от 0 до 110
      if (value === '' || (!Number.isNaN(numValue) && numValue >= 0 && numValue <= 110)) {
        onAgeChange(value);
      }
    }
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
          onChange={handleAgeChange}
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
