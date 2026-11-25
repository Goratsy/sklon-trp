import { Link } from '@/shared/ui';

interface FormLinksProps {
  showForgotPassword?: boolean;
  showRegister?: boolean;
}

/**
 * Компонент ссылок формы входа
 * @param props - Свойства компонента
 * @param props.showForgotPassword - Показывать ли ссылку "Забыли пароль?"
 * @param props.showRegister - Показывать ли ссылку "Зарегистрироваться"
 * @returns JSX элемент со ссылками
 */
export function FormLinks({ showForgotPassword = false, showRegister = true }: FormLinksProps) {
  return (
    <div className="space-y-3 text-center">
      {/* Кнопка "Забыли пароль?" пока закомментирована
      {showForgotPassword && (
        <div>
          <Link className="text-link text-sm" href="/forgot-password">
            Забыли пароль?
          </Link>
        </div>
      )}
      */}
      {showRegister && (
        <div>
          <Link className="text-link text-sm" href="/register">
            Зарегистрироваться
          </Link>
        </div>
      )}
      {!showForgotPassword && (
        <div>
          <Link className="text-link text-sm" href="/">
            Войти без регистрации
          </Link>
        </div>
      )}
    </div>
  );
}
