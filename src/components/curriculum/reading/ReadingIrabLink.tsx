import React, { useId, useState } from 'react';
import { ReadingAddition, ReadingDocument } from '../../../data/reading/model';
import { studentReadingAnnotations } from '../../../data/reading/guard';
import { IrabGroupView } from './LessonIrabReference';

/**
 * The in-place disclosure of a text's parsing, right where the student reads it.
 *
 * Why not a hash link (the PR5 shape): the central reference is rendered by
 * `LessonShell` on the LAST step only, so an `href="#irab-…"` on the reading
 * step pointed at an anchor that was not in the DOM — a dead control on every
 * lesson that has a reading document. The central reference at the end of the
 * lesson is kept unchanged; this control reaches the same group from the
 * reading step.
 *
 * Renders nothing unless an approved, revealable parse exists — so a lesson with
 * only draft or in-review content shows no control at all, and a guarded
 * (riddle) document shows none either until the shared guard allows disclosure.
 *
 * Nothing is revealed automatically: the group is not mounted until the learner
 * presses the button (the same hard rule as `AnswerReveal`), and a step switch
 * remounts this component so the panel returns to hidden.
 */
export const ReadingIrabLink: React.FC<{
  document: ReadingDocument;
  additions: readonly ReadingAddition[];
}> = ({ document, additions }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const entries = studentReadingAnnotations(document, additions).filter((entry) => entry.kind === 'irab');
  if (entries.length === 0) return null;

  return (
    <div className="reading-irab-link">
      <button
        type="button"
        className="btn btn-secondary btn-small reading-irab-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((previous) => !previous)}
      >
        {open ? 'إخفاء إعراب النص' : 'إعراب هذا النص كلمةً كلمة'}
      </button>
      {open && (
        <div id={panelId} className="reading-irab-inline">
          <IrabGroupView document={document} entries={entries} label={`إعراب ${document.heading}`} />
        </div>
      )}
    </div>
  );
};
