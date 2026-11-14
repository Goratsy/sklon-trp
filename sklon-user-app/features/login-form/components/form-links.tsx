import { Link } from '@/shared/ui/link/link';

interface FormLinksProps {
  showForgotPassword?: boolean;
}

/**
 * Компонент ссылок формы входа
 * @param props - Свойства компонента
 * @param props.showForgotPassword - Показывать ли ссылку "Забыли пароль?"
 * @returns JSX элемент со ссылками
 */
export function FormLinks({ showForgotPassword = false }: FormLinksProps) {
  return (
    <div className="space-y-3 text-center">
      {showForgotPassword && (
        <div>
          <Link className="text-link text-sm" href="/forgot-password">
            Забыли пароль?
          </Link>
        </div>
      )}
      <div>
        <Link className="text-link text-sm" href="/register">
          Зарегистрироваться
        </Link>
      </div>
    </div>
  );
}
