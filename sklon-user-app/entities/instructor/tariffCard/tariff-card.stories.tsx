// TariffCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { TariffCard } from './';

const meta: Meta<typeof TariffCard> = {
  argTypes: {
    period: { control: 'text' },
    price: { control: 'text' },
  },
  component: TariffCard,
  tags: ['autodocs'],
  title: 'Entities/Instructor/TariffCard',
};

export default meta;
type Story = StoryObj<typeof TariffCard>;

export const Daily: Story = {
  args: {
    imageUrl: 'https://cataas.com/cat',
    period: '15.11.2025 – 21.12.2025',
    price: 5000,
  },
};

export const TariffGroup: Story = {
  render: () => (
    <div className="flex flex-col gap-4 items-center">
      <TariffCard
        amountClients={0}
        className="w-[250px]"
        imageUrl="https://cataas.com/cat"
        period="15.11.2025 – 21.12.2025"
        price={5000}
      />
      <TariffCard
        amountClients={0}
        className="w-[250px]"
        imageUrl="https://cataas.com/cat"
        period="15.11.2025 – 21.12.2025"
        price={500}
      />
      <TariffCard
        amountClients={0}
        className="w-[250px]"
        imageUrl="https://cataas.com/cat"
        period="15.11.2025 – 21.12.2025"
        price={1000}
      />
    </div>
  ),
};
