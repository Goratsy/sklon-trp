import { Input } from '../input/input';
import { Label } from './label';

export default {
  component: Label,
  title: 'Shared/UI/Label',
};

export const Basic = {
  args: {
    children: 'Название поля',
    htmlFor: 'field',
  },
};

export const WithInput = {
  render: () => (
    <div className="w-64 space-y-2">
      <Label className="pl-[15px] pb-[5px]" htmlFor="sample">
        Логин
      </Label>
      <Input id="sample" placeholder="Введите логин" />
    </div>
  ),
};

export const RequiredField = {
  render: () => (
    <div className="w-64 space-y-2">
      <Label className="pl-[15px] pb-[5px]" htmlFor="sample" required>
        Номер телефона
      </Label>
      <Input id="sample" placeholder="Телефон" required />
    </div>
  ),
};
