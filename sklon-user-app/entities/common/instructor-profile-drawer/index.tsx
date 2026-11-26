import { useRouter } from 'next/navigation';
import { FC, ReactNode } from 'react';

import { useUser } from '@/shared/store/auth';

import { AdminProfileDrawer } from './admin-drawer';
import { ClientProfileDrawer } from './client-drawer';
import { InstructorProfileDrawer } from './instructor-drawer';

type ProfileDrawerProps = {
  children: ReactNode;
};

export const ProfileDrawer: FC<ProfileDrawerProps> = ({ children }) => {
  const user = useUser();
  const role = user?.role;
  const router = useRouter();

  // Если пользователь не авторизован, перенаправляем на страницу авторизации
  if (!role) {
    return (
      <div
        onClick={() => {
          router.push('/login');
        }}
      >
        {children}
      </div>
    );
  }

  switch (role) {
    case 'Client': {
      return <ClientProfileDrawer>{children}</ClientProfileDrawer>;
    }
    case 'Instructor': {
      return <InstructorProfileDrawer>{children}</InstructorProfileDrawer>;
    }
    case 'Admin': {
      return <AdminProfileDrawer>{children}</AdminProfileDrawer>;
    }
    default: {
      return null;
    }
  }
};
