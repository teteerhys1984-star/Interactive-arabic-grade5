import { LESSON3_STEP_CONTENT } from '../../lesson3/content';
import { ReadingDocument } from '../model';

/**
 * Lesson 3 「لُغَتي」 — the poem printed on p. 26.
 *
 * The document references the existing source block, not a second copy of the
 * poem. Moved out of `data/reading/lesson3.ts` in PR6 so the additions module
 * can import it without a cycle; `lesson3.ts` re-exports it unchanged.
 */
const block = LESSON3_STEP_CONTENT['l3-s2'].blocks[0];
if (block.kind !== 'source_sentences') throw new Error('Lesson 3 poem source block changed');

export const LUGHATI_READING: ReadingDocument = {
  id: 'lesson3-lughati', lessonId: 'lesson3', stepId: 'l3-s2', kind: 'poem',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/lesson-03-lughati.md',
  units: block.sentences.map((text, index) => ({ id: `lughati-verse-${index + 1}`, text })),
};
