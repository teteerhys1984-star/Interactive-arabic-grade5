import type { AssessmentQuestion, SourceReference } from '../../types/curriculum';

export type QuestionPresentationScope = 'student' | 'teacher';

export interface QuestionPresentation {
  /** Source metadata for display; never mutates the underlying question record. */
  source: SourceReference;
  /**
   * Explanation for display after submission or in TestSolutions.
   * `null` means the explanation is withheld from display in this scope.
   */
  explanation: string | null;
}

const NEUTRAL_STUDENT_QUESTION_IDS = new Set<string>(['u1-t-36']);

/**
 * PR 4 — Neutral student presentation for `u1-t-36` only.
 *
 * Keeps the question record in `src/data/unit1/unitTest.ts` intact (prompt,
 * choices, answer key, scoring, denominator 50, and original source/explanation
 * for `scope="teacher"`).
 *
 * In student scope for `u1-t-36`:
 * - omits `sectionName` ('أستمع إلى النص') from the displayed source reference
 *   while preserving `documentTitle`, `pageNumber` (25), and `readabilityVerified`.
 * - sets `explanation` to `null` (withheld from display) until a separate,
 *   sourced platform explanation is explicitly approved.
 */
export function resolveQuestionPresentation(
  question: AssessmentQuestion,
  scope: QuestionPresentationScope = 'student',
): QuestionPresentation {
  if (scope === 'teacher' || !NEUTRAL_STUDENT_QUESTION_IDS.has(question.id)) {
    return {
      source: question.source,
      explanation: question.explanation,
    };
  }

  const neutralSource: SourceReference = { ...question.source };
  delete neutralSource.sectionName;

  return {
    source: neutralSource,
    explanation: null,
  };
}
