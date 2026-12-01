import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ReadingExperience, splitHemistichs } from '../components/curriculum/reading/ReadingExperience';
import { ReadingIrabLink } from '../components/curriculum/reading/ReadingIrabLink';
import { LessonIrabReference } from '../components/curriculum/reading/LessonIrabReference';
import { LessonShell } from '../components/curriculum/LessonShell';
import { Lesson3StepRenderer } from '../components/curriculum/Lesson3StepRenderer';
import { Unit2Lesson1StepRenderer } from '../components/curriculum/Unit2Lesson1StepRenderer';
import { Unit2Lesson2StepRenderer } from '../components/curriculum/Unit2Lesson2StepRenderer';
import { Unit2Lesson3StepRenderer } from '../components/curriculum/Unit2Lesson3StepRenderer';
import { Unit3Lesson1StepRenderer } from '../components/curriculum/Unit3Lesson1StepRenderer';
import { LUGHATI_READING } from '../data/reading/documents/lughati';
import { ULAMA_SIGHAR_READING } from '../data/reading/documents/ulamaSighar';
import { BIL_ILM_READING } from '../data/reading/documents/bilIlmTarqa';
import { MUKHTARI_READING } from '../data/reading/documents/mukhtari';
import { DHAKAA_READING } from '../data/reading/documents/dhakaa';
import { LUGHATI_PR6_ADDITIONS } from '../data/reading/pr6/lughati';
import { ReadingAddition, ReadingDocument } from '../data/reading/model';
import { readingGroupsForLesson, PR6_ADDITIONS, PR6_DOCUMENTS } from '../data/reading/pr6';
import { getStudentSteps } from '../components/curriculum/studentVisibility';
import { LessonFlow } from '../components/curriculum/LessonFlow';
import { getLessonById } from '../data/curriculumRegistry';
import { getLessonTestByLessonId, getUnitTestByUnitId } from '../data/assessments';
import { clearRiddleAttemptConfirmation, confirmRiddleAttempt, RIDDLE_COMPLETION_STORAGE_KEY } from '../utils/riddleGuard';
import { draftKey } from '../utils/draftStorage';
import { writeLearningLocation, readLearningLocation, clearLearningLocation } from '../utils/learningProgress';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  clearLearningLocation();
  clearRiddleAttemptConfirmation();
});

const approve = (additions: readonly ReadingAddition[]): ReadingAddition[] => additions.map((entry) => ({
  ...entry,
  review: {
    status: 'approved' as const,
    reviewer: 'test-reviewer',
    date: '2026-01-01',
    reference: 'test/pr6-review',
    disclosure: 'safe' as const,
  },
}));

/**
 * A copy of a corpus document under a synthetic id.
 *
 * Enforcement is keyed by (documentId, unitId, kind), so cloning the document lets
 * a component test exercise rendering with approved entries while the real
 * document stays withheld by its awaited crop. The wording is unchanged.
 */
const detachFromPending = (document: ReadingDocument, suffix: string) => {
  const clone: ReadingDocument = { ...document, id: `${document.id}-${suffix}` };
  const additions = approve(
    PR6_ADDITIONS
      .filter((entry) => entry.documentId === document.id)
      .map((entry) => ({ ...entry, id: `${entry.id}-${suffix}`, documentId: clone.id })),
  );
  return { clone, additions };
};

const stepOf = (lessonId: string, stepId: string) => {
  const found = getLessonById(lessonId);
  if (!found) throw new Error(`missing lesson ${lessonId}`);
  const step = found.lesson.steps.find((row) => row.id === stepId);
  if (!step) throw new Error(`missing step ${stepId}`);
  return step;
};

const lesson3 = getLessonById('lesson3')!.lesson;
const lughatiApprovedGroups = [{ document: LUGHATI_READING, additions: approve(LUGHATI_PR6_ADDITIONS) }];

describe('PR6 surfaces: production stays silent while the corpus is in review', () => {
  it('shows no verse explanation, no parsing control and no reference for the four documents still in review', () => {
    render(<Unit3Lesson1StepRenderer step={stepOf('unit3-lesson1', 'u3l1-s2')} />);
    expect(screen.queryByText('شرح الأبيات (إعداد المنصة)')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    cleanup();

    render(<Unit2Lesson3StepRenderer step={stepOf('unit2-lesson3', 'u2l3-s2')} />);
    expect(screen.queryByText('شرح الأبيات (إعداد المنصة)')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
    cleanup();

    render(<Unit2Lesson1StepRenderer step={stepOf('unit2-lesson1', 'u2l1-s2')} />);
    expect(screen.queryByText('شرح النص (إعداد المنصة)')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
    cleanup();

    render(<Unit2Lesson2StepRenderer step={stepOf('unit2-lesson2', 'u2l2-s2')} />);
    expect(screen.queryByText('شرح النص (إعداد المنصة)')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
  });

  it('«لغتي» (owner approval 2026-12-01, D1): five approved verses explained on the reading step, verse 6 bare, parsing reachable in place', () => {
    const approvedExplanations = LUGHATI_PR6_ADDITIONS
      .filter((entry) => entry.kind === 'explanation' && entry.review.status === 'approved');
    const verse6 = (kind: 'explanation' | 'irab') =>
      LUGHATI_PR6_ADDITIONS.find((entry) => entry.unitId === 'lughati-verse-6' && entry.kind === kind)!;
    expect(approvedExplanations).toHaveLength(5);
    expect(verse6('explanation').review.status).toBe('in_review');
    expect(verse6('irab').review.status).toBe('in_review');

    const { container } = render(<Lesson3StepRenderer step={stepOf('lesson3', 'l3-s2')} />);
    for (const entry of approvedExplanations) expect(screen.getByText(entry.text)).toBeInTheDocument();
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(5);
    // Verse 6 is printed as poem text only — no explanation, no parse, nothing invented.
    expect(screen.queryByText(verse6('explanation').text)).not.toBeInTheDocument();
    expect(screen.queryByText(verse6('irab').text)).not.toBeInTheDocument();
    expect(container.querySelectorAll('.reading-poem-line')).toHaveLength(6);

    // Parsing is reachable right here, but nothing is mounted until the learner asks.
    const toggle = screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('.reading-group')).toBeNull();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const inline = screen.getByRole('region', { name: `إعراب ${LUGHATI_READING.heading}` });
    expect(inline.querySelectorAll('.reading-unit')).toHaveLength(5);
    expect(screen.getByText(LUGHATI_PR6_ADDITIONS.find((entry) => entry.unitId === 'lughati-verse-1' && entry.kind === 'irab')!.text))
      .toBeInTheDocument();
    expect(screen.queryByText(verse6('irab').text)).not.toBeInTheDocument();
    // The central reference is not on this step: it lives at the end of the lesson only.
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'إخفاء إعراب النص' }));
    expect(container.querySelector('.reading-group')).toBeNull();
  });

  it('keeps the reading text itself untouched and visible', () => {
    const { container } = render(<Lesson3StepRenderer step={stepOf('lesson3', 'l3-s2')} />);
    // Each poem unit is printed as two facing hemistichs; no character is lost or reordered.
    for (const verse of LUGHATI_READING.units) {
      const halves = splitHemistichs(verse.text);
      expect(halves, verse.id).not.toBeNull();
      for (const half of halves!) expect(screen.getByText(half)).toBeInTheDocument();
    }
    const printed = [...container.querySelectorAll('.reading-poem-line')]
      .map((line) => [...line.querySelectorAll('span')].map((span) => span.textContent).join(' / '));
    expect(printed).toEqual([...LUGHATI_READING.units.map((unit) => unit.text)]);
    cleanup();
    render(<Unit2Lesson1StepRenderer step={stepOf('unit2-lesson1', 'u2l1-s2')} />);
    expect(screen.getByText(/النص: «مُخْتَرِعٌ مِنْ بِلَادِي»/)).toBeInTheDocument();
    expect(screen.getByText(MUKHTARI_READING.units[0].text)).toBeInTheDocument();
  });

  it('renders exactly one central reference at the end of the lesson, and only when approved', () => {
    render(
      <LessonShell
        lesson={lesson3}
        renderStepContent={(step) => <Lesson3StepRenderer step={step} />}
        lessonEndContent={<LessonIrabReference lessonId="lesson3" groups={lughatiApprovedGroups} />}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 2:/ }));
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /الخطوة 8:/ }));
    expect(screen.getAllByText('مرجع الإعراب')).toHaveLength(1);
    expect(screen.getByText('مرجع الإعراب').closest('details')).toHaveAttribute('class', 'lesson-irab-reference');
  });
});

describe('PR6 surfaces: approved content renders per verse, with a working anchor', () => {
  it('renders one explanation per approved verse and hides unapproved ones', () => {
    const approvedExplanations = approve(LUGHATI_PR6_ADDITIONS.filter((entry) => entry.kind === 'explanation'));
    const { container } = render(<ReadingExperience document={LUGHATI_READING} additions={approvedExplanations} />);
    // Verses 1–5 render; verse 6 waits for CR-06-05 even though it is approved.
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(LUGHATI_READING.units.length - 1);
    const withheld = approvedExplanations.filter((entry) => entry.unitId === 'lughati-verse-6');
    expect(withheld).toHaveLength(1);
    expect(screen.queryByText(withheld[0].text)).not.toBeInTheDocument();
    cleanup();

    const onlyVerseThree = approvedExplanations.filter((entry) => entry.unitId === 'lughati-verse-3');
    const partial = render(<ReadingExperience document={LUGHATI_READING} additions={onlyVerseThree} />);
    expect(partial.container.querySelectorAll('.reading-explanation')).toHaveLength(1);
  });

  it('renders the poem explanation section with its heading and every verse quotation', () => {
    const { clone, additions } = detachFromPending(ULAMA_SIGHAR_READING, 'render');
    const { container } = render(
      <ReadingExperience mode="annotations" document={clone} additions={additions} />,
    );
    expect(screen.getByRole('heading', { name: 'شرح الأبيات (إعداد المنصة)' })).toBeInTheDocument();
    expect(container.querySelectorAll('.reading-quotation')).toHaveLength(clone.units.length);
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(clone.units.length);
    // Parsing never leaks into the explanation surface.
    const irab = additions.find((entry) => entry.kind === 'irab')!;
    expect(screen.queryByText(irab.text)).not.toBeInTheDocument();
  });

  it('renders the central reference with every verse parsed, under a stable anchor', () => {
    const { clone, additions } = detachFromPending(ULAMA_SIGHAR_READING, 'reference');
    const { container } = render(
      <LessonIrabReference lessonId="unit3-lesson1" groups={[{ document: clone, additions }]} />,
    );
    const group = screen.getByRole('region', { name: clone.heading });
    expect(group).toHaveAttribute('id', `irab-${clone.id}`);
    expect(container.querySelectorAll('.reading-unit')).toHaveLength(clone.units.length);
    expect(screen.getByText(additions.find((entry) => entry.kind === 'irab')!.text)).toBeInTheDocument();
  });

  it('opens the document’s parsing in place — only for approved parsing — while the central reference keeps its anchor', () => {
    const noIrab = approve(LUGHATI_PR6_ADDITIONS.filter((entry) => entry.kind === 'explanation'));
    render(<ReadingIrabLink document={LUGHATI_READING} additions={noIrab} />);
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
    cleanup();

    const allApproved = approve(LUGHATI_PR6_ADDITIONS);
    const verse1Irab = allApproved.find((entry) => entry.kind === 'irab' && entry.unitId === 'lughati-verse-1')!;
    const { container } = render(<ReadingIrabLink document={LUGHATI_READING} additions={allApproved} />);
    const toggle = screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' });
    // Nothing is mounted before the learner asks.
    expect(container.querySelector('.reading-group')).toBeNull();
    expect(screen.queryByText(verse1Irab.text)).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(verse1Irab.text)).toBeInTheDocument();
    // Same group shape as the central reference (five verses; verse 6 withheld by CR-06-05), no anchor of its own.
    const inline = screen.getByRole('region', { name: `إعراب ${LUGHATI_READING.heading}` });
    expect(inline.querySelectorAll('.reading-unit')).toHaveLength(5);
    expect(inline).not.toHaveAttribute('id');
    fireEvent.click(screen.getByRole('button', { name: 'إخفاء إعراب النص' }));
    expect(screen.queryByText(verse1Irab.text)).not.toBeInTheDocument();
    cleanup();

    // The central reference is unchanged: one region per document under the stable anchor.
    render(<LessonIrabReference lessonId="lesson3" groups={lughatiApprovedGroups} />);
    expect(screen.getByRole('region', { name: LUGHATI_READING.heading })).toHaveAttribute('id', 'irab-lesson3-lughati');
  });

  it('separates poem and prose groups, with one region per document', () => {
    const unit = { id: 'prose-1', text: 'جُمْلَةٌ مِنْ نَصٍّ آخَرَ.' };
    const prose: ReadingDocument = {
      ...LUGHATI_READING, id: 'pr6-test-prose', kind: 'prose', heading: 'TEST PROSE', units: [unit],
    };
    const proseEntry: ReadingAddition = {
      ...approve(LUGHATI_PR6_ADDITIONS)[0], id: 'pr6-prose-entry', documentId: prose.id,
      unitId: unit.id, sourceText: unit.text, kind: 'irab', text: 'TEST PROSE IRAB',
    };
    render(<LessonIrabReference lessonId="lesson3" groups={[
      ...lughatiApprovedGroups,
      { document: prose, additions: [proseEntry] },
      { document: { ...prose, id: 'pr6-test-empty', heading: 'EMPTY GROUP' }, additions: [] },
    ]} />);
    const poemGroup = screen.getByRole('region', { name: LUGHATI_READING.heading });
    const proseGroup = screen.getByRole('region', { name: 'TEST PROSE' });
    expect(within(poemGroup).queryByText('TEST PROSE IRAB')).not.toBeInTheDocument();
    expect(within(proseGroup).getByText('TEST PROSE IRAB')).toBeInTheDocument();
    expect(poemGroup).toHaveAttribute('id', 'irab-lesson3-lughati');
    expect(proseGroup).toHaveAttribute('id', 'irab-pr6-test-prose');
    expect(screen.queryByText('EMPTY GROUP')).not.toBeInTheDocument();
  });

  it('refuses restricted disclosure and incomplete review metadata even when the text exists', () => {
    const base = approve(LUGHATI_PR6_ADDITIONS)[0];
    const entries: ReadingAddition[] = [
      { ...base, id: 'restricted', text: 'SECRET RESTRICTED', review: { status: 'approved', reviewer: 'x', date: 'x', reference: 'x', disclosure: 'restricted' } },
      { ...base, id: 'in-review', text: 'SECRET REVIEW', review: { status: 'in_review' } },
      { ...base, id: 'no-reviewer', text: 'SECRET NO REVIEWER', review: { status: 'approved', reviewer: ' ', date: 'x', reference: 'x', disclosure: 'safe' } },
      { ...base, id: 'wrong-text', text: 'SECRET WRONG TEXT', sourceText: 'نصّ آخر' },
    ];
    render(<><ReadingExperience document={LUGHATI_READING} additions={entries} /><LessonIrabReference lessonId="lesson3" groups={[{ document: LUGHATI_READING, additions: entries }]} /></>);
    expect(screen.queryByText(/SECRET/)).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
  });

  it('renders uncertaintyNote on irab entries in LessonIrabReference, and only on explanation entries (never irab) in ReadingExperience reader mode', () => {
    const { clone, additions } = detachFromPending(BIL_ILM_READING, 'note');
    const withNote = additions.find((entry) => entry.kind === 'irab' && entry.uncertaintyNote)!;
    render(<LessonIrabReference lessonId="unit2-lesson3" groups={[{ document: clone, additions }]} />);
    const notes = screen.getAllByText('حدّ مصدر معلن:', { exact: false });
    expect(notes.length).toBeGreaterThan(0);
    expect(screen.getAllByText(withNote.uncertaintyNote!, { exact: false }).length).toBeGreaterThan(0);
    cleanup();

    const { clone: readerClone, additions: readerAdditions } = detachFromPending(LUGHATI_READING, 'reader-note');
    const expWithNote = readerAdditions.find((entry) => entry.kind === 'explanation' && entry.uncertaintyNote)!;
    const irabWithDistinctNote = readerAdditions.map((entry) =>
      entry.kind === 'irab' && entry.uncertaintyNote
        ? { ...entry, uncertaintyNote: 'IRAB-ONLY-UNCERTAINTY-NOTE' }
        : entry,
    );
    render(<ReadingExperience mode="reader" document={readerClone} additions={irabWithDistinctNote} />);
    expect(screen.getByText('حدّ مصدر معلن:', { exact: false })).toBeInTheDocument();
    expect(screen.getByText(expWithNote.uncertaintyNote!, { exact: false })).toBeInTheDocument();
    expect(screen.queryByText('IRAB-ONLY-UNCERTAINTY-NOTE', { exact: false })).not.toBeInTheDocument();
  });
});

describe('PR6 surfaces: the shared riddle guard covers explanations, parses and links', () => {
  const guardedDocument: ReadingDocument = {
    ...LUGHATI_READING, id: 'pr6-guarded-riddle', heading: 'GUARDED DOC', guard: 'riddle',
  };
  const guardedAdditions = approve(LUGHATI_PR6_ADDITIONS.map((entry) => ({
    ...entry, documentId: guardedDocument.id,
  })));

  it('withholds every surface until the student confirms the riddle attempt', () => {
    const { container } = render(
      <>
        <ReadingExperience mode="annotations" document={guardedDocument} additions={guardedAdditions} />
        <ReadingIrabLink document={guardedDocument} additions={guardedAdditions} />
        <LessonIrabReference lessonId="lesson3" groups={[{ document: guardedDocument, additions: guardedAdditions }]} />
      </>,
    );
    expect(container.querySelectorAll('.reading-annotations')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: /إعراب/ })).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();

    expect(confirmRiddleAttempt({ b1: 'أ', b2: 'ب', b3: 'ج', b4: 'د' })).toBe(true);
    cleanup();
    const after = render(
      <>
        <ReadingExperience mode="annotations" document={guardedDocument} additions={guardedAdditions} />
        <ReadingIrabLink document={guardedDocument} additions={guardedAdditions} />
        <LessonIrabReference lessonId="lesson3" groups={[{ document: guardedDocument, additions: guardedAdditions }]} />
      </>,
    );
    expect(after.container.querySelectorAll('.reading-annotations')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' })).toBeInTheDocument();
    expect(screen.getByText('مرجع الإعراب')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' }));
    expect(screen.getByRole('region', { name: `إعراب ${guardedDocument.heading}` })).toBeInTheDocument();
  });

  it('does not guard ordinary reading documents', () => {
    const { clone, additions } = detachFromPending(ULAMA_SIGHAR_READING, 'unguarded');
    const { container } = render(
      <ReadingExperience mode="annotations" document={clone} additions={additions} />,
    );
    expect(container.querySelectorAll('.reading-annotations')).toHaveLength(1);
  });
});

describe('Production after the owner approval of 2026-12-01: the five lessons side by side', () => {
  const lessons = ['lesson3', 'unit3-lesson1', 'unit2-lesson3', 'unit2-lesson1', 'unit2-lesson2'] as const;

  it.each(lessons)('%s: parsing surfaces appear exactly where records are approved, and nowhere else', (lessonId) => {
    const lesson = getLessonById(lessonId)!.lesson;
    const steps = getStudentSteps(lesson);
    const document = PR6_DOCUMENTS.find((row) => row.lessonId === lessonId)!;
    const readingIndex = steps.findIndex((step) => step.id === document.stepId);
    expect(readingIndex).toBeGreaterThanOrEqual(0);
    const approved = lessonId === 'lesson3';

    render(<LessonFlow lesson={lesson} />);
    // Reading step: the in-place control exists only for «لغتي» (the only approved corpus); the central reference never sits here.
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`الخطوة ${readingIndex + 1}:`) }));
    expect(Boolean(screen.queryByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' }))).toBe(approved);
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
    if (approved) {
      // Two landmarks on one step must not share a name: the reader and its parsing group.
      expect(screen.getByRole('region', { name: document.heading })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' }));
      expect(screen.getByRole('region', { name: `إعراب ${document.heading}` })).toBeInTheDocument();
    }
    // Last step: the central reference appears only for «لغتي», with the five approved verses.
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`الخطوة ${steps.length}:`) }));
    expect(Boolean(screen.queryByText('مرجع الإعراب'))).toBe(approved);
    if (approved) {
      fireEvent.click(screen.getByText('مرجع الإعراب'));
      expect(screen.getByRole('region', { name: document.heading }).querySelectorAll('.reading-unit')).toHaveLength(5);
    }
  });
});

describe('PR6 surfaces: merged PR #32 and PR #33 behaviours stay in force', () => {
  it('still hides the listening and oral-communication sections of Unit 3 Lesson 1', () => {
    render(<Unit3Lesson1StepRenderer step={stepOf('unit3-lesson1', 'u3l1-s1')} />);
    expect(screen.queryByText('أستمع إلى النص (من الكتاب)')).not.toBeInTheDocument();
    expect(screen.queryByText('تنفيذ أسئلة الاستماع')).not.toBeInTheDocument();
    cleanup();
    render(<Unit3Lesson1StepRenderer step={stepOf('unit3-lesson1', 'u3l1-s4')} />);
    expect(screen.queryByText('أتواصل شفوياً (من الكتاب)')).not.toBeInTheDocument();
  });

  it('keeps the neutral u1-t-36 question from PR #33 registered and unchanged', () => {
    const unit1 = getUnitTestByUnitId('unit1');
    expect(unit1).toBeDefined();
    expect(unit1!.questions.some((question) => question.id === 'u1-t-36')).toBe(true);
  });
});

describe('PR6 surfaces: storage, assessment and progress contracts are untouched', () => {
  it('keeps the draft, location and riddle storage keys exactly as they were', () => {
    expect(draftKey('lesson3', 'L3-26-01')).toBe('arabic-grade5-drafts-v1:lesson3:L3-26-01');
    expect(RIDDLE_COMPLETION_STORAGE_KEY).toBe('arabic-g5-riddle-l3-35-01-confirmed');
    expect(writeLearningLocation({ unitId: 'unit1', lessonId: 'lesson3', stepId: 'l3-s2' })).toBe(true);
    expect(sessionStorage.getItem('arabic-grade5-learning-location-v1')).toBeTruthy();
    expect(readLearningLocation()).toEqual({ unitId: 'unit1', lessonId: 'lesson3', stepId: 'l3-s2' });
  });

  it('keeps the assessment ids and question counts of the five lessons unchanged in shape', () => {
    for (const lessonId of ['lesson1', 'lesson2', 'lesson3', 'unit2-lesson1', 'unit2-lesson2', 'unit2-lesson3', 'unit3-lesson1']) {
      const found = getLessonById(lessonId);
      expect(found).toBeDefined();
      const test = getLessonTestByLessonId(lessonId);
      if (test) expect(test.questions.length).toBeGreaterThan(0);
    }
    // Lesson 3 and the two Unit-2/3 lessons without an approved key keep no test.
    expect(getLessonTestByLessonId('unit2-lesson3')).toBeUndefined();
    expect(getLessonTestByLessonId('unit3-lesson1')).toBeUndefined();
  });

  it('keeps the lesson ids of the reading documents in the registry', () => {
    for (const lessonId of ['lesson3', 'unit3-lesson1', 'unit2-lesson3', 'unit2-lesson1', 'unit2-lesson2']) {
      expect(readingGroupsForLesson(lessonId).length).toBeGreaterThan(0);
      expect(getLessonById(lessonId)).toBeDefined();
    }
  });

  it('exposes Dhakaa and Mukhtari documents on their own reading steps only', () => {
    expect(MUKHTARI_READING.stepId).toBe('u2l1-s2');
    expect(DHAKAA_READING.stepId).toBe('u2l2-s2');
    expect(BIL_ILM_READING.stepId).toBe('u2l3-s2');
  });
});


/* ══════════════════════════════════════════════════════════════════════════
   PR6.1 — approved but crop-blocked content stays off every student surface.
   ══════════════════════════════════════════════════════════════════════════ */

const fullyApproved = (document: ReadingDocument) => approve(
  PR6_ADDITIONS.filter((entry) => entry.documentId === document.id),
);

describe('PR6.1 surfaces: awaiting a crop outranks approval', () => {
  it('renders nothing at all for the p.74 poem while CR-06-04 is awaited', () => {
    const additions = fullyApproved(ULAMA_SIGHAR_READING);
    expect(additions.every((entry) => entry.review.status === 'approved')).toBe(true);
    const { container } = render(
      <>
        <ReadingExperience mode="annotations" document={ULAMA_SIGHAR_READING} additions={additions} />
        <ReadingIrabLink document={ULAMA_SIGHAR_READING} additions={additions} />
        <LessonIrabReference lessonId="unit3-lesson1" groups={[{ document: ULAMA_SIGHAR_READING, additions }]} />
      </>,
    );
    expect(container.querySelectorAll('.reading-annotations')).toHaveLength(0);
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(0);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText('مرجع الإعراب')).not.toBeInTheDocument();
  });

  it('withholds verse 5 even with simulated approval while verses 1–4 are independent', () => {
    const additions = fullyApproved(BIL_ILM_READING);
    const { container } = render(
      <ReadingExperience mode="annotations" document={BIL_ILM_READING} additions={additions} />,
    );
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(4);
    const v5 = additions.find((entry) => entry.unitId === 'bil-ilm-verse-5' && entry.kind === 'explanation')!;
    expect(screen.queryByText(v5.text)).not.toBeInTheDocument();
  });

  it('still publishes the independent verses 1–5 of «لغتي» and withholds verse 6', () => {
    const additions = fullyApproved(LUGHATI_READING);
    const { container } = render(<ReadingExperience document={LUGHATI_READING} additions={additions} />);
    expect(container.querySelectorAll('.reading-explanation')).toHaveLength(5);
    const verse6 = LUGHATI_READING.units[5];
    const verse6Explanations = additions
      .filter((entry) => entry.unitId === verse6.id && entry.kind === 'explanation')
      .map((entry) => entry.text);
    expect(verse6Explanations).toHaveLength(1);
    expect(screen.queryByText(verse6Explanations[0])).not.toBeInTheDocument();

    cleanup();
    render(<LessonIrabReference lessonId="lesson3" groups={[{ document: LUGHATI_READING, additions }]} />);
    const group = screen.getByRole('region', { name: LUGHATI_READING.heading });
    expect(group.querySelectorAll('.reading-unit')).toHaveLength(5);
  });

  it('publishes the two prose texts untouched by any pending crop', () => {
    for (const [document, lessonId, expected] of [
      [MUKHTARI_READING, 'unit2-lesson1', 6],
      [DHAKAA_READING, 'unit2-lesson2', 11],
    ] as const) {
      cleanup();
      render(<LessonIrabReference lessonId={lessonId} groups={[{ document, additions: fullyApproved(document) }]} />);
      const group = screen.getByRole('region', { name: document.heading });
      expect(group.querySelectorAll('.reading-unit')).toHaveLength(expected);
      cleanup();
      render(<ReadingIrabLink document={document} additions={fullyApproved(document)} />);
      fireEvent.click(screen.getByRole('button', { name: 'إعراب هذا النص كلمةً كلمة' }));
      expect(screen.getByRole('region', { name: `إعراب ${document.heading}` }).querySelectorAll('.reading-unit')).toHaveLength(expected);
    }
  });

  it('does not let an approval registry entry publish a crop-blocked record', () => {
    const blocked = PR6_ADDITIONS.find((entry) => entry.documentId === 'unit3-lesson1-ulama')!;
    const registryApproved = { ...blocked, review: {
      status: 'approved' as const, reviewer: 'owner', date: '2026-11-28',
      reference: 'owner-approval', disclosure: 'safe' as const,
    } };
    const { container } = render(
      <ReadingExperience mode="annotations" document={ULAMA_SIGHAR_READING} additions={[registryApproved]} />,
    );
    expect(registryApproved.review.status).toBe('approved');
    expect(container.querySelectorAll('.reading-annotations')).toHaveLength(0);
    expect(screen.queryByText(blocked.text)).not.toBeInTheDocument();
  });
});
