import { Checkbox } from "@/shared/ui/checkbox/checkbox";
import { Label } from "@/shared/ui/label/label";

interface AgreementCheckboxesProps {
  agreementPersonalData: boolean;
  agreementService: boolean;
  onPersonalDataChange: (checked: boolean) => void;
  onServiceChange: (checked: boolean) => void;
}

/**
 * Компонент чекбоксов соглашений
 * @param props - Свойства компонента
 * @returns JSX элемент с чекбоксами соглашений
 */
export function AgreementCheckboxes({
  agreementPersonalData,
  agreementService,
  onPersonalDataChange,
  onServiceChange,
}: AgreementCheckboxesProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Checkbox
          checked={agreementPersonalData}
          id="agreementPersonalData"
          onCheckedChange={(_checked) =>
            onPersonalDataChange(Boolean(_checked))
          }
        />
        <Label
          className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
          htmlFor="agreementPersonalData"
        >
          Согласие на обработку персональных данных
        </Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox
          checked={agreementService}
          id="agreementService"
          onCheckedChange={(_checked) => onServiceChange(Boolean(_checked))}
        />
        <Label
          className="text-sm font-normal text-gray-700 dark:text-gray-300 cursor-pointer"
          htmlFor="agreementService"
        >
          Соглашение с политикой сервиса
        </Label>
      </div>
    </div>
  );
}
