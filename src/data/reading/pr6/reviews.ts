import { Review } from '../model';

/**
 * PR6 — the single approval registry for every reading addition.
 *
 * Every entry is authored and committed as `in_review`, so an unlisted id never
 * reaches the student surface. Only the ids listed below are approved.
 *
 * How the owner approves (data-only change, no code change):
 *   1. Add the entry id below.
 *   2. Set `status: 'approved'`, plus `reviewer`, `date` (ISO `YYYY-MM-DD`),
 *      `reference` (the review record / conversation that approved it) and
 *      `disclosure: 'safe'` — only after checking that the wording discloses
 *      nothing guarded (riddle) and nothing belonging to a hidden section.
 *   3. Run `npm test`: the approval gates, the riddle guard and the source
 *      matching are enforced by tests, and any mismatch fails closed.
 *
 * The id list is exported so tests can prove that every entry of the corpus is
 * present here at most once, and that an unlisted id can never be approved by
 * accident.
 *
 * ── 2026-12-01 — owner decision D1: «لُغَتي» verses 1–5 ───────────────────────
 * The ten records below (five explanations + five parses, verses 1–5 of p. 26)
 * were reviewed one by one, linguistically and grammatically, in the owner's
 * session of 2026-12-01 before this approval was written. No error was found;
 * four optional stylistic notes were reported to the owner with the review and
 * — on the owner's instruction — applied to the records before approval
 * (verse 2: meaning first in the explanation, disputed حال clause dropped from
 * the parse; verse 1: «لَمْ» completed, «هي/المُنى» re-ordered with both readings).
 * The student-facing poem, keys, tests and the riddle are untouched by this
 * registry; the wording disclosed is the authored record text itself.
 *
 * Verse 6 (two records) is deliberately NOT listed: owner decision D2 keeps the
 * reading سَرتُ / سِرْتُ pending, and CR-06-05 withholds both records at the gate
 * regardless of any approval. Nothing outside `lesson3-lughati` is approved.
 */
const OWNER_REVIEW_LUGHATI_V1_5: Review = {
  status: 'approved',
  reviewer: 'مالك المشروع',
  date: '2026-12-01',
  reference: 'arena-session-2026-12-01/owner-decision-D1-lughati-verses-1-5: record-by-record linguistic and grammatical review (10/10, no error)',
  disclosure: 'safe',
};

export const PR6_APPROVALS: Readonly<Record<string, Review>> = {
  'pr6-lesson3-lughati-lughati-verse-1-explanation': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-1-irab': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-2-explanation': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-2-irab': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-3-explanation': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-3-irab': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-4-explanation': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-4-irab': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-5-explanation': OWNER_REVIEW_LUGHATI_V1_5,
  'pr6-lesson3-lughati-lughati-verse-5-irab': OWNER_REVIEW_LUGHATI_V1_5,
};

const FALLBACK: Review = { status: 'in_review' };

/** Review state for an addition id. Unlisted ids are `in_review` — never approved. */
export function reviewFor(id: string): Review {
  return PR6_APPROVALS[id] ?? FALLBACK;
}
