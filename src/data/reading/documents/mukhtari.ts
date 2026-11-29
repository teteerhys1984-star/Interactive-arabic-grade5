import { U2L1_STEP_CONTENT } from '../../unit2Lesson1/content';
import { ReadingDocument } from '../model';
import { splitSentenceUnits } from '../sentences';

/**
 * Unit 2, Lesson 1 「مُخْتَرِعٌ مِنْ بِلَادِي」 — the reading text of p. 41.
 *
 * Units are sentence slices of the existing `source_sentences` block (the three
 * printed paragraphs). No wording is retyped: each unit is an exact slice, so a
 * sentence-level i`rāb entry can be matched back to the printed sentence.
 */
const block = U2L1_STEP_CONTENT['u2l1-s2'].blocks.find((entry) => entry.kind === 'source_sentences');
if (!block || block.kind !== 'source_sentences') throw new Error('Unit 2 Lesson 1 reading block changed');

export const MUKHTARI_READING: ReadingDocument = {
  id: 'unit2-lesson1-mukhtari', lessonId: 'unit2-lesson1', stepId: 'u2l1-s2', kind: 'prose',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/unit2-lesson-01-mukhtari-min-biladi.md',
  units: block.sentences.flatMap((paragraph, index) => splitSentenceUnits(paragraph, `mukhtari-s${index + 1}`)),
};
