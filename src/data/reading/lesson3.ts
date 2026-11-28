import { LESSON3_STEP_CONTENT } from '../lesson3/content';
import { ReadingAddition, ReadingDocument } from './model';

// References the existing source block, not a second copy of the poem.
const block = LESSON3_STEP_CONTENT['l3-s2'].blocks[0];
if (block.kind !== 'source_sentences') throw new Error('Lesson 3 poem source block changed');

export const LUGHATI_READING: ReadingDocument = {
  id: 'lesson3-lughati', lessonId: 'lesson3', stepId: 'l3-s2', kind: 'poem',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/lesson-03-lughati.md',
  units: block.sentences.map((text, index) => ({ id: `lughati-verse-${index + 1}`, text })),
};

// No platform explanation or parsing has been reviewed or approved in PR5.
export const LUGHATI_ADDITIONS: readonly ReadingAddition[] = [];
