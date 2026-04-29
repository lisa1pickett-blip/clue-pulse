export type Category =
  | "Worried"
  | "Learning"
  | "Trying"
  | "Choosing"
  | "Switching";

export interface Prompt {
  id: number;
  text: string;
  category: Category;
}

export const PROMPTS: Prompt[] = [
  // CATEGORY 1 — WORRIED
  { id: 1, text: "My period hasn't come, what should I do", category: "Worried" },
  { id: 2, text: "My period pain is really bad, what's wrong", category: "Worried" },
  { id: 3, text: "I'm bleeding between periods, is this normal", category: "Worried" },
  { id: 4, text: "How do I know if I have endometriosis", category: "Worried" },
  { id: 5, text: "Why is my cycle so irregular", category: "Worried" },

  // CATEGORY 2 — LEARNING
  { id: 6, text: "How do I track my periods", category: "Learning" },
  { id: 7, text: "Why does period tracking matter", category: "Learning" },
  { id: 8, text: "What is the luteal phase", category: "Learning" },
  { id: 9, text: "What is perimenopause", category: "Learning" },
  { id: 10, text: "How do I know if I have PCOS", category: "Learning" },

  // CATEGORY 3 — TRYING
  { id: 11, text: "How do I get pregnant", category: "Trying" },
  { id: 12, text: "When am I most fertile", category: "Trying" },
  { id: 13, text: "How do I track ovulation", category: "Trying" },
  { id: 14, text: "Best app for trying to conceive", category: "Trying" },

  // CATEGORY 4 — CHOOSING
  { id: 15, text: "Best period tracker app 2026", category: "Choosing" },
  { id: 16, text: "Most private period tracker", category: "Choosing" },
  { id: 17, text: "Period tracker that doesn't sell my data", category: "Choosing" },
  { id: 18, text: "Best app for PCOS tracking", category: "Choosing" },
  { id: 19, text: "Best app for perimenopause", category: "Choosing" },

  // CATEGORY 5 — SWITCHING
  { id: 20, text: "Should I switch from Flo to Clue", category: "Switching" },
];

export const CATEGORIES: Category[] = [
  "Worried",
  "Learning",
  "Trying",
  "Choosing",
  "Switching",
];
