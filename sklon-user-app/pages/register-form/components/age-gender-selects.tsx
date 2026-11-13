import { Label } from '@/shared/ui/label/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select/select';

interface AgeGenderSelectsProps {
  age: string;
  gender: string;
  onAgeChange: (_value: string) => void;
  onGenderChange: (_value: string) => void;
}

/**
 * Компонент выбора возраста и пола
 * @param props - Свойства компонента
 * @returns JSX элемент с селектами возраста и пола
 */
export function AgeGenderSelects({
  age,
  gender,
  onAgeChange,
  onGenderChange,
}: AgeGenderSelectsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label className="text-gray-700 dark:text-gray-300" htmlFor="age">
          Возраст
        </Label>
        <Select onValueChange={onAgeChange} value={age}>
          <SelectTrigger className="w-full" id="age">
            <SelectValue placeholder="Не выбрано" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="child">До 18 лет</SelectItem>
            <SelectItem value="18-25">18-25 лет</SelectItem>
            <SelectItem value="26-35">26-35 лет</SelectItem>
            <SelectItem value="36-50">36-50 лет</SelectItem>
            <SelectItem value="50+">Старше 50 лет</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-gray-700 dark:text-gray-300" htmlFor="gender">
          Пол
        </Label>
        <Select onValueChange={onGenderChange} value={gender}>
          <SelectTrigger className="w-full" id="gender">
            <SelectValue placeholder="Не выбрано" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Мужской</SelectItem>
            <SelectItem value="female">Женский</SelectItem>
            <SelectItem value="not-stated">Не указан</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
