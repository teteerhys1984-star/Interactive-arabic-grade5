import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ReadingExperience } from '../components/curriculum/reading/ReadingExperience';
import { Lesson3StepRenderer } from '../components/curriculum/Lesson3StepRenderer';
import { LUGHATI_ADDITIONS, LUGHATI_READING } from '../data/reading/lesson3';
import { ReadingAddition, studentAdditions } from '../data/reading/model';
import { LESSON3_POEM, LESSON3_STEPS } from '../data/lesson3/content';

afterEach(cleanup);

const approved: ReadingAddition = {
  id: 'synthetic', documentId: LUGHATI_READING.id, unitId: LUGHATI_READING.units[0].id,
  sourceText: LUGHATI_READING.units[0].text, kind: 'irab', text: 'TEST APPROVED', sourceRef: 'test/source',
  review: { status: 'approved', reviewer: 'test', date: '2026-01-01', reference: 'test/review', disclosure: 'safe' },
};

describe('reading foundation', () => {
  it('uses the source poem unchanged, without an empty parsing entry', () => {
    expect(LUGHATI_READING.units.map((unit) => unit.text)).toEqual([...LESSON3_POEM.verses]);
    expect(LUGHATI_ADDITIONS).toEqual([]);
    render(<Lesson3StepRenderer step={LESSON3_STEPS[1]} />);
    expect(screen.getByText(LESSON3_POEM.verses[0])).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'مرجع الإعراب' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'معجم الكلمات (من المصدر)' })).toBeInTheDocument();
  });
  it('fails closed for unreviewed, restricted, incomplete, and unrelated records', () => {
    const entries: ReadingAddition[] = [
      { ...approved, id: 'draft', text: 'SECRET DRAFT', review: { status: 'draft' } },
      { ...approved, id: 'review', text: 'SECRET REVIEW', review: { status: 'in_review' } },
      { ...approved, id: 'rejected', review: { status: 'rejected' } },
      { ...approved, id: 'restricted', review: { ...approved.review, status: 'approved', reviewer: 'x', date: 'x', reference: 'x', disclosure: 'restricted' } },
      { ...approved, id: 'missing-source', sourceRef: '' },
      { ...approved, id: 'missing-review', review: { status: 'approved', reviewer: '', date: 'x', reference: 'x', disclosure: 'safe' } },
      { ...approved, id: 'wrong-unit', unitId: 'l3-s9' },
      { ...approved, id: 'changed-source', sourceText: 'different' },
      { ...approved, id: 'wrong-document', documentId: 'riddle' },
    ];
    expect(studentAdditions(LUGHATI_READING, entries)).toEqual([]);
    render(<ReadingExperience document={LUGHATI_READING} additions={entries} />);
    expect(screen.queryByText(/SECRET/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'مرجع الإعراب' })).not.toBeInTheDocument();
  });
  it('shows only approved entries, one central reference and a return to reading', () => {
    const explanation = { ...approved, id: 'explanation', kind: 'explanation' as const, text: 'TEST EXPLANATION' };
    render(<ReadingExperience document={LUGHATI_READING} additions={[approved, explanation]} />);
    expect(screen.getByText('TEST EXPLANATION')).toBeInTheDocument();
    expect(screen.queryByText('TEST APPROVED')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'مرجع الإعراب' }));
    const section = screen.getByRole('region', { name: LUGHATI_READING.heading });
    expect(within(section).getByText('TEST APPROVED')).toBeInTheDocument();
    expect(within(section).getByText(LESSON3_POEM.verses[0])).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'العودة إلى القراءة' }));
    expect(screen.getByText('TEST EXPLANATION')).toBeInTheDocument();
    expect(screen.queryByText('TEST APPROVED')).not.toBeInTheDocument();
  });
});
