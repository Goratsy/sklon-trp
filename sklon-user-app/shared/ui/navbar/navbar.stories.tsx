import type { Meta, StoryObj } from '@storybook/nextjs';

import { FileText, Home, MessageCircle, User } from 'lucide-react';

import { Navbar } from './navbar';

const meta = {
  component: Navbar,
} satisfies Meta<typeof Navbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      {
        active: false,
        icon: Home,
        label: 'Главная',
        onClick: () => {
          console.log('Home clicked');
        },
      },
      {
        active: true,
        historyIcon: true,
        icon: FileText,
        label: 'История',
        onClick: () => {
          console.log('History clicked');
        },
      },
      {
        active: false,
        badge: 2,
        icon: MessageCircle,
        label: 'Сообщения',
        onClick: () => {
          console.log('Messages clicked');
        },
      },
      {
        active: false,
        icon: User,
        label: 'Профиль',
        onClick: () => {
          console.log('Profile clicked');
        },
      },
    ],
  },
};

export const WithMultipleBadges: Story = {
  args: {
    items: [
      {
        active: false,
        icon: Home,
        label: 'Главная',
      },
      {
        active: false,
        icon: FileText,
        label: 'История',
      },
      {
        active: false,
        badge: 5,
        icon: MessageCircle,
        label: 'Сообщения',
      },
      {
        active: false,
        badge: 12,
        icon: User,
        label: 'Профиль',
      },
    ],
  },
};

export const AllActive: Story = {
  args: {
    items: [
      {
        active: true,
        icon: Home,
        label: 'Главная',
      },
      {
        active: false,
        icon: FileText,
        label: 'История',
      },
      {
        active: false,
        icon: MessageCircle,
        label: 'Сообщения',
      },
      {
        active: false,
        icon: User,
        label: 'Профиль',
      },
    ],
  },
};
