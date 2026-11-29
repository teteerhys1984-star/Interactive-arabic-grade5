import { U3L1_STEP_CONTENT } from '../../unit3Lesson1/content';
import { ReadingDocument } from '../model';
import { stanzaUnits } from '../sentences';

/**
 * Unit 3, Lesson 1 「العُلَماءُ الصِّغار」 — the poem printed on p. 74.
 *
 * Derived from the lesson's existing `poem` block (the block that is actually
 * rendered to the student). The eight verses are kept in printed order; the
 * document is registered so explanations and parsing can attach to a specific
 * verse id without touching the lesson data.
 *
 * Source limit (declared, see `docs/source-locks/unit3-lesson-01-al-ulama-as-sighar.md`):
 * the lock transcribes instructions and activities but does NOT transcribe the
 * poem itself, although `src/data/unit3Lesson1/sourceMeta.ts` claims it does.
 * Every entry for this document therefore carries an `uncertaintyNote` and no
 * printed diacritic is claimed as visually re-verified.
 */
const block = U3L1_STEP_CONTENT['u3l1-s2'].blocks.find((entry) => entry.kind === 'poem');
if (!block || block.kind !== 'poem') throw new Error('Unit 3 Lesson 1 poem source block changed');

export const ULAMA_SIGHAR_READING: ReadingDocument = {
  id: 'unit3-lesson1-ulama', lessonId: 'unit3-lesson1', stepId: 'u3l1-s2', kind: 'poem',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/unit3-lesson-01-al-ulama-as-sighar.md',
  units: stanzaUnits(block.stanzas, 'ulama-verse'),
};
