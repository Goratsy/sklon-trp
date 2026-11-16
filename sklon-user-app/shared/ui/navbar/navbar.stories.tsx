import type { Meta, StoryObj } from '@storybook/nextjs';

import { Navbar } from './navbar';

const meta = {
  component: Navbar,
  decorators: [
    (Story) => (
      <div className="relative h-screen">
        {/* Content to show the navbar position */}
        <div className="p-8">
          <h1 className="text-xl font-bold mb-4">Main Content</h1>
          <p className="text-gray-600">
            Scroll down to see the navbar at the bottom. The navbar is fixed to the bottom of the
            viewport.
          </p>
          <div className="mt-8 h-[200vh] bg-linear-to-b from-gray-100 to-gray-300 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">Scrollable content area</p>
          </div>
        </div>
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/',
      },
    },
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Navbar',
} satisfies Meta<typeof Navbar>;

export default meta;
type Story = StoryObj<typeof meta>;

// Base story with no notifications
export const Default: Story = {
  args: {
    numberOfMessages: 0,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/',
      },
    },
  },
};

// With notifications
export const WithNotifications: Story = {
  args: {
    numberOfMessages: 3,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/chat',
      },
    },
  },
};

// With many notifications (show 9+)
export const WithManyNotifications: Story = {
  args: {
    numberOfMessages: 15,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/chat',
      },
    },
  },
};

// Active on different pages
export const OnHistoryPage: Story = {
  args: {
    numberOfMessages: 0,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/history',
      },
    },
  },
};

export const OnProfilePage: Story = {
  args: {
    numberOfMessages: 1,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/profile',
      },
    },
  },
};

// With custom className
export const WithCustomStyling: Story = {
  args: {
    className: 'top-5', // Remove the bottom spacing
    numberOfMessages: 5,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/',
      },
    },
  },
};

// Interactive story for testing
export const Interactive: Story = {
  args: {
    numberOfMessages: 0,
  },
  parameters: {
    nextjs: {
      navigation: {
        pathname: '/',
      },
    },
  },
  render: (args) => (
    <div className="relative h-screen">
      <div className="p-8">
        <h2 className="text-lg font-semibold mb-4">Interactive Navbar Example</h2>
        <p className="text-gray-600 mb-6">
          This story shows how the navbar looks with different states.
        </p>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium mb-2">Current State:</h3>
            <p>Number of messages: {args.numberOfMessages ?? 0}</p>
            <p>
              Badge:{' '}
              {(args.numberOfMessages ?? 0) > 0
                ? (args.numberOfMessages ?? 0) > 9
                  ? '9+'
                  : (args.numberOfMessages ?? 0)
                : 'No badge'}
            </p>
          </div>
        </div>
      </div>
      <Navbar {...args} />
    </div>
  ),
};
