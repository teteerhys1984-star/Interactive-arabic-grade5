import React from 'react';
import { ReadingAddition, ReadingDocument } from '../../../data/reading/model';
import { hasStudentIrab, irabAnchorId } from '../../../data/reading/guard';

/**
 * A single in-page link from a reading surface to the document's group inside the
 * lesson's central reference.
 *
 * Renders nothing unless an approved, revealable parse exists — so a lesson with
 * only draft or in-review content shows no link at all, and a guarded (riddle)
 * document shows none either until the shared guard allows disclosure.
 */
export const ReadingIrabLink: React.FC<{
  document: ReadingDocument;
  additions: readonly ReadingAddition[];
}> = ({ document, additions }) => {
  if (!hasStudentIrab(document, additions)) return null;
  return (
    <p className="reading-irab-link">
      <a href={`#${irabAnchorId(document.id)}`}>الإعراب الكامل لهذا النص في مرجع الإعراب</a>
    </p>
  );
};
