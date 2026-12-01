/**
 * The single marker the lesson data uses, inside otherwise verbatim textbook
 * wording, for a printed position that is NOT yet settled visually.
 *
 * Sources that carry it today: `U2L3_POEM.stanzas[5].right` (p. 62, verse 6).
 * The same bracketed token is also quoted verbatim in audits, so it must keep
 * one definition rather than one copy per consumer.
 *
 * Why this module exists
 * ----------------------
 * The marker is a data-level notation, but it is stored inside `right`/`left`
 * strings that lesson renderers print as textbook wording. Rendered raw, the
 * student reads «لُغَةُ الضّادِ [موضع غير محسوم بصرياً]» and takes the brackets
 * for part of the poem. The renderer therefore splits the printed text into
 * settled segments plus markers, and prints each marker as a labelled,
 * non-textbook chip.
 *
 * What must NOT change: a marker is never dropped, shortened or softened. The
 * sentence still says the position is unsettled; only its presentation changes.
 * Content decisions (is it settled? to what reading?) stay in the data and the
 * source audits, never here.
 */

/** The exact token stored in the lesson data, brackets included. */
export const UNRESOLVED_POSITION_MARKER = '[موضع غير محسوم بصرياً]';

/** Student-facing label printed for any segment that is an unresolved marker. */
export const UNRESOLVED_POSITION_LABEL = 'موضع غير محسوم بصرياً';

/** One printed piece: verbatim book wording, or an unresolved-position marker. */
export type PrintedSegment =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'unresolved'; readonly text: string };

/**
 * Splits textbook wording into settled segments and unresolved markers.
 *
 * Every returned `text`, concatenated in order, reproduces the input exactly
 * (minus the brackets of a marker, which become the chip's own framing). Text
 * matching contains no markers is returned as one `text` segment, so callers
 * that render ordinary verses pay nothing for this call.
 */
export function splitUnresolvedPositions(text: string): PrintedSegment[] {
  const segments: PrintedSegment[] = [];
  let rest = text;

  for (let at = rest.indexOf(UNRESOLVED_POSITION_MARKER); at !== -1; at = rest.indexOf(UNRESOLVED_POSITION_MARKER)) {
    const before = rest.slice(0, at);
    if (before) segments.push({ kind: 'text', text: before });
    segments.push({ kind: 'unresolved', text: UNRESOLVED_POSITION_LABEL });
    rest = rest.slice(at + UNRESOLVED_POSITION_MARKER.length);
  }

  if (rest) segments.push({ kind: 'text', text: rest });
  return segments;
}

/** True when this printed unit carries at least one unsettled position. */
export function hasUnresolvedPosition(text: string): boolean {
  return text.includes(UNRESOLVED_POSITION_MARKER);
}
