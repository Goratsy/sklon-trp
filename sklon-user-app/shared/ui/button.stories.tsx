import type { Meta, StoryObj } from "@storybook/nextjs";

import { Button } from "./button";

const meta = {
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "default",
  },
};

export const Destructive: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "destructive",
  },
};

export const Outline: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "outline",
  },
};

export const Secondary: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "secondary",
  },
};

export const Ghost: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "ghost",
  },
};

export const Link: Story = {
  args: {
    children: "Click me",
    size: "default",
    variant: "link",
  },
};

export const Small: Story = {
  args: {
    children: "Click me",
    size: "sm",
  },
};

export const Large: Story = {
  args: {
    children: "Click me",
    size: "lg",
  },
};

export const Disabled: Story = {
  args: {
    children: "Click me",
    disabled: true,
    size: "default",
    variant: "default",
  },
};

export const Primary: Story = {
  args: {
    children: "Primary Button",
    size: "default",
    variant: "primary",
  },
};

export const Orange: Story = {
  args: {
    children: "Orange Button",
    size: "default",
    variant: "orange",
  },
};

export const SecondaryGray: Story = {
  args: {
    children: "Secondary Gray Button",
    size: "default",
    variant: "secondary-gray",
  },
};

export const Delete: Story = {
  args: {
    children: "Delete Button",
    size: "default",
    variant: "delete",
  },
};
