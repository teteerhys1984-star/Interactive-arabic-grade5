import { ReadingAddition, ReadingDocument, studentAdditions } from './model';
import { canRevealRiddleForStudent } from '../../utils/riddleGuard';

/**
 * PR6 — the single student-facing gate for reading annotations.
 *
 * `studentAdditions` answers "is this entry approved, source-matching and
 * disclosure-safe?". This gate answers the second question the project requires:
 * "is the *surface* allowed to be revealed right now?".
 *
 * A document carrying `guard: 'riddle'` shares its reveal path with the Lesson 3
 * p. 35 riddle (`L3-35-01` / `l3-a-49`). For such a document, explanations,
 * parsing (i`rāb), the anchor link into the central reference and every derived
 * view stay hidden until the student has completed four fields and pressed
 * «أنهيت المحاولة» — the same condition the shared guard already enforces for
 * the riddle itself.
 *
 * Approval alone never bypasses this gate. Callers must not read additions
 * directly for a guarded document.
 */
export function studentReadingAnnotations(
  document: ReadingDocument,
  additions: readonly ReadingAddition[],
): ReadingAddition[] {
  if (document.guard === 'riddle' && !canRevealRiddleForStudent()) {
    return [];
  }
  return studentAdditions(document, additions);
}

/** Stable in-page anchor for a document's group inside the central reference. */
export function irabAnchorId(documentId: string): string {
  return `irab-${documentId}`;
}

/** True when at least one approved and revealable parsing entry exists → the
 * reader may link to the central reference. Nothing approved means no link, so
 * the reader never advertises an empty reference. */
export function hasStudentIrab(document: ReadingDocument, additions: readonly ReadingAddition[]): boolean {
  return studentReadingAnnotations(document, additions).some((entry) => entry.kind === 'irab');
}
