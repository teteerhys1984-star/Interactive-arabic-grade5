import { SourceReference } from '../../types/curriculum';

/** Platform additions are separate from textbook data; an approval is explicit,
 * per entry, and includes a disclosure review as well as content review. */
export type Review =
  | { status: 'draft' | 'in_review' | 'blocked' | 'rejected' }
  | { status: 'approved'; reviewer: string; date: string; reference: string; disclosure: 'safe' | 'restricted' };

export interface ReadingUnit {
  id: string;
  text: string;
}
export interface ReadingDocument {
  id: string;
  lessonId: string;
  stepId: string;
  kind: 'poem' | 'prose';
  heading: string;
  source: SourceReference;
  sourceLock: string;
  units: readonly ReadingUnit[];
}
export interface ReadingAddition {
  id: string;
  documentId: string;
  unitId: string;
  /** Exact reviewed source unit; edits or reordering invalidate the addition. */
  sourceText: string;
  kind: 'explanation' | 'irab';
  text: string;
  /** Reference for the addition itself, not just the original textbook. */
  sourceRef: string;
  review: Review;
}

/** Fail closed: never infer approval or disclosure safety from text existence. */
export function studentAdditions(document: ReadingDocument, additions: readonly ReadingAddition[]): ReadingAddition[] {
  return additions.filter((entry) => {
    const review = entry.review;
    return entry.documentId === document.id && document.units.some((unit) => unit.id === entry.unitId && unit.text === entry.sourceText)
      && (entry.kind === 'explanation' || entry.kind === 'irab')
      && !!entry.text?.trim() && !!entry.sourceRef?.trim()
      && review?.status === 'approved' && review.disclosure === 'safe'
      && !!review.reviewer?.trim() && !!review.date?.trim() && !!review.reference?.trim();
  });
}
