import React, { useRef, useState } from 'react';
import { ReadingAddition, ReadingDocument, studentAdditions } from '../../../data/reading/model';
import { SourceBadge } from '../../common/SourceBadge';
import './reading.css';

/** One reading surface and one parsing reference. It does not create routes or
 * persist navigation; its caller must only expose student-eligible documents. */
export const ReadingExperience: React.FC<{ document: ReadingDocument; additions: readonly ReadingAddition[] }> = ({ document, additions }) => {
  const [view, setView] = useState<'reading' | 'irab'>('reading');
  const openRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const safe = studentAdditions(document, additions);
  const irab = safe.filter((entry) => entry.kind === 'irab');
  const showIrab = view === 'irab' && irab.length > 0;
  return (
    <section className="reading-experience" aria-label={document.heading}>
      <header className="block-source-head">
        <span className="source-label-original">النص الأصلي من المصدر</span>
        <SourceBadge source={document.source} />
      </header>
      <h3 className="block-heading">{document.heading}</h3>
      {showIrab ? (
        <div>
          <h4 ref={headingRef} tabIndex={-1}>مرجع الإعراب</h4>
          {document.units.map((unit) => {
            const entries = irab.filter((entry) => entry.unitId === unit.id);
            return entries.length ? <section key={unit.id} className="reading-unit">
              <p>{unit.text}</p>
              {entries.map((entry) => <p key={entry.id}>{entry.text}</p>)}
            </section> : null;
          })}
          <button type="button" onClick={() => { setView('reading'); requestAnimationFrame(() => openRef.current?.focus()); }}>العودة إلى القراءة</button>
        </div>
      ) : (
        <>
          <ol className="source-sentence-list reading-units">
            {document.units.map((unit) => <li key={unit.id}>
              <span>{unit.text}</span>
              {safe.filter((entry) => entry.kind === 'explanation' && entry.unitId === unit.id)
                .map((entry) => <p className="reading-explanation" key={entry.id}>{entry.text}</p>)}
            </li>)}
          </ol>
          {irab.length > 0 && <button ref={openRef} type="button" onClick={() => { setView('irab'); requestAnimationFrame(() => headingRef.current?.focus()); }}>مرجع الإعراب</button>}
        </>
      )}
    </section>
  );
};
