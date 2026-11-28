import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../App';
import { AssessmentShell } from '../components/assessment/AssessmentShell';
import { TestSolutions } from '../components/assessment/TestSolutions';
import { resolveQuestionPresentation } from '../components/assessment/questionPresentation';
import { UNIT1_TEST } from '../data/unit1/unitTest';
import { LESSON3_TEST } from '../data/lesson3/lessonTest';
import { evaluateAssessmentAttempt } from '../utils/testEvaluator';

const u1t36 = UNIT1_TEST.questions.find((q) => q.id === 'u1-t-36')!;

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('PR 4 — neutral student presentation for u1-t-36 only', () => {
  it('leaves u1-t-36 data, answer key, scoring, and denominator (50) untouched', () => {
    expect(u1t36).toBeDefined();
    expect(u1t36.order).toBe(36);
    expect(u1t36.type).toBe('true_false');
    expect(u1t36.prompt).toBe('الحرف الأخير المنطوق (حرف القافية) في البيت الأول من قصيدة «لغتي» هو الياء.');
    if (u1t36.type !== 'true_false') throw new Error('unexpected type');
    expect(u1t36.choices).toEqual([
      { id: 'true', text: 'صحيح' },
      { id: 'false', text: 'خطأ' },
    ]);
    expect(u1t36.correctChoiceId).toBe('true');
    expect(u1t36.testedSkill).toBe('قوافي النص');
    expect(u1t36.explanation).toContain('مِدادي');
    expect(u1t36.explanation).toContain('مفتاح مهمة الاستماع');
    expect(u1t36.source.pageNumber).toBe(25);
    expect(u1t36.source.sectionName).toBe('أستمع إلى النص');
    expect(u1t36.source.readabilityVerified).toBe(true);

    // Presentation helper never mutates the underlying record
    const studentPres = resolveQuestionPresentation(u1t36, 'student');
    expect(studentPres.explanation).toBeNull();
    expect(studentPres.source.documentTitle).toBe(u1t36.source.documentTitle);
    expect(studentPres.source.pageNumber).toBe(25);
    expect(studentPres.source.readabilityVerified).toBe(true);
    expect(studentPres.source.sectionName).toBeUndefined();
    expect(u1t36.source.sectionName).toBe('أستمع إلى النص');

    // Grading and denominator remain completely unchanged
    const correctEval = evaluateAssessmentAttempt(UNIT1_TEST, { 'u1-t-36': 'true' });
    expect(correctEval.totalPossible).toBe(50);
    expect(correctEval.score).toBe(1);
    expect(correctEval.questionResults['u1-t-36']).toBe(true);

    const wrongEval = evaluateAssessmentAttempt(UNIT1_TEST, { 'u1-t-36': 'false' });
    expect(wrongEval.totalPossible).toBe(50);
    expect(wrongEval.score).toBe(0);
    expect(wrongEval.questionResults['u1-t-36']).toBe(false);
  });

  it('hides listening sectionName from u1-t-36 during assessment attempt while keeping other questions intact', () => {
    const { container } = render(<AssessmentShell test={UNIT1_TEST} />);

    // Entire student assessment UI must not mention the hidden listening section
    expect(container.textContent).not.toContain('أستمع إلى النص');
    expect(container.textContent).not.toContain('مفتاح مهمة الاستماع');

    const card36 = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(card36).not.toBeNull();
    expect(within(card36).getByText(u1t36.prompt)).toBeInTheDocument();
    expect(within(card36).getByText('قوافي النص')).toBeInTheDocument();
    expect(within(card36).getByText(u1t36.source.documentTitle)).toBeInTheDocument();
    expect(card36.querySelector('.source-page')?.textContent).toMatch(/صفحة\s*25/);
    expect(card36.querySelector('.source-badge')?.getAttribute('title')).toContain('ص 25');
    expect(within(card36).getByText('✓ موثق')).toBeInTheDocument();
    expect(card36.querySelector('.source-section')).toBeNull();

    // Neighboring questions still keep their full source badge with sectionName
    const card34 = container.querySelector('[data-question-id="u1-t-34"]') as HTMLElement;
    expect(card34).not.toBeNull();
    expect(card34.querySelector('.source-section')?.textContent).toBe('معجم الكلمات');

    const card37 = container.querySelector('[data-question-id="u1-t-37"]') as HTMLElement;
    expect(card37).not.toBeNull();
    expect(card37.querySelector('.source-section')?.textContent).toBe('أطبق');
  });

  it('withholds student explanation for u1-t-36 after submit while grading correctly and keeping explanations for other questions', () => {
    const { container } = render(<AssessmentShell test={UNIT1_TEST} />);

    const card36Before = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    fireEvent.click(within(card36Before).getByRole('radio', { name: 'صحيح' }));
    fireEvent.click(screen.getByRole('button', { name: '✓ اعتماد وإرسال الإجابات' }));

    // Score is 1 / 50 (denominator stays 50)
    const summary = screen.getByRole('region', { name: 'نتائج الاختبار' });
    expect(summary.textContent).toMatch(/1\s*\/\s*50/);

    // u1-t-36 shows correct status & approved mark, keeps page 25 badge without sectionName, and hides explanation
    const card36After = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(card36After.className).toContain('question-correct');
    expect(within(card36After).getByText('✓ إجابة صحيحة')).toBeInTheDocument();
    expect(within(card36After).getByText('✓ (الإجابة المعتمدة)')).toBeInTheDocument();
    expect(card36After.querySelector('.source-page')?.textContent).toMatch(/صفحة\s*25/);
    expect(card36After.querySelector('.source-section')).toBeNull();
    expect(card36After.querySelector('.question-explanation-panel')).toBeNull();
    expect(container.textContent).not.toContain('أستمع إلى النص');
    expect(container.textContent).not.toContain('مفتاح مهمة الاستماع');

    // Other questions still display their full explanation panel and source sectionName after submit
    const card34After = container.querySelector('[data-question-id="u1-t-34"]') as HTMLElement;
    expect(card34After.querySelector('.question-explanation-panel')).not.toBeNull();
    expect(within(card34After).getByText(/معجم ص٢٦ يسجل/)).toBeInTheDocument();

    const card37After = container.querySelector('[data-question-id="u1-t-37"]') as HTMLElement;
    expect(card37After.querySelector('.question-explanation-panel')).not.toBeNull();
    expect(within(card37After).getByText(/اللغة هي التي قامت بنقل الآثار/)).toBeInTheDocument();
  });

  it('marks an incorrect answer on u1-t-36 properly while keeping the student explanation withheld', () => {
    const { container } = render(<AssessmentShell test={UNIT1_TEST} />);

    const card36 = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    fireEvent.click(within(card36).getByRole('radio', { name: 'خطأ' }));
    fireEvent.click(screen.getByRole('button', { name: '✓ اعتماد وإرسال الإجابات' }));

    const summary = screen.getByRole('region', { name: 'نتائج الاختبار' });
    expect(summary.textContent).toMatch(/0\s*\/\s*50/);

    const card36After = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(card36After.className).toContain('question-incorrect');
    expect(within(card36After).getByText('✗ إجابة غير صحيحة')).toBeInTheDocument();
    expect(within(card36After).getByText('✓ (الإجابة المعتمدة)')).toBeInTheDocument();
    expect(card36After.querySelector('.question-explanation-panel')).toBeNull();
  });

  it('neutralizes u1-t-36 in student TestSolutions (direct and via App gate) without affecting other questions', () => {
    const { container, unmount } = render(<TestSolutions test={UNIT1_TEST} scope="student" />);

    expect(container.textContent).not.toContain('أستمع إلى النص');
    expect(container.textContent).not.toContain('مفتاح مهمة الاستماع');

    const sol36 = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(sol36).not.toBeNull();
    expect(within(sol36).getByText(u1t36.prompt)).toBeInTheDocument();
    expect(within(sol36).getByText('✔ الإجابَةُ الصَّحيحَةُ: صحيح')).toBeInTheDocument();
    expect(sol36.querySelector('.solution-explanation')).toBeNull();

    const sourceLine = sol36.querySelector('.solution-source') as HTMLElement;
    expect(sourceLine.textContent).toContain('الدرس الثالث');
    expect(sourceLine.textContent).toMatch(/صفحة\s*25/);
    expect(sourceLine.textContent).toContain('(u1-t-36)');
    expect(sourceLine.textContent).not.toContain('أستمع إلى النص');

    // Other questions in student TestSolutions remain unchanged
    const sol34 = container.querySelector('[data-question-id="u1-t-34"]') as HTMLElement;
    expect(sol34.querySelector('.solution-explanation')?.textContent).toContain('معجم ص٢٦ يسجل');
    expect(sol34.querySelector('.solution-source')?.textContent).toContain('معجم الكلمات');

    // Note: u1-t-50 is guarded by riddleGuard, u1-t-36 omits explanation -> 48 explanations
    expect(container.querySelectorAll('.solution-explanation')).toHaveLength(48);
    expect(screen.getAllByText(/✔ الإجابَةُ الصَّحيحَةُ:/)).toHaveLength(49);
    unmount();

    // Also verify Lesson 3 test solutions in student scope are completely unaffected (all 19 unguarded questions keep explanations)
    const l3 = render(<TestSolutions test={LESSON3_TEST} scope="student" />);
    expect(l3.container.querySelectorAll('.solution-explanation')).toHaveLength(19);
    l3.unmount();

    // Integration check through App «حلول الاختبارات» student route
    const app = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'حلول الاختبارات' }));
    fireEvent.change(screen.getByLabelText('كلمة مرور الحلول'), { target: { value: 'st12' } });
    fireEvent.click(screen.getByRole('button', { name: 'دخول منطقة الحلول' }));
    fireEvent.click(screen.getByRole('button', { name: /اختبار الوحدة الأولى: أحلامي وطموحاتي/i }));

    expect(app.container.textContent).not.toContain('أستمع إلى النص');
    expect(app.container.textContent).not.toContain('مفتاح مهمة الاستماع');
    const appSol36 = app.container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(appSol36.querySelector('.solution-explanation')).toBeNull();
    expect(within(appSol36).getByText('✔ الإجابَةُ الصَّحيحَةُ: صحيح')).toBeInTheDocument();
  });

  it('preserves the original explanation and original source reference in teacher scope', () => {
    const { container } = render(<TestSolutions test={UNIT1_TEST} scope="teacher" />);

    const sol36 = container.querySelector('[data-question-id="u1-t-36"]') as HTMLElement;
    expect(sol36).not.toBeNull();
    expect(within(sol36).getByText('✔ الإجابَةُ الصَّحيحَةُ: صحيح')).toBeInTheDocument();

    const explanationEl = sol36.querySelector('.solution-explanation') as HTMLElement;
    expect(explanationEl).not.toBeNull();
    expect(explanationEl.textContent).toContain('مِدادي');
    expect(explanationEl.textContent).toContain('مفتاح مهمة الاستماع');

    const sourceEl = sol36.querySelector('.solution-source') as HTMLElement;
    expect(sourceEl.textContent).toContain('الدرس الثالث');
    expect(sourceEl.textContent).toMatch(/صفحة\s*25/);
    expect(sourceEl.textContent).toContain('أستمع إلى النص');
    expect(sourceEl.textContent).toContain('(u1-t-36)');

    // All 50 answers and all 50 explanations stay intact in teacher scope
    expect(screen.getAllByText(/✔ الإجابَةُ الصَّحيحَةُ:/)).toHaveLength(50);
    expect(screen.getAllByText(/التَّعليلُ:/)).toHaveLength(50);
  });
});
