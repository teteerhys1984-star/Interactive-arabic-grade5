import { Review } from '../model';

/**
 * PR6 — the single approval registry for every reading addition.
 *
 * NOTHING in PR6 is approved. Each entry is authored and committed as
 * `in_review`, so `studentAdditions` returns `[]` and no explanation, no parsing
 * and no central-reference group reaches the student surface. That is the
 * deliberate outcome of the owner's decision for this PR (option «قيد المراجعة»).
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
 * present here exactly once, and that an unlisted id can never be approved by
 * accident.
 */
export const PR6_APPROVALS: Readonly<Record<string, Review>> = {};

const FALLBACK: Review = { status: 'in_review' };

/** Review state for an addition id. Unlisted ids are `in_review` — never approved. */
export function reviewFor(id: string): Review {
  return PR6_APPROVALS[id] ?? FALLBACK;
}
