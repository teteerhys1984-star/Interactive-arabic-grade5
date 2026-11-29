import { ReadingUnit } from './model';

/**
 * Splits a printed paragraph into sentence units without ever retyping its
 * wording: every returned `text` is an exact slice of the source paragraph, so
 * `ReadingAddition.sourceText` can be matched character by character.
 *
 * Splitting happens on sentence terminals only (`.` `!` `?` `؟` followed by
 * whitespace), never on `،` or `؛`, so no clause is presented as a sentence.
 * A paragraph that does not end with a terminal keeps its final slice as-is.
 */
export function splitSentenceUnits(
  paragraph: string,
  idPrefix: string,
  startIndex = 1,
): ReadingUnit[] {
  const slices = paragraph
    .split(/(?<=[.!?؟])\s+/u)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return slices.map((text, offset) => ({ id: `${idPrefix}-${startIndex + offset}`, text }));
}

/** Verses of a two-hemistich poem, kept in the same `صدر / عجز` shape the
 * lesson data uses for single-line poems, so both poem forms share one model. */
export function stanzaUnits(
  stanzas: readonly { right: string; left: string }[],
  idPrefix: string,
): ReadingUnit[] {
  return stanzas.map((stanza, index) => ({
    id: `${idPrefix}-${index + 1}`,
    text: `${stanza.right} / ${stanza.left}`,
  }));
}
