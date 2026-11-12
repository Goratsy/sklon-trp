import type { Meta, StoryObj } from "@storybook/nextjs";
import { InstructorRating } from "./instructor-rating";

const meta = {
  title: "Entities/InstructorRating",
  component: InstructorRating,
  parameters: {
    layout: "centered",
  },
  args: {
    averageRating: 4.7,
    ratingsDistribution: {
      5: 45,
      4: 20,
      3: 5,
      2: 0,
      1: 0,
    },
  },
} satisfies Meta<typeof InstructorRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HighRating: Story = {
  args: {
    averageRating: 4.9,
    ratingsDistribution: {
      5: 80,
      4: 15,
      3: 5,
      2: 0,
      1: 0,
    },
  },
};

export const LowRating: Story = {
  args: {
    averageRating: 2.3,
    ratingsDistribution: {
      5: 5,
      4: 10,
      3: 15,
      2: 20,
      1: 50,
    },
  },
};

export const MixedRating: Story = {
  args: {
    averageRating: 3.5,
    ratingsDistribution: {
      5: 20,
      4: 30,
      3: 25,
      2: 15,
      1: 10,
    },
  },
};

export const FewReviews: Story = {
  args: {
    averageRating: 4.2,
    ratingsDistribution: {
      5: 2,
      4: 1,
      3: 0,
      2: 0,
      1: 0,
    },
  },
};
