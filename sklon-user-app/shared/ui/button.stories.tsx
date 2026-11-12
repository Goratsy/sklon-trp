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
    variant: "default",
    size: "default",
  },
};

export const Destructive: Story = {
  args: {
    children: "Click me",
    variant: "destructive",
    size: "default",
  },
};

export const Outline: Story = {
  args: {
    children: "Click me",
    variant: "outline",
    size: "default",
  },
};

export const Secondary: Story = {
  args: {
    children: "Click me",
    variant: "secondary",
    size: "default",
  },
};

export const Ghost: Story = {
  args: {
    children: "Click me",
    variant: "ghost",
    size: "default",
  },
};

export const Link: Story = {
  args: {
    children: "Click me",
    variant: "link",
    size: "default",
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
    variant: "default",
    size: "default",
    disabled: true,
  },
};

export const Primary: Story = {
  args: {
    children: "Primary Button",
    variant: "primary",
    size: "default",
  },
};

export const Orange: Story = {
  args: {
    children: "Orange Button",
    variant: "orange",
    size: "default",
  },
};

export const SecondaryGray: Story = {
  args: {
    children: "Secondary Gray Button",
    variant: "secondary-gray",
    size: "default",
  },
};

export const Delete: Story = {
  args: {
    children: "Delete Button",
    variant: "delete",
    size: "default",
  },
};
