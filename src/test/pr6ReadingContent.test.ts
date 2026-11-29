import { describe, expect, it } from 'vitest';
import {
  PR6_ADDITIONS,
  PR6_APPROVALS,
  PR6_CROP_REQUESTS,
  PR6_DOCUMENTS,
  PR6_GROUPS,
  PR6_LESSON2_BLOCKED,
  pr6Coverage,
  pr6AdditionsFor,
  readingGroupsForLesson,
} from '../data/reading/pr6';
import { studentAdditions } from '../data/reading/model';
import { studentReadingAnnotations } from '../data/reading/guard';
import { LESSON1_IRAB_PAGE } from '../data/lesson1/irabPage';
import { getLessonById } from '../data/curriculumRegistry';
import { getStudentSteps, isStudentStepHidden } from '../components/curriculum/studentVisibility';
import { RIDDLE_ACTIVITY_ID, RIDDLE_SOURCE_ID } from '../utils/riddleGuard';
import { getLesson3Activity } from '../data/lesson3/activities';

/**
 * PR6 — corpus shape and governance of the authored reading additions.
 *
 * These tests describe the corpus itself (not the rendered surface): what is
 * covered, what is deliberately missing, and why nothing may reach a student.
 */

const PARSING_VOCABULARY = /(مبتدأ|خبر|فعل|فاعل|مفعول|اسم|حرف|جار|مجرور|مضاف|نعت|بدل|حال|ظرف|معطوف|ضمير|مصدر|منادى)/;

const coverage = pr6Coverage();
const byId = (documentId: string) => coverage.find((row) => row.documentId === documentId)!;
const additionsOf = (documentId: string) => pr6AdditionsFor(documentId);
const bareUnitIds = (documentId: string) => {
  const document = PR6_DOCUMENTS.find((entry) => entry.id === documentId)!;
  const annotated = new Set(additionsOf(documentId).map((entry) => entry.unitId));
  return document.units.filter((unit) => !annotated.has(unit.id)).map((unit) => unit.id);
};

describe('PR6 corpus: coverage of the main reading texts', () => {
  it('explains and parses every verse of the two poems whose text is fully locked', () => {
    for (const documentId of ['lesson3-lughati', 'unit3-lesson1-ulama']) {
      const row = byId(documentId);
      expect(row.units).toBeGreaterThan(0);
      expect(row.explainedUnits).toBe(row.units);
      expect(row.parsedUnits).toBe(row.units);
      expect(row.bareUnits).toBe(0);
    }
    expect(byId('lesson3-lughati').units).toBe(6);
    expect(byId('unit3-lesson1-ulama').units).toBe(8);
  });

  it('parses five of six verses of «بالعلم ترقى» and leaves exactly the unresolved verse bare', () => {
    const row = byId('unit2-lesson3-bil-ilm');
    expect(row.units).toBe(6);
    expect(row.parsedUnits).toBe(5);
    expect(row.explainedUnits).toBe(5);
    expect(bareUnitIds('unit2-lesson3-bil-ilm')).toEqual(['bil-ilm-verse-6']);
    // The bare verse is the one carrying the source lock's unresolved marker, and
    // no explanation ever claims to settle it.
    const verse = PR6_DOCUMENTS.find((entry) => entry.id === 'unit2-lesson3-bil-ilm')!
      .units.find((unit) => unit.id === 'bil-ilm-verse-6')!;
    expect(verse.text).toContain('غير محسوم');
  });

  it('parses at least five whole sentences of every prose reading text', () => {
    for (const documentId of ['unit2-lesson1-mukhtari', 'unit2-lesson2-dhakaa']) {
      const row = byId(documentId);
      expect(row.parsedUnits).toBeGreaterThanOrEqual(5);
      expect(byId(documentId).units).toBeGreaterThanOrEqual(row.parsedUnits);
    }
    expect(byId('unit2-lesson1-mukhtari').parsedUnits).toBe(6);
    expect(byId('unit2-lesson2-dhakaa').parsedUnits).toBe(5);
  });

  it('parses each prose sentence as a whole and names the syntactic functions', () => {
    for (const documentId of ['unit2-lesson1-mukhtari', 'unit2-lesson2-dhakaa']) {
      for (const entry of additionsOf(documentId).filter((row) => row.kind === 'irab')) {
        expect(entry.text.length).toBeGreaterThan(80);
        expect(entry.text).toMatch(PARSING_VOCABULARY);
        expect(entry.text).toMatch(/وعلامة|لا محل له|مبني/);
      }
    }
  });

  it('keeps every authored explanation on the verse it belongs to and attaches it verbatim', () => {
    for (const group of PR6_GROUPS) {
      for (const entry of group.additions) {
        const unit = group.document.units.find((row) => row.id === entry.unitId);
        expect(unit).toBeDefined();
        expect(entry.sourceText).toBe(unit!.text);
        expect(entry.documentId).toBe(group.document.id);
        expect(entry.text.trim().length).toBeGreaterThan(40);
        expect(entry.sourceRef.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('uses unique ids for every entry', () => {
    const ids = PR6_ADDITIONS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    // لغتي ١٢ · العلماء الصغار ١٦ · بالعلم ترقى ١٠ · مخترع من بلادي ٦ · الذكاء الاصطناعي ٥
    expect(PR6_ADDITIONS.length).toBe(49);
  });

  it('separates the groups per document and keeps lessons apart', () => {
    expect(PR6_DOCUMENTS.map((document) => document.id)).toEqual([
      'lesson3-lughati',
      'unit3-lesson1-ulama',
      'unit2-lesson3-bil-ilm',
      'unit2-lesson1-mukhtari',
      'unit2-lesson2-dhakaa',
    ]);
    expect(readingGroupsForLesson('lesson3').map((group) => group.document.id)).toEqual(['lesson3-lughati']);
    expect(readingGroupsForLesson('unit3-lesson1').map((group) => group.document.id)).toEqual(['unit3-lesson1-ulama']);
    // Lesson 2 has no document at all: its poem wording is a declared source gap.
    expect(readingGroupsForLesson('lesson2')).toEqual([]);
    // Lesson 1 is covered by its existing 19-sentence i`rab page, not duplicated.
    expect(readingGroupsForLesson('lesson1')).toEqual([]);
    expect(LESSON1_IRAB_PAGE.length).toBeGreaterThanOrEqual(5);
  });

  it('never classifies a grammar, spelling or oral-communication passage as a main reading', () => {
    for (const group of PR6_GROUPS) {
      expect(group.document.stepId).not.toMatch(/-(s7|s8|s9|s10)$/u);
      for (const entry of group.additions) {
        expect(entry.text).not.toContain('أتواصل شفهياً');
        expect(entry.text).not.toContain('أستمع إلى النص');
      }
    }
  });
});

describe('PR6 governance: nothing is approved and nothing bypasses the guard', () => {
  it('authors every entry as in_review and publishes none', () => {
    expect(PR6_APPROVALS).toEqual({});
    for (const entry of PR6_ADDITIONS) {
      expect(entry.review.status).toBe('in_review');
    }
    for (const group of PR6_GROUPS) {
      expect(studentAdditions(group.document, group.additions)).toEqual([]);
      expect(studentReadingAnnotations(group.document, group.additions)).toEqual([]);
    }
  });

  it('keeps every document on a step that exists and is visible to the student', () => {
    for (const group of PR6_GROUPS) {
      const found = getLessonById(group.document.lessonId);
      expect(found).toBeDefined();
      const step = found!.lesson.steps.find((row) => row.id === group.document.stepId);
      expect(step).toBeDefined();
      expect(isStudentStepHidden(group.document.lessonId, group.document.stepId)).toBe(false);
      expect(getStudentSteps(found!.lesson).map((row) => row.id)).toContain(group.document.stepId);
    }
  });

  it('never attaches CR9 content to the riddle activity or its source record', () => {
    const forbidden = [RIDDLE_ACTIVITY_ID, RIDDLE_SOURCE_ID, 'l3-s9', 'L3-35-01', 'حل الأحجية', 'مقصود البيت'];
    for (const entry of PR6_ADDITIONS) {
      for (const token of forbidden) {
        expect(entry.text).not.toContain(token);
        expect(entry.sourceRef).not.toContain(token);
      }
    }
    // The riddle's printed record is untouched by PR6.
    const riddle = getLesson3Activity(RIDDLE_ACTIVITY_ID)!;
    expect(riddle.sourceActivityId).toBe(RIDDLE_SOURCE_ID);
    expect(riddle.disclosure.kind).toBe('guidance_only');
  });

  it('does not re-word the answer of the p.35 riddle anywhere in lesson 3', () => {
    // The riddle asks the learner to identify the verbal sentence; PR6 must not
    // hand that answer over as a label in the poem's explanations or parses.
    for (const entry of additionsOf('lesson3-lughati')) {
      expect(entry.text).not.toContain('الجملة الفعلية');
    }
  });

  it('declares the lesson 2 poem as pending instead of inventing wording', () => {
    expect(PR6_LESSON2_BLOCKED.lessonId).toBe('lesson2');
    expect(PR6_LESSON2_BLOCKED.page).toBe(13);
    expect(PR6_LESSON2_BLOCKED.document).toBeNull();
    expect(PR6_LESSON2_BLOCKED.requestId).toBe('CR-06-01');
  });

  it('carries one explicit crop request per unresolved source limit', () => {
    expect(PR6_CROP_REQUESTS.map((request) => request.id)).toEqual([
      'CR-06-01', 'CR-06-02', 'CR-06-03', 'CR-06-04', 'CR-06-05',
    ]);
    for (const request of PR6_CROP_REQUESTS) {
      expect(request.page).toBeGreaterThan(0);
      expect(request.position.length).toBeGreaterThan(10);
      expect(request.part.length).toBeGreaterThan(10);
      expect(request.reason.length).toBeGreaterThan(30);
      expect(request.blocks.length).toBeGreaterThan(10);
    }
    expect(PR6_CROP_REQUESTS.filter((request) => request.page === 13)).toHaveLength(1);
    expect(PR6_CROP_REQUESTS.filter((request) => request.page === 62).map((request) => request.kind))
      .toEqual(['unresolved_word', 'unverified_diacritics']);
  });

  it('marks every entry whose printed diacritics are not visually verified', () => {
    const notedDocuments = ['unit2-lesson3-bil-ilm', 'unit3-lesson1-ulama'];
    for (const documentId of notedDocuments) {
      for (const entry of additionsOf(documentId)) {
        expect(entry.uncertaintyNote, `${entry.id} must declare its source limit`).toBeTruthy();
      }
    }
    const verse6 = additionsOf('lesson3-lughati').filter((entry) => entry.unitId === 'lughati-verse-6');
    expect(verse6).toHaveLength(2);
    for (const entry of verse6) expect(entry.uncertaintyNote).toBeTruthy();
  });
});
