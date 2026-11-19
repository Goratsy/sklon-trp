import { FC, ReactNode } from 'react';

import { useUser } from '@/shared/auth';

import { AdminProfileDrawer } from './adminDrawer';
import { ClientProfileDrawer } from './clientDrawer';
import { InstructorProfileDrawer } from './instructorDrawer';

type ProfileDrawerProps = {
  children: ReactNode;
};

export const ProfileDrawer: FC<ProfileDrawerProps> = ({ children }) => {
  const user = useUser();
  const role = user?.role;

  const isDevMode = process.env.NODE_ENV === 'development';
  if (isDevMode) return <AdminProfileDrawer>{children}</AdminProfileDrawer>;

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
