import React from 'react';
import { ReadingAddition, ReadingDocument, studentAdditions } from '../../../data/reading/model';
import { SourceBadge } from '../../common/SourceBadge';
import './reading.css';

export interface ReadingGroup {
  document: ReadingDocument;
  additions: readonly ReadingAddition[];
}

/** The caller supplies only documents eligible for the student surface. Approval
 * alone does not authorize a hidden section or bypass the riddle guard. */
export const LessonIrabReference: React.FC<{ lessonId: string; groups: readonly ReadingGroup[] }> = ({ lessonId, groups }) => {
  const available = groups.filter(({ document }) => document.lessonId === lessonId).map(({ document, additions }) => ({
    document,
    entries: studentAdditions(document, additions).filter((entry) => entry.kind === 'irab'),
  })).filter(({ entries }) => entries.length > 0);
  if (!available.length) return null;

  return (
    <details className="lesson-irab-reference">
      <summary>مرجع الإعراب</summary>
      {available.map(({ document, entries }) => (
        <section key={document.id} className="reading-group" aria-label={document.heading}>
          <h3>{document.heading}</h3>
          <SourceBadge source={document.source} />
          {document.units.map((unit) => {
            const unitEntries = entries.filter((entry) => entry.unitId === unit.id);
            return unitEntries.length ? <div key={unit.id} className="reading-unit">
              <p>{unit.text}</p>
              {unitEntries.map((entry) => <p key={entry.id}>{entry.text}</p>)}
            </div> : null;
          })}
        </section>
      ))}
    </details>
  );
};
