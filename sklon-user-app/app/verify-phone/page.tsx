import { Suspense } from 'react';

import { VerifyPhoneForm } from '@/features/auth';

/**
 * Страница подтверждения номера телефона
 * @returns JSX элемент с формой подтверждения SMS кода
 */
export default function VerifyPhonePage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <VerifyPhoneForm />
    </Suspense>
  );
}
