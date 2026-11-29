import { AdditionKind, CropRequest, PR6_CROP_REQUESTS } from './pending';
import { PR6_ADDITIONS, PR6_DOCUMENTS } from './index';

/**
 * PR6.1 — the enforcement layer for awaited crops.
 *
 * `pending.ts` states, per crop request, exactly which (document, unit, kind)
 * records its approval depends on. This module resolves those selectors into a
 * lookup and exposes it to the single student gate in `data/reading/guard.ts`.
 *
 * Consequences (all covered by tests):
 *  - an awaited crop withholds the selected records even when their review state
 *    is `approved`, so writing an id into `PR6_APPROVALS` does not publish them;
 *  - records that no pending request covers stay publishable, so an unresolved
 *    verse never freezes the rest of its text;
 *  - `blockedAdditionIds()` lists the withheld corpus ids, so the PR report and
 *    the tests can state the exact split instead of describing it in prose.
 */

export interface ResolvedBlock {
  readonly key: string;
  readonly documentId: string;
  readonly unitId: string;
  readonly kind: AdditionKind;
  readonly requestId: string;
}

const selectorKey = (documentId: string, unitId: string, kind: AdditionKind): string =>
  `${documentId}::${unitId}::${kind}`;

const resolved: ResolvedBlock[] = PR6_CROP_REQUESTS.flatMap((request) =>
  request.blocked.flatMap((selector) =>
    selector.units.flatMap((unitId) =>
      selector.kinds.map((kind) => ({
        key: selectorKey(selector.documentId, unitId, kind),
        documentId: selector.documentId,
        unitId,
        kind,
        requestId: request.id,
      })),
    ),
  ),
);

/** Every withheld (document, unit, kind) triple, with the request behind it. */
export const PR6_RESOLVED_BLOCKS: readonly ResolvedBlock[] = resolved;

const BLOCKED = new Map<string, ResolvedBlock>(resolved.map((block) => [block.key, block]));

/** The request that holds this record back, or `undefined` when it is free. */
export function pendingRequestFor(
  documentId: string,
  unitId: string,
  kind: AdditionKind,
): CropRequest | undefined {
  const block = BLOCKED.get(selectorKey(documentId, unitId, kind));
  return block ? PR6_CROP_REQUESTS.find((request) => request.id === block.requestId) : undefined;
}

/** True while an awaited crop covers this record (approval cannot override it). */
export function isBlockedByPending(documentId: string, unitId: string, kind: AdditionKind): boolean {
  return BLOCKED.has(selectorKey(documentId, unitId, kind));
}

/** Corpus ids currently withheld by pending crops — the split stated in the PR. */
export function blockedAdditionIds(): string[] {
  return PR6_ADDITIONS.filter((entry) =>
    isBlockedByPending(entry.documentId, entry.unitId, entry.kind)).map((entry) => entry.id);
}

/** Corpus ids free of any pending crop, i.e. publishable once approved. */
export function unblockedAdditionIds(): string[] {
  return PR6_ADDITIONS.filter((entry) =>
    !isBlockedByPending(entry.documentId, entry.unitId, entry.kind)).map((entry) => entry.id);
}

/**
 * Selectors that point at a document or a unit that does not exist.
 *
 * A selector may legitimately target a unit with no record yet (verse 6 of p. 62
 * has no entry at all, which is exactly what the request is about), so validity is
 * checked against the documents' units, never against the current corpus.
 */
export function danglingSelectors(): ResolvedBlock[] {
  const documents = new Map(PR6_DOCUMENTS.map((document) => [document.id, document]));
  return resolved.filter((block) => {
    const document = documents.get(block.documentId);
    return !document || !document.units.some((unit) => unit.id === block.unitId);
  });
}

/** Selectors that name a unit the corpus has no record for yet. */
export function selectorsWithoutRecords(): ResolvedBlock[] {
  const known = new Set(PR6_ADDITIONS.map((entry) =>
    selectorKey(entry.documentId, entry.unitId, entry.kind)));
  return resolved.filter((block) => !known.has(block.key));
}
