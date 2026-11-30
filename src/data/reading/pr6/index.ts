import { ReadingAddition, ReadingDocument } from '../model';
import { LUGHATI_READING } from '../documents/lughati';
import { BIL_ILM_READING } from '../documents/bilIlmTarqa';
import { ULAMA_SIGHAR_READING } from '../documents/ulamaSighar';
import { MUKHTARI_READING } from '../documents/mukhtari';
import { DHAKAA_READING } from '../documents/dhakaa';
import { LUGHATI_PR6_ADDITIONS } from './lughati';
import { BIL_ILM_PR6_ADDITIONS } from './bilIlmTarqa';
import { ULAMA_PR6_ADDITIONS } from './ulamaSighar';
import { MUKHTARI_PR6_ADDITIONS } from './mukhtari';
import { DHAKAA_PR6_ADDITIONS } from './dhakaa';

/** One central-reference group: a reading document and its authored additions. */
export interface ReadingGroupSource {
  readonly document: ReadingDocument;
  readonly additions: readonly ReadingAddition[];
}

/**
 * PR6 corpus — every main reading text with an authorable printed wording.
 *
 * Deliberately NOT included:
 *  - Lesson 2 「بالرأي والرأي الآخر」 (p. 13): no printed poem in the project
 *    (declared source gap, searched again on 2026-11-30 with a negative result)
 *    → see `pending.ts`, request CR-06-01 and `PR6_CR0601_SOURCE_SEARCH`.
 *  - Lesson 1 「السَّمَكَةُ الذَّهَبِيَّةُ」: its five-sentence requirement is already
 *    met by the existing 19-sentence `Lesson1IrabPage`; PR5 forbade moving or
 *    re-adopting that page, so PR6 does not duplicate it.
 *  - Grammar / spelling / oral-communication passages: not main readings, and
 *    not eligible for the central reference by the source rules.
 */
export const PR6_GROUPS: readonly ReadingGroupSource[] = [
  { document: LUGHATI_READING, additions: LUGHATI_PR6_ADDITIONS },
  { document: ULAMA_SIGHAR_READING, additions: ULAMA_PR6_ADDITIONS },
  { document: BIL_ILM_READING, additions: BIL_ILM_PR6_ADDITIONS },
  { document: MUKHTARI_READING, additions: MUKHTARI_PR6_ADDITIONS },
  { document: DHAKAA_READING, additions: DHAKAA_PR6_ADDITIONS },
];

export const PR6_DOCUMENTS: readonly ReadingDocument[] = PR6_GROUPS.map((group) => group.document);
export const PR6_ADDITIONS: readonly ReadingAddition[] = PR6_GROUPS.flatMap((group) => group.additions);

/** Groups of one lesson, for the single central reference rendered at the end. */
export function readingGroupsForLesson(lessonId: string): ReadingGroupSource[] {
  return PR6_GROUPS.filter((group) => group.document.lessonId === lessonId);
}

/** Additions of one document (the corpus, before any approval filtering). */
export function pr6AdditionsFor(documentId: string): readonly ReadingAddition[] {
  return PR6_GROUPS.find((group) => group.document.id === documentId)?.additions ?? [];
}

export interface DocumentCoverage {
  readonly documentId: string;
  readonly lessonId: string;
  readonly units: number;
  readonly explainedUnits: number;
  readonly parsedUnits: number;
  /** Units with no entry at all — each must be justified by a pending item. */
  readonly bareUnits: number;
}

/** Corpus shape per document, computed from the authored entries themselves. */
export function pr6Coverage(): DocumentCoverage[] {
  return PR6_GROUPS.map(({ document, additions }) => ({
    documentId: document.id,
    lessonId: document.lessonId,
    units: document.units.length,
    explainedUnits: document.units.filter((unit) =>
      additions.some((entry) => entry.unitId === unit.id && entry.kind === 'explanation')).length,
    parsedUnits: document.units.filter((unit) =>
      additions.some((entry) => entry.unitId === unit.id && entry.kind === 'irab')).length,
    bareUnits: document.units.filter((unit) =>
      !additions.some((entry) => entry.unitId === unit.id)).length,
  }));
}

export {
  PR6_CROP_REQUESTS,
  PR6_CR0601_SOURCE_SEARCH,
  PR6_CR0602_SOURCE_SEARCH,
  PR6_CR0603_SOURCE_SEARCH,
  PR6_CR0604_SOURCE_SEARCH,
  PR6_LESSON2_BLOCKED,
  pendingForLesson,
} from './pending';
export { PR6_APPROVALS, reviewFor } from './reviews';
export type { CropRequest, CropSourceSearch, CropSearchOutcome } from './pending';
