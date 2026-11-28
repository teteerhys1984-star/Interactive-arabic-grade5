import React from 'react';
import { ReadingAddition, ReadingDocument, studentAdditions } from '../../../data/reading/model';
import { SourceBadge } from '../../common/SourceBadge';
import './reading.css';

/** The reader owns only the original text and approved explanations. */
export const ReadingExperience: React.FC<{ document: ReadingDocument; additions: readonly ReadingAddition[] }> = ({ document, additions }) => {
  const explanations = studentAdditions(document, additions).filter((entry) => entry.kind === 'explanation');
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
            .map((entry) => <p className="reading-explanation" key={entry.id}>{entry.text}</p>)}
        </li>)}
      </ol>
    </section>
  );
};
