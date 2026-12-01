import React from 'react';
import { ReadingAddition, ReadingDocument } from '../../../data/reading/model';
import { irabAnchorId, studentReadingAnnotations } from '../../../data/reading/guard';
import { SourceBadge } from '../../common/SourceBadge';
import './reading.css';

export interface ReadingGroup {
  document: ReadingDocument;
  additions: readonly ReadingAddition[];
}

/**
 * One document's parsed units — the single rendering of a «reading group».
 *
 * Shared by the two surfaces that show a parse: the central reference at the end
 * of the lesson (`LessonIrabReference`, with the stable anchor) and the in-place
 * disclosure under the text itself (`ReadingIrabLink`). Both pass ONLY entries
 * that already cleared `studentReadingAnnotations`, so this view never decides
 * what a student may see; it only prints what it is given.
 */
export const IrabGroupView: React.FC<{
  document: ReadingDocument;
  entries: readonly ReadingAddition[];
  /** Stable anchor, used by the central reference so the group can be targeted. */
  id?: string;
  /** Landmark name; the in-place disclosure passes its own so two regions on one step never share a name. */
  label?: string;
}> = ({ document, entries, id, label }) => (
  <section
    {...(id ? { id } : {})}
    className="reading-group"
    aria-label={label ?? document.heading}
  >
    <h3>{document.heading}</h3>
    <SourceBadge source={document.source} />
    {document.units.map((unit) => {
      const unitEntries = entries.filter((entry) => entry.unitId === unit.id);
      return unitEntries.length ? <div key={unit.id} className="reading-unit">
        <p className="reading-quotation">{unit.text}</p>
        {unitEntries.map((entry) => (
          <React.Fragment key={entry.id}>
            <p>{entry.text}</p>
            {entry.uncertaintyNote && (
              <p className="reading-uncertainty" role="note">
                <strong>حدّ مصدر معلن:</strong> {entry.uncertaintyNote}
              </p>
            )}
          </React.Fragment>
        ))}
      </div> : null;
    })}
  </section>
);

/**
 * The single central parsing reference, rendered once at the end of a lesson.
 *
 * Rules kept from PR5 and tightened in PR6:
 *  - only approved, source-matching, disclosure-safe entries are shown;
 *  - a group appears only when it has a revealable parse (an explanation alone
 *    never conjures a parsing group);
 *  - groups are separated per document (poem / prose) and each carries a stable
 *    anchor so a reader can link to its own group;
 *  - the caller supplies only documents eligible for the student surface.
 *    Approval alone does not authorize a hidden section or bypass the riddle
 *    guard; a `guard: 'riddle'` document yields no entries until the shared
 *    guard allows disclosure.
 */
export const LessonIrabReference: React.FC<{ lessonId: string; groups: readonly ReadingGroup[] }> = ({ lessonId, groups }) => {
  const available = groups.filter(({ document }) => document.lessonId === lessonId).map(({ document, additions }) => ({
    document,
    entries: studentReadingAnnotations(document, additions).filter((entry) => entry.kind === 'irab'),
  })).filter(({ entries }) => entries.length > 0);
  if (!available.length) return null;

  return (
    <details className="lesson-irab-reference">
      <summary>مرجع الإعراب</summary>
      {available.map(({ document, entries }) => (
        <IrabGroupView key={document.id} document={document} entries={entries} id={irabAnchorId(document.id)} />
      ))}
    </details>
  );
};
