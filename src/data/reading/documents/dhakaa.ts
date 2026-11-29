import { U2L2_STEP_CONTENT } from '../../unit2Lesson2/content';
import { ReadingDocument } from '../model';
import { splitSentenceUnits } from '../sentences';

/**
 * Unit 2, Lesson 2 「الذَّكاءُ الاصطِناعيُّ」 — the reading text of p. 51
 * (two numbered sections: narration, then the dialogue between Sami and the
 * computer).
 *
 * Units are sentence slices of the existing `source_sentences` block. Dialogue
 * lines are registered as their own units so the parsing of a spoken line is not
 * merged with the narration around it.
 */
const block = U2L2_STEP_CONTENT['u2l2-s2'].blocks.find((entry) => entry.kind === 'source_sentences');
if (!block || block.kind !== 'source_sentences') throw new Error('Unit 2 Lesson 2 reading block changed');

export const DHAKAA_READING: ReadingDocument = {
  id: 'unit2-lesson2-dhakaa', lessonId: 'unit2-lesson2', stepId: 'u2l2-s2', kind: 'prose',
  heading: block.heading, source: block.source,
  sourceLock: 'docs/source-locks/unit2-lesson-02-aldhaka-al-istinaai.md',
  units: block.sentences.flatMap((paragraph, index) => splitSentenceUnits(paragraph, `dhakaa-s${index + 1}`)),
};
