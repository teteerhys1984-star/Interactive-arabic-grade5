/**
 * Lesson 3 reading surface — stable entry point kept from PR5.
 *
 * PR6 moved the document definition next to the other reading documents (so the
 * additions module can import it without an import cycle) and replaced the empty
 * PR5 additions array with the authored lesson-3 corpus. Every entry is
 * `in_review` (see `pr6/reviews.ts`), so `studentAdditions` still returns `[]`
 * and the student surface is unchanged until the owner approves.
 */
export { LUGHATI_READING } from './documents/lughati';
export { LUGHATI_PR6_ADDITIONS as LUGHATI_ADDITIONS } from './pr6/lughati';
