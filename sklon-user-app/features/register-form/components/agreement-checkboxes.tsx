import { DOCUMENT_PATHS } from '@/shared/constants/document-paths';
import { Checkbox } from '@/shared/ui/checkbox/checkbox';
import { Label } from '@/shared/ui/label/label';
import { Link } from '@/shared/ui/link/link';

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
      <div className="flex items-start gap-3">
        <Checkbox
          checked={agreementPersonalData}
          className="mt-0.5"
          id="agreementPersonalData"
          onCheckedChange={(_checked) => onPersonalDataChange(Boolean(_checked))}
        />
        <Label className="text-sm font-normal cursor-pointer" htmlFor="agreementPersonalData">
          <Link
            className="font-light"
            href={DOCUMENT_PATHS.privacyPolicy}
            onClick={(e) => e.stopPropagation()}
            target="_blank"
          >
            Согласие на обработку персональных данных
          </Link>
        </Label>
      </div>
      <div className="flex items-start gap-3">
        <Checkbox
          checked={agreementService}
          className="mt-0.5"
          id="agreementService"
          onCheckedChange={(_checked) => onServiceChange(Boolean(_checked))}
        />
        <Label className="text-sm font-normal cursor-pointer" htmlFor="agreementService">
          <Link
            className="font-light"
            href={DOCUMENT_PATHS.termsOfService}
            onClick={(e) => e.stopPropagation()}
            target="_blank"
          >
            Соглашение с политикой сервиса
          </Link>
        </Label>
      </div>
    </div>
  );
}
