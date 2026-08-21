/**
 * Single source of truth for the product's identity.
 * Change these values to rebrand the whole app in one place.
 *
 * Named after Ekalavya — the self-taught learner of the Mahabharata who
 * mastered his craft despite being denied a teacher. The opposite of a
 * gatekeeping guru: a fitting symbol for a platform meant to teach anyone,
 * regardless of how their mind learns.
 */
export const brand = {
  name: "Ekalavya",
  tagline: "Learn anything. However your mind works.",
  description:
    "A personalized, self-paced learning platform built for every kind of learner. Turn any syllabus into a focused, gamified path to mastery.",
  // Kept here so meta tags, headers and footers all stay in sync.
  author: "Ekalavya",
} as const;

export type Brand = typeof brand;
