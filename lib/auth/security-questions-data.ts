/**
 * Client-safe security question catalogue.
 * Hashing helpers live in `security-questions.ts` and stay server-side.
 */
export const CURATED_SECURITY_QUESTIONS = [
  { id: 1, question: 'What was the name of your first school?' },
  { id: 2, question: 'In which city or town were you born?' },
  { id: 3, question: "What is your mother's first name?" },
  { id: 4, question: 'What was the model of your first mobile phone?' },
  { id: 5, question: 'What was the name of your first pet?' },
  { id: 6, question: 'What was your childhood nickname?' },
  { id: 7, question: 'What is your favourite dish?' },
  { id: 8, question: 'Where were you born?' },
] as const;
