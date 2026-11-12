import type { Meta, StoryObj } from "@storybook/nextjs";

import { InstructorRating } from "./instructor-rating";

const meta = {
  args: {
    averageRating: 4.7,
    ratingsDistribution: {
      1: 0,
      2: 0,
      3: 5,
      4: 20,
      5: 45,
    },
  },
  component: InstructorRating,
  parameters: {
    layout: "centered",
  },
  title: "Entities/InstructorRating",
} satisfies Meta<typeof InstructorRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HighRating: Story = {
  args: {
    averageRating: 4.9,
    ratingsDistribution: {
      1: 0,
      2: 0,
      3: 5,
      4: 15,
      5: 80,
    },
  },
};

export const LowRating: Story = {
  args: {
    averageRating: 2.3,
    ratingsDistribution: {
      1: 50,
      2: 20,
      3: 15,
      4: 10,
      5: 5,
    },
  },
};

export const MixedRating: Story = {
  args: {
    averageRating: 3.5,
    ratingsDistribution: {
      1: 10,
      2: 15,
      3: 25,
      4: 30,
      5: 20,
    },
  },
};

export const FewReviews: Story = {
  args: {
    averageRating: 4.2,
    ratingsDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 1,
      5: 2,
    },
  },
};
