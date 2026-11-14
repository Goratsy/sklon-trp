import { Link } from '@/shared/ui/link/link';

/**
 * Компонент ссылок формы входа
 * @returns JSX элемент со ссылками
 */
export function FormLinks() {
  return (
    <div className="space-y-3 text-center">
      <div>
        <Link
          className="text-[hsl(var(--button-primary))] text-sm hover:underline"
          href="/forgot-password"
        >
          Забыли пароль?
        </Link>
      </div>
      <div>
        <Link
          className="text-[hsl(var(--button-primary))] text-sm hover:underline"
          href="/register"
        >
          Зарегистрироваться
        </Link>
      </div>
    </div>
  );
}
