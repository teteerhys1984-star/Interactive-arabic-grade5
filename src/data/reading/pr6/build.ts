import { ReadingAddition, ReadingDocument } from '../model';
import { reviewFor } from './reviews';

/** One authored entry, addressed by the index of the unit it annotates. */
export interface EntryInput {
  /** Index into `document.units`. Resolved here so `sourceText` is never typed by hand. */
  readonly unit: number;
  readonly kind: 'explanation' | 'irab';
  readonly text: string;
  readonly sourceRef: string;
  readonly uncertaintyNote?: string;
}

/**
 * Builds additions for one document.
 *
 * Invariants (all enforced here, and re-asserted by tests):
 *  - `unitId` + `sourceText` are taken from the document itself, so an addition
 *    can never be attached to wording the document does not carry;
 *  - an id is derived from document + unit + kind, so it is stable and unique;
 *  - one entry per (unit, kind): no competing explanations or parses;
 *  - empty text, unknown unit and duplicate entries throw at import time.
 */
export function buildAdditions(
  document: ReadingDocument,
  entries: readonly EntryInput[],
  review: (id: string) => ReadingAddition['review'] = reviewFor,
): ReadingAddition[] {
  const seen = new Set<string>();
  return entries.map((entry) => {
    const unit = document.units[entry.unit];
    if (!unit) throw new Error(`${document.id}: no unit at index ${entry.unit}`);
    if (!entry.text.trim()) throw new Error(`${document.id}/${unit.id}: empty ${entry.kind}`);
    if (!entry.sourceRef.trim()) throw new Error(`${document.id}/${unit.id}: missing sourceRef`);
    const id = `pr6-${document.id}-${unit.id}-${entry.kind}`;
    if (seen.has(id)) throw new Error(`${document.id}/${unit.id}: duplicate ${entry.kind}`);
    seen.add(id);
    return {
      id,
      documentId: document.id,
      unitId: unit.id,
      sourceText: unit.text,
      kind: entry.kind,
      text: entry.text,
      sourceRef: entry.sourceRef,
      review: review(id),
      ...(entry.uncertaintyNote ? { uncertaintyNote: entry.uncertaintyNote } : {}),
    };
  });
}
