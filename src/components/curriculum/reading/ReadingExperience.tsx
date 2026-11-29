import React from 'react';
import { ReadingAddition, ReadingDocument } from '../../../data/reading/model';
import { studentReadingAnnotations } from '../../../data/reading/guard';
import { SourceBadge } from '../../common/SourceBadge';
import './reading.css';

/**
 * The reader owns only the original text and approved explanations (`kind === 'explanation'`).
 *
 * PR6 adds two things without changing that ownership:
 *  - `mode: 'annotations'` renders a «شرح الأبيات» section for a text whose
 *    original wording is already printed by its own lesson renderer (poems of
 *    Unit 2 Lesson 3 and Unit 3 Lesson 1). It never replaces or re-words the
 *    source block; it only attaches approved explanations to the verse they
 *    belong to.
 *  - the link into the single central reference lives in `ReadingIrabLink`, so
 *    the lesson renderer decides where it sits and the reader never advertises
 *    an empty reference.
 *
 * Scope of `uncertaintyNote`: both `mode: 'reader'` and `mode: 'annotations'`
 * filter to `kind === 'explanation'` only, so `ReadingExperience` renders
 * `uncertaintyNote` strictly for explanation entries. Parsing (`kind === 'irab'`)
 * entries and their `uncertaintyNote`s are never rendered here; they belong
 * exclusively to `LessonIrabReference`.
 *
 * Every entry passes `studentReadingAnnotations`. That gate enforces approval,
 * source matching and disclosure safety, and it withholds a document marked
 * `guard: 'riddle'` until the shared riddle guard allows disclosure.
 */
export const ReadingExperience: React.FC<{
  document: ReadingDocument;
  additions: readonly ReadingAddition[];
  mode?: 'reader' | 'annotations';
}> = ({ document, additions, mode = 'reader' }) => {
  const annotations = studentReadingAnnotations(document, additions);
  const explanations = annotations.filter((entry) => entry.kind === 'explanation');

  if (mode === 'annotations') {
    const annotated = document.units.filter((unit) =>
      explanations.some((entry) => entry.unitId === unit.id));
    if (annotated.length === 0) return null;
    return (
      <section className="reading-annotations" aria-label={`شرح ${document.heading}`}>
        <header className="block-source-head">
          <span className="source-label-platform">شرح المنصة</span>
          <SourceBadge source={document.source} />
        </header>
        <h3 className="block-heading">{document.kind === 'poem' ? 'شرح الأبيات (إعداد المنصة)' : 'شرح النص (إعداد المنصة)'}</h3>
        <ol className="source-sentence-list reading-units">
          {annotated.map((unit) => (
            <li key={unit.id}>
              <p className="reading-quotation">{unit.text}</p>
              {explanations.filter((entry) => entry.unitId === unit.id).map((entry) => (
                <React.Fragment key={entry.id}>
                  <p className="reading-explanation">{entry.text}</p>
                  {entry.uncertaintyNote && (
                    <p className="reading-uncertainty" role="note">
                      <strong>حدّ مصدر معلن:</strong> {entry.uncertaintyNote}
                    </p>
                  )}
                </React.Fragment>
              ))}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className="reading-experience" aria-label={document.heading}>
      <header className="block-source-head">
        <span className="source-label-original">النص الأصلي من المصدر</span>
        <SourceBadge source={document.source} />
      </header>
      <h3 className="block-heading">{document.heading}</h3>
      <ol className="source-sentence-list reading-units">
        {document.units.map((unit) => <li key={unit.id}>
          <span>{unit.text}</span>
          {explanations.filter((entry) => entry.unitId === unit.id)
            .map((entry) => (
              <React.Fragment key={entry.id}>
                <p className="reading-explanation">{entry.text}</p>
                {entry.uncertaintyNote && (
                  <p className="reading-uncertainty" role="note">
                    <strong>حدّ مصدر معلن:</strong> {entry.uncertaintyNote}
                  </p>
                )}
              </React.Fragment>
            ))}
        </li>)}
      </ol>
    </section>
  );
};
