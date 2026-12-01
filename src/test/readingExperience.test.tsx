import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ReadingExperience, splitHemistichs } from '../components/curriculum/reading/ReadingExperience';
import { LessonIrabReference, ReadingGroup } from '../components/curriculum/reading/LessonIrabReference';
import { Lesson3StepRenderer } from '../components/curriculum/Lesson3StepRenderer';
import { LessonShell } from '../components/curriculum/LessonShell';
import { LessonFlow } from '../components/curriculum/LessonFlow';
import { getLessonById } from '../data/curriculumRegistry';
import { LUGHATI_ADDITIONS, LUGHATI_READING } from '../data/reading/lesson3';
import { ReadingAddition, studentAdditions } from '../data/reading/model';
import { LESSON3_POEM, LESSON3_STEPS } from '../data/lesson3/content';

afterEach(() => { cleanup(); sessionStorage.clear(); });

const approved: ReadingAddition = {
  id: 'synthetic', documentId: LUGHATI_READING.id, unitId: LUGHATI_READING.units[0].id,
  sourceText: LUGHATI_READING.units[0].text, kind: 'irab', text: 'TEST APPROVED', sourceRef: 'test/source',
  review: { status: 'approved', reviewer: 'test', date: '2026-01-01', reference: 'test/review', disclosure: 'safe' },
};
const lesson = getLessonById('lesson3')!.lesson;
const group = (additions: ReadingAddition[]): ReadingGroup => ({ document: LUGHATI_READING, additions });
/** The poem is printed as two facing hemistichs; both halves must be on screen. */
const expectVersePrinted = (verse: string) => {
  const halves = splitHemistichs(verse)!;
  for (const half of halves) expect(screen.getByText(half)).toBeInTheDocument();
};

describe('reading and lesson-level parsing foundation', () => {
  it('uses the source poem unchanged and retains its vocabulary and activities', () => {
    expect(LUGHATI_READING.units.map((unit) => unit.text)).toEqual([...LESSON3_POEM.verses]);
    // PR5 asserted an empty array; PR6 authored the corpus; the owner approved
    // verses 1–5 on 2026-12-01 (D1) after review. The contract PR5 cares about
    // still holds: only approved, source-matching records reach the student, and
    // verse 6 (pending, D2 / CR-06-05) reaches nothing.
    const visible = studentAdditions(LUGHATI_READING, LUGHATI_ADDITIONS);
    expect(visible).toHaveLength(10);
    expect(visible.every((entry) => entry.unitId !== 'lughati-verse-6')).toBe(true);
    render(<Lesson3StepRenderer step={LESSON3_STEPS[1]} />);
    expectVersePrinted(LESSON3_POEM.verses[0]);
    expectVersePrinted(LESSON3_POEM.verses[5]);
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'معجم الكلمات (من المصدر)' })).toBeInTheDocument();
    expect(screen.getByLabelText('نشاط المصدر L3-26-01')).toBeInTheDocument();
  });
  it('fails closed for draft, in review, blocked, restricted, incomplete and unrelated records', () => {
    const entries: ReadingAddition[] = [
      { ...approved, id: 'draft', text: 'SECRET DRAFT', review: { status: 'draft' } },
      { ...approved, id: 'review', text: 'SECRET REVIEW', review: { status: 'in_review' } },
      { ...approved, id: 'blocked', text: 'SECRET BLOCKED', review: { status: 'blocked' } },
      { ...approved, id: 'rejected', review: { status: 'rejected' } },
      { ...approved, id: 'restricted', review: { status: 'approved', reviewer: 'x', date: 'x', reference: 'x', disclosure: 'restricted' } },
      { ...approved, id: 'missing-source', sourceRef: '' },
      { ...approved, id: 'missing-review', review: { status: 'approved', reviewer: '', date: 'x', reference: 'x', disclosure: 'safe' } },
      { ...approved, id: 'wrong-unit', unitId: 'l3-s9' },
      { ...approved, id: 'changed-source', sourceText: 'different' },
      { ...approved, id: 'wrong-document', documentId: 'riddle' },
    ];
    expect(studentAdditions(LUGHATI_READING, entries)).toEqual([]);
    render(<><ReadingExperience document={LUGHATI_READING} additions={entries.map((e) => ({ ...e, kind: 'explanation' }))} /><LessonIrabReference lessonId="lesson3" groups={[group(entries)]} /></>);
    expect(screen.queryByText(/SECRET/)).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
  });
  it('keeps reader explanations independent of even approved parsing', () => {
    const explanation = { ...approved, id: 'explanation', kind: 'explanation' as const, text: 'TEST EXPLANATION' };
    render(<ReadingExperience document={LUGHATI_READING} additions={[approved, explanation]} />);
    expect(screen.getByText('TEST EXPLANATION')).toBeInTheDocument();
    expect(screen.queryByText('TEST APPROVED')).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
  });
  it('renders one central reference only after the last step, without changing the reader or riddle', () => {
    render(<LessonShell lesson={lesson} renderStepContent={(step) => <Lesson3StepRenderer step={step} />} lessonEndContent={<LessonIrabReference lessonId="lesson3" groups={[group([approved])]} />} />);
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 2:/ }));
    expectVersePrinted(LESSON3_POEM.verses[0]);
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 8:/ }));
    expect(screen.getAllByText('مرجع الإعراب')).toHaveLength(1);
    expect(screen.getByLabelText('نشاط المصدر L3-35-01')).toBeInTheDocument();
    const summary = screen.getByText('مرجع الإعراب');
    expect(summary.closest('details')).toHaveAttribute('class', 'lesson-irab-reference');
    fireEvent.click(summary);
    expect(screen.getByText('TEST APPROVED')).toBeVisible();
    expect(screen.queryByText(/التسجيل الصوتي غير متوفر/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText('نشاط المصدر L3-28-01')).not.toBeInTheDocument();
  });
  it('separates poem and prose groups and omits other lessons and empty groups', () => {
    const prose = { ...LUGHATI_READING, id: 'test-prose', kind: 'prose' as const, heading: 'TEST PROSE', units: [{ id: 'p1', text: 'TEST SOURCE' }], source: { ...LUGHATI_READING.source, pageNumber: 99 } };
    const proseEntry = { ...approved, id: 'prose-entry', documentId: prose.id, unitId: 'p1', sourceText: 'TEST SOURCE', text: 'TEST PROSE IRAB' };
    render(<LessonIrabReference lessonId="lesson3" groups={[group([approved]), { document: prose, additions: [proseEntry] }, { document: { ...prose, id: 'empty', heading: 'EMPTY' }, additions: [] }, { document: { ...prose, id: 'other', lessonId: 'other', heading: 'OTHER' }, additions: [{ ...proseEntry, documentId: 'other' }] }]} />);
    fireEvent.click(screen.getByText('مرجع الإعراب'));
    const poemGroup = screen.getByRole('region', { name: LUGHATI_READING.heading });
    const proseGroup = screen.getByRole('region', { name: 'TEST PROSE' });
    expect(within(poemGroup).getByText('TEST APPROVED')).toBeVisible();
    expect(within(poemGroup).queryByText('TEST PROSE IRAB')).not.toBeInTheDocument();
    expect(within(proseGroup).getByText('TEST PROSE IRAB')).toBeVisible();
    expect(within(proseGroup).getByText('99')).toBeInTheDocument();
    expect(screen.queryByText('EMPTY')).not.toBeInTheDocument();
    expect(screen.queryByText('OTHER')).not.toBeInTheDocument();
  });
  it('production lesson: the central entry holds exactly the five approved verses, and never adds a riddle or hidden group', () => {
    render(<LessonFlow lesson={lesson} />);
    // Reading step: the in-place parsing control exists; the central reference is not here.
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 2:/ }));
    expect(screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' })).toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    // Last step: one central reference, five parsed verses, verse 6 bare.
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 8:/ }));
    expect(screen.getAllByText('مرجع الإعراب')).toHaveLength(1);
    fireEvent.click(screen.getByText('مرجع الإعراب'));
    const poemGroup = screen.getByRole('region', { name: LUGHATI_READING.heading });
    expect(poemGroup).toHaveAttribute('id', 'irab-lesson3-lughati');
    expect(poemGroup.querySelectorAll('.reading-unit')).toHaveLength(5);
    expect(screen.queryByRole('region', { name: /إعراب قصيدة/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/أتواصل شفهياً/)).not.toBeInTheDocument();
    expect(screen.queryByText(/أستمع إلى النص/)).not.toBeInTheDocument();
  });
});
