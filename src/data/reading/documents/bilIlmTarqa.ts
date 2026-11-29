import { U2L3_STEP_CONTENT } from '../../unit2Lesson3/content';
import { ReadingDocument } from '../model';
import { stanzaUnits } from '../sentences';

/**
 * Unit 2, Lesson 3 「بِالْعِلْمِ تَرْقَى」 — the poem printed on p. 62.
 *
 * Derived from the lesson's existing `poem` block, so the unresolved sixth verse
 * keeps exactly the wording (and the declared gap marker) the student already
 * sees. Verse 6 is registered as a unit on purpose: it is the anchor that proves
 * the verse was NOT annotated, rather than silently dropped.
 *
 * Source limits (lock, §٥): the last word of the first hemistich of verse 6 is
 * unresolved, and diacritics of the other verses need higher-resolution crops.
 */
const block = U2L3_STEP_CONTENT['u2l3-s2'].blocks.find((entry) => entry.kind === 'poem');
if (!block || block.kind !== 'poem') throw new Error('Unit 2 Lesson 3 poem source block changed');

export const BIL_ILM_READING: ReadingDocument = {
  id: 'unit2-lesson3-bil-ilm', lessonId: 'unit2-lesson3', stepId: 'u2l3-s2', kind: 'poem',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/unit2-lesson-03-bil-ilmi-tarqa.md',
  units: stanzaUnits(block.stanzas, 'bil-ilm-verse'),
};
