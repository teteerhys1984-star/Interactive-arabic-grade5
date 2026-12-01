import { describe, expect, it } from 'vitest';
import {
  PR6_ADDITIONS,
  PR6_APPROVALS,
  PR6_CROP_REQUESTS,
  PR6_CR0601_SOURCE_SEARCH,
  PR6_CR0602_SOURCE_SEARCH,
  PR6_CR0603_SOURCE_SEARCH,
  PR6_CR0604_SOURCE_SEARCH,
  PR6_DOCUMENTS,
  PR6_GROUPS,
  PR6_LESSON2_BLOCKED,
  pr6Coverage,
  pr6AdditionsFor,
  readingGroupsForLesson,
} from '../data/reading/pr6';
import CR0601_AUDIT_DOC from '../../docs/source-audits/lesson2-poem-full-text-search-cr-06-01.md?raw';
import CR0602_AUDIT_DOC from '../../docs/source-audits/unit2-lesson3-verse6-word-search-cr-06-02.md?raw';
import CR0603_AUDIT_DOC from '../../docs/source-audits/unit2-lesson3-verses1-5-search-cr-06-03.md?raw';
import CR0604_AUDIT_DOC from '../../docs/source-audits/unit3-lesson1-page-74-poem-search-cr-06-04.md?raw';
import CR0605_AUDIT_DOC from '../../docs/source-audits/lughati-verse6-diacritics-cr-06-05.md?raw';
import BIL_ILM_LOCK from '../../docs/source-locks/unit2-lesson-03-bil-ilmi-tarqa.md?raw';
import { U2L3_POEM } from '../data/unit2Lesson3/content';
import { studentAdditions } from '../data/reading/model';
import { LUGHATI_READING } from '../data/reading/documents/lughati';
import { ULAMA_SIGHAR_READING } from '../data/reading/documents/ulamaSighar';
import { studentReadingAnnotations } from '../data/reading/guard';
import { LESSON1_IRAB_PAGE } from '../data/lesson1/irabPage';
import { getLessonById } from '../data/curriculumRegistry';
import { getStudentSteps, isStudentStepHidden } from '../components/curriculum/studentVisibility';
import { RIDDLE_ACTIVITY_ID, RIDDLE_SOURCE_ID } from '../utils/riddleGuard';
import { getLesson3Activity } from '../data/lesson3/activities';
import { reviewFor } from '../data/reading/pr6/reviews';
import { U3L1_POEM } from '../data/unit3Lesson1/content';
import { Review } from '../data/reading/model';
import {
  blockedAdditionIds,
  danglingSelectors,
  isBlockedByPending,
  pendingRequestFor,
  unblockedAdditionIds,
} from '../data/reading/pr6/blocking';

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

/* ── Owner approval of 2026-12-01 (decision D1) ───────────────────────────────
   The ONLY approved records are the ten «لغتي» entries of verses 1–5 (five
   explanations + five parses), each reviewed linguistically and grammatically
   before approval. Everything else — the other four documents and verse 6 —
   stays `in_review`; verse 6 is additionally withheld by CR-06-05 (decision D2:
   the reading سَرتُ / سِرْتُ stays pending and must not hold back verses 1–5). */
const APPROVED_DOCUMENT_ID = 'lesson3-lughati';
const APPROVED_UNIT_IDS = ['lughati-verse-1', 'lughati-verse-2', 'lughati-verse-3', 'lughati-verse-4', 'lughati-verse-5'];
const approvedEntries = () => PR6_ADDITIONS.filter((entry) => entry.review.status === 'approved');
const approvedIdsFor = (documentId: string) =>
  approvedEntries().filter((entry) => entry.documentId === documentId).map((entry) => entry.id);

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
    expect(byId('unit2-lesson2-dhakaa').parsedUnits).toBe(11);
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

  it('covers every original «مخترع من بلادي» sentence with sourced explanation and full irab', () => {
    const document = PR6_DOCUMENTS.find((row) => row.id === 'unit2-lesson1-mukhtari')!;
    const additions = additionsOf(document.id);
    expect(document.units).toHaveLength(6);
    expect(additions).toHaveLength(12);

    for (const [index, unit] of document.units.entries()) {
      for (const kind of ['explanation', 'irab'] as const) {
        const matches = additions.filter((entry) => entry.unitId === unit.id && entry.kind === kind);
        expect(matches).toHaveLength(1);
        const [entry] = matches;
        expect(entry.documentId).toBe(document.id);
        expect(entry.sourceText).toBe(unit.text);
        expect(entry.sourceRef).toBe(`${document.sourceLock}#ص41-الجملة-${index + 1}`);
        expect(entry.text.trim().length).toBeGreaterThan(40);
        expect(entry.review.status).toBe('in_review');
      }
    }

    for (const unitId of ['mukhtari-s2-1', 'mukhtari-s2-2', 'mukhtari-s3-1']) {
      expect(additions.find((entry) => entry.unitId === unitId && entry.kind === 'irab')?.uncertaintyNote)
        .toBeTruthy();
    }
    expect(approvedIdsFor(document.id)).toEqual([]);
  });

  it('covers every original «الذكاء الاصطناعي» unit with sourced explanation and parses all eleven complete sentences', () => {
    const document = PR6_DOCUMENTS.find((row) => row.id === 'unit2-lesson2-dhakaa')!;
    const additions = additionsOf(document.id);
    expect(document.units).toHaveLength(13);
    expect(additions).toHaveLength(24);

    for (const [index, unit] of document.units.entries()) {
      const matches = additions.filter((entry) => entry.unitId === unit.id && entry.kind === 'explanation');
      expect(matches).toHaveLength(1);
      const [entry] = matches;
      expect(entry.documentId).toBe(document.id);
      expect(entry.sourceText).toBe(unit.text);
      expect(entry.sourceRef).toBe(`${document.sourceLock}#ص51-الجملة-${index + 1}`);
      expect(entry.text.trim().length).toBeGreaterThan(40);
      expect(entry.review.status).toBe('in_review');
    }

    // Eleven whole sentences are parsed: all three narration sentences of
    // section -١- plus eight complete sentences of section -٢-. Units 7 (very
    // long eight-clause speech) and 9 (short dialogue fragment) stay unparsed.
    const parsedUnitIds = additions.filter((entry) => entry.kind === 'irab').map((entry) => entry.unitId);
    expect(parsedUnitIds).toEqual([
      'dhakaa-s1-1', 'dhakaa-s1-2', 'dhakaa-s2-1',
      'dhakaa-s3-1', 'dhakaa-s3-2', 'dhakaa-s4-1', 'dhakaa-s4-2',
      'dhakaa-s6-1', 'dhakaa-s7-2', 'dhakaa-s8-1', 'dhakaa-s9-1',
    ]);
    expect(byId('unit2-lesson2-dhakaa').parsedUnits).toBe(11);
    expect(byId('unit2-lesson2-dhakaa').explainedUnits).toBe(13);
    expect(byId('unit2-lesson2-dhakaa').bareUnits).toBe(0);

    // The grammatical estimations and printed-text limits stay declared as
    // uncertainty on the parse, never settled silently.
    for (const unitId of [
      'dhakaa-s1-1', 'dhakaa-s2-1', 'dhakaa-s3-1',
      'dhakaa-s4-1', 'dhakaa-s6-1', 'dhakaa-s8-1', 'dhakaa-s9-1',
    ]) {
      expect(additions.find((entry) => entry.unitId === unitId && entry.kind === 'irab')?.uncertaintyNote)
        .toBeTruthy();
    }
    expect(approvedIdsFor(document.id)).toEqual([]);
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
    // لغتي ١٢ · العلماء الصغار ١٦ · بالعلم ترقى ١٠ · مخترع من بلادي ١٢ · الذكاء الاصطناعي ٢٤
    expect(PR6_ADDITIONS.length).toBe(74);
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

describe('PR6 governance: only the ten owner-approved «لغتي» records are published, and nothing bypasses the guard', () => {
  it('publishes exactly the ten «لغتي» verses 1–5 records (D1, 2026-12-01) with a complete, safe review on each', () => {
    const approved = approvedEntries();
    expect(approved.map((entry) => entry.id).sort()).toEqual(Object.keys(PR6_APPROVALS).sort());
    expect(approved).toHaveLength(10);
    for (const entry of approved) {
      expect(entry.documentId).toBe(APPROVED_DOCUMENT_ID);
      expect(APPROVED_UNIT_IDS).toContain(entry.unitId);
      expect(entry.review.status).toBe('approved');
      expect(entry.review).toMatchObject({
        reviewer: expect.stringMatching(/\S/u),
        date: '2026-12-01',
        reference: expect.stringMatching(/\S/u),
        disclosure: 'safe',
      });
      // Disclosure check: no approved wording hands over the p. 35 riddle answer.
      expect(entry.text).not.toContain('الجملة الفعلية');
    }
    for (const kind of ['explanation', 'irab'] as const) {
      expect(approved.filter((entry) => entry.kind === kind)).toHaveLength(5);
    }
  });

  it('keeps every other entry in_review — the other four documents and «لغتي» verse 6 publish nothing', () => {
    for (const entry of PR6_ADDITIONS) {
      if (entry.documentId === APPROVED_DOCUMENT_ID && APPROVED_UNIT_IDS.includes(entry.unitId)) continue;
      expect(entry.review.status, entry.id).toBe('in_review');
    }
    for (const group of PR6_GROUPS) {
      const visible = studentReadingAnnotations(group.document, group.additions);
      if (group.document.id === APPROVED_DOCUMENT_ID) {
        expect(visible).toHaveLength(10);
        expect(visible.every((entry) => entry.unitId !== 'lughati-verse-6')).toBe(true);
      } else {
        expect(visible).toEqual([]);
        expect(studentAdditions(group.document, group.additions)).toEqual([]);
      }
    }
  });

  it('lets the pending verse 6 neither publish nor block: approved or not, it stays withheld while verses 1–5 pass', () => {
    const verse6 = pr6AdditionsFor(APPROVED_DOCUMENT_ID).filter((entry) => entry.unitId === 'lughati-verse-6');
    expect(verse6).toHaveLength(2);
    const registry = PR6_APPROVALS as Record<string, Review>;
    const saved = { ...registry };
    try {
      for (const entry of verse6) registry[entry.id] = { ...saved['pr6-lesson3-lughati-lughati-verse-1-irab'] };
      expect(studentReadingAnnotations(LUGHATI_READING, verse6.map((entry) => ({ ...entry, review: reviewFor(entry.id) }))))
        .toEqual([]);
      const visible = studentReadingAnnotations(LUGHATI_READING, pr6AdditionsFor(APPROVED_DOCUMENT_ID));
      expect(visible).toHaveLength(10);
    } finally {
      for (const id of Object.keys(registry)) if (!(id in saved)) delete registry[id];
    }
    expect(Object.keys(PR6_APPROVALS)).toHaveLength(10);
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
      .toEqual(['unresolved_word', 'transcription_not_in_lock']);
  });

  it('marks every entry whose printed diacritics are not visually verified', () => {
    for (const entry of additionsOf('unit3-lesson1-ulama')) {
      expect(entry.uncertaintyNote, `${entry.id} must declare its source limit`).toBeTruthy();
    }
    const verse5 = additionsOf('unit2-lesson3-bil-ilm').filter((entry) => entry.unitId === 'bil-ilm-verse-5');
    expect(verse5).toHaveLength(2);
    for (const entry of verse5) expect(entry.uncertaintyNote).toContain('جَلَّ');
    const verse6 = additionsOf('lesson3-lughati').filter((entry) => entry.unitId === 'lughati-verse-6');
    expect(verse6).toHaveLength(2);
    for (const entry of verse6) expect(entry.uncertaintyNote).toBeTruthy();
  });
});


/* ══════════════════════════════════════════════════════════════════════════
   PR6.1 — awaited crops are enforced by the gate, and the Unit-3 poem points at
   its real source location.
   ══════════════════════════════════════════════════════════════════════════ */

const APPROVED_SAFE: Review = {
  status: 'approved', reviewer: 'test-reviewer', date: '2026-01-01',
  reference: 'test/pr6-review', disclosure: 'safe',
};

const approvedCorpus = PR6_ADDITIONS.map((entry) => ({ ...entry, review: APPROVED_SAFE }));

/* ══════════════════════════════════════════════════════════════════════════
   CR-06-02 — public material did not resolve the printed word; no records added.
   ══════════════════════════════════════════════════════════════════════════ */

describe('CR-06-02: verse-6 word remains unresolved after source search', () => {
  const request = PR6_CROP_REQUESTS.find((entry) => entry.id === 'CR-06-02')!;
  const search = request.verification!;

  it('records the word-level negative result and zero authored records', () => {
    expect(search).toBeDefined();
    expect(search).toEqual(PR6_CR0602_SOURCE_SEARCH);
    expect(search.outcome).toBe('word_not_resolved');
    expect(search.checkedOn).toBe('2026-11-30');
    expect(search.recordsAuthored).toBe(0);
    expect(request.blocked).toEqual([{
      documentId: 'unit2-lesson3-bil-ilm',
      units: ['bil-ilm-verse-6'],
      kinds: ['explanation', 'irab'],
    }]);
  });

  it('keeps the audit and contradictory, non-adopted public transcripts documented', () => {
    expect(search.auditRef).toBe('docs/source-audits/unit2-lesson3-verse6-word-search-cr-06-02.md');
    expect(CR0602_AUDIT_DOC).toContain('CR-06-02');
    expect(CR0602_AUDIT_DOC).toContain('نمتكم');
    expect(CR0602_AUDIT_DOC).toContain('ربتكم');
    expect(CR0602_AUDIT_DOC).toContain('لم يُعتمد');
    expect(search.searched.map((item) => item.findings).join(' ')).toContain('لم يُعتمد أي نص خارجي');
    expect(search.whyNotSufficient).toContain('موافقة صريحة من المالك');
  });

  it('does not create verse-6 entries or change totals, approvals, or the unresolved source text', () => {
    expect(PR6_ADDITIONS).toHaveLength(74);
    expect(blockedAdditionIds()).toHaveLength(20);
    expect(unblockedAdditionIds()).toHaveLength(54);
    expect(approvedIdsFor('unit2-lesson3-bil-ilm')).toEqual([]);
    expect(pr6AdditionsFor('unit2-lesson3-bil-ilm').filter((entry) => entry.unitId === 'bil-ilm-verse-6'))
      .toEqual([]);
    expect(bareUnitIds('unit2-lesson3-bil-ilm')).toEqual(['bil-ilm-verse-6']);
    const verse = PR6_DOCUMENTS.find((row) => row.id === 'unit2-lesson3-bil-ilm')!
      .units.find((unit) => unit.id === 'bil-ilm-verse-6')!;
    expect(verse.text).toContain('غير محسوم');
  });
});

describe('CR-06-03: owner excerpt and fifth-verse conflict', () => {
  it('keeps the exact visible transcription and documents both conflicting sources', () => {
    const request = PR6_CROP_REQUESTS.find((entry) => entry.id === 'CR-06-03')!;
    expect(request.verification).toBe(PR6_CR0603_SOURCE_SEARCH);
    expect(request.verification?.outcome).toBe('partial_source_conflict');
    expect(request.verification?.recordsAuthored).toBe(0);
    expect(CR0603_AUDIT_DOC).toContain('جَلَّ');
    expect(CR0603_AUDIT_DOC).toContain('جَلَّلَ');
    expect(CR0603_AUDIT_DOC).toContain('بالعلم نرقى');
    const expected = [
      ['أيّها الطَّالِبُ مهلاً', 'فُزْتَ لا تطوِ الكتابا'],
      ['واتَّخِذْ مِنْهُ صَديقاً', 'تجنِ شهداً مستطابا'],
      ['يا شبابَ الغَدِ! علماً', 'زانَه خلقٌ أصابا'],
      ['والفتى السَّابقُ فيكُم', 'مَنْ طَوى العُمْرَ اكتِسابَا'],
      ['فاسترِدُّوا مَجْدَ ماضٍ', 'نُورُه جَلَّ الهِضَابا'],
    ];
    expect(U2L3_POEM.stanzas.slice(0, 5).map(({ right, left }) => [right, left])).toEqual(expected);
    for (const [right, left] of expected) expect(BIL_ILM_LOCK).toContain(`${right} / ${left}`);
    expect(request.blocked[0].units).toEqual(['bil-ilm-verse-5']);
  });

  it('keeps ten entries in review, with only the conflicted fifth verse blocked', () => {
    const document = PR6_DOCUMENTS.find((entry) => entry.id === 'unit2-lesson3-bil-ilm')!;
    const entries = pr6AdditionsFor(document.id);
    expect(entries).toHaveLength(10);
    expect(approvedIdsFor(document.id)).toEqual([]);
    for (let n = 1; n <= 5; n++) {
      for (const kind of ['explanation', 'irab'] as const) {
        const entry = entries.find((item) => item.unitId === `bil-ilm-verse-${n}` && item.kind === kind)!;
        expect(entry.review.status).toBe('in_review');
        expect(pendingRequestFor(document.id, entry.unitId, kind)?.id).toBe(n === 5 ? 'CR-06-03' : undefined);
        expect(blockedAdditionIds().includes(entry.id)).toBe(n === 5);
      }
    }
    expect(studentReadingAnnotations(document, entries)).toEqual([]);
    const approved = entries.map((entry) => ({
      ...entry, review: { status: 'approved' as const, reviewer: 'test', date: '2026-11-30', reference: 'test', disclosure: 'safe' as const },
    }));
    const visible = studentReadingAnnotations(document, approved);
    expect(visible).toHaveLength(8);
    expect(visible.every((entry) => entry.unitId !== 'bil-ilm-verse-5')).toBe(true);
    expect(entries.filter((entry) => entry.unitId === 'bil-ilm-verse-6')).toEqual([]);
    expect(pendingRequestFor(document.id, 'bil-ilm-verse-6', 'irab')?.id).toBe('CR-06-02');
    expect(PR6_ADDITIONS).toHaveLength(74);
    expect(blockedAdditionIds()).toHaveLength(20);
    expect(unblockedAdditionIds()).toHaveLength(54);
  });
});

/* ══════════════════════════════════════════════════════════════════════════════════════
   CR-06-04 — the p.74 poem was searched and is not in the project.
   The negative result is enforced: sixteen records exist but stay blocked and unreviewed,
   nothing is authored from the search, and nothing reaches the student.
   ═════════════════════════════════════════════════════════════════════════════════════ */

describe('CR-06-04: the p.74 poem was searched and is not in the project', () => {
  const request = PR6_CROP_REQUESTS.find((entry) => entry.id === 'CR-06-04')!;
  const search = request.verification!;

  it('records a completed page-level search with a negative outcome and zero authored records', () => {
    expect(search).toBeDefined();
    expect(search).toEqual(PR6_CR0604_SOURCE_SEARCH);
    expect(search.outcome).toBe('full_text_not_found');
    expect(search.checkedOn).toBe('2026-11-30');
    expect(search.recordsAuthored).toBe(0);
    expect(request.blocked).toEqual([
      {
        documentId: 'unit3-lesson1-ulama',
        units: [
          'ulama-verse-1', 'ulama-verse-2', 'ulama-verse-3', 'ulama-verse-4',
          'ulama-verse-5', 'ulama-verse-6', 'ulama-verse-7', 'ulama-verse-8',
        ],
        kinds: ['explanation', 'irab'],
      },
    ]);
  });

  it('names the audit document and keeps it in the project', () => {
    expect(search.auditRef).toBe('docs/source-audits/unit3-lesson1-page-74-poem-search-cr-06-04.md');
    expect(CR0604_AUDIT_DOC).toContain('CR-06-04');
    expect(CR0604_AUDIT_DOC).toContain('full_text_not_found');
    expect(CR0604_AUDIT_DOC).toContain('ص٧٤');
    expect(CR0604_AUDIT_DOC).toContain('العُلَماءُ الصِّغار');
    expect(search.searched.map((item) => item.findings).join(' ')).toContain('لا ينسخ');
    expect(search.whyNotSufficient.length).toBeGreaterThan(80);
  });

  it('describes the history check on the FULL history, not only the worktree', () => {
    const history = search.searched.find((item) => item.area.includes('Git'))!;
    expect(history).toBeDefined();
    expect(history.findings).toContain('ضحلة');
    expect(history.findings).toContain('--unshallow');
    expect(history.findings).toContain('التاريخ الكامل');
    expect(history.findings).not.toContain('التزام واحد');
    expect(CR0604_AUDIT_DOC).toContain('١٣٥');
  });

  it('lists every searched area with a finding and separates attested facts from invention', () => {
    expect(search.searched.length).toBeGreaterThanOrEqual(6);
    for (const item of search.searched) {
      expect(item.area.trim().length).toBeGreaterThan(3);
      expect(item.findings.trim().length).toBeGreaterThan(20);
    }
    expect(search.searched.map((item) => item.area).join(' ')).toContain('source-locks');
    expect(search.searched.map((item) => item.area).join(' ')).toContain('sourceMeta');
    expect(search.searched.map((item) => item.area).join(' ')).toContain('git');
    expect(search.attested.length).toBeGreaterThanOrEqual(4);
    expect(search.attested.join(' ')).toContain('العُلَماءُ الصِّغار');
    expect(search.attested.join(' ')).toContain('إبراهيم فهد منصور');
    expect(search.whyNotSufficient).toContain('موافقة صريحة من المالك');
  });

  it('keeps each completed search attached to its matching request only', () => {
    const withSearch = PR6_CROP_REQUESTS.filter((entry) => entry.verification);
    expect(withSearch.map((entry) => entry.id)).toEqual([
      'CR-06-01', 'CR-06-02', 'CR-06-03', 'CR-06-04', 'CR-06-05',
    ]);
    const lughatiRequest = PR6_CROP_REQUESTS.find((entry) => entry.id === 'CR-06-05')!;
    expect(lughatiRequest.verification?.outcome).toBe('diacritics_not_verified');
    expect(lughatiRequest.verification?.recordsAuthored).toBe(0);
    expect(lughatiRequest.verification?.auditRef).toBe('docs/source-audits/lughati-verse6-diacritics-cr-06-05.md');
    expect(CR0605_AUDIT_DOC).toContain('لا نختار بين «سَرتُ» و«سِرْتُ»');
    expect(lughatiRequest.blocked).toEqual([{ documentId: 'lesson3-lughati', units: ['lughati-verse-6'], kinds: ['explanation', 'irab'] }]);
  });

  it('authored nothing from the search: 16 ulama records exist but stay blocked, in review and invisible', () => {
    const ulama = pr6AdditionsFor('unit3-lesson1-ulama');
    expect(ulama).toHaveLength(16);
    for (const entry of ulama) {
      expect(entry.review.status).toBe('in_review');
      expect(isBlockedByPending(entry.documentId, entry.unitId, entry.kind)).toBe(true);
      expect(pendingRequestFor(entry.documentId, entry.unitId, entry.kind)?.id).toBe('CR-06-04');
      // sourceRef points at the lesson data stanza, never at a lock position.
      expect(entry.sourceRef).toBe(
        `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[${Number(entry.unitId.slice(-1)) - 1}]`,
      );
    }
    const stanzaTexts = U3L1_POEM.stanzas.map(({ right, left }) => `${right} / ${left}`);
    for (const entry of ulama) {
      expect(stanzaTexts).toContain(entry.sourceText);
    }
    expect(studentAdditions(ULAMA_SIGHAR_READING, ulama)).toEqual([]);
    expect(studentReadingAnnotations(ULAMA_SIGHAR_READING, ulama)).toEqual([]);
    expect(approvedIdsFor('unit3-lesson1-ulama')).toEqual([]);
    expect(PR6_ADDITIONS).toHaveLength(74);
    expect(blockedAdditionIds()).toHaveLength(20);
    expect(unblockedAdditionIds()).toHaveLength(54);
    expect(blockedAdditionIds().filter((id) => id.includes('ulama'))).toHaveLength(16);
  });
});

describe('PR6.1 gate: an awaited crop withholds the records it names', () => {
  it('resolves every selector against a record that exists — no dangling block', () => {
    expect(danglingSelectors()).toEqual([]);
    for (const request of PR6_CROP_REQUESTS) {
      for (const selector of request.blocked) {
        const document = PR6_DOCUMENTS.find((entry) => entry.id === selector.documentId);
        expect(document, `${request.id}: unknown document ${selector.documentId}`).toBeDefined();
        for (const unitId of selector.units) {
          expect(document!.units.map((unit) => unit.id)).toContain(unitId);
        }
      }
    }
  });

  it('splits the corpus exactly: 20 withheld records and 54 free ones', () => {
    expect(blockedAdditionIds()).toHaveLength(20);
    expect(unblockedAdditionIds()).toHaveLength(54);
    expect(blockedAdditionIds().length + unblockedAdditionIds().length).toBe(PR6_ADDITIONS.length);
    // Withheld: verse 5 of p62 and the whole p74 poem (verse 6 has no record).
    expect(blockedAdditionIds().filter((id) => id.includes('bil-ilm'))).toHaveLength(2);
    expect(blockedAdditionIds().filter((id) => id.includes('ulama'))).toHaveLength(16);
    // Withheld: only verse 6 of «لغتي» — verses 1–5 stay free.
    expect(blockedAdditionIds().filter((id) => id.includes('lughati'))).toEqual([
      'pr6-lesson3-lughati-lughati-verse-6-explanation',
      'pr6-lesson3-lughati-lughati-verse-6-irab',
    ]);
  });

  it('never withholds the independent parts of a text', () => {
    for (const unit of LUGHATI_READING.units.slice(0, 5)) {
      expect(isBlockedByPending('lesson3-lughati', unit.id, 'explanation')).toBe(false);
      expect(isBlockedByPending('lesson3-lughati', unit.id, 'irab')).toBe(false);
    }
    for (const documentId of ['unit2-lesson1-mukhtari', 'unit2-lesson2-dhakaa']) {
      expect(unblockedAdditionIds().filter((id) => id.includes(documentId))).toHaveLength(
        pr6AdditionsFor(documentId).length,
      );
    }
  });

  it('maps every withheld record to the request that holds it back', () => {
    expect(pendingRequestFor('unit2-lesson3-bil-ilm', 'bil-ilm-verse-6', 'irab')?.id).toBe('CR-06-02');
    expect(pendingRequestFor('unit2-lesson3-bil-ilm', 'bil-ilm-verse-3', 'explanation')).toBeUndefined();
    expect(pendingRequestFor('unit2-lesson3-bil-ilm', 'bil-ilm-verse-5', 'explanation')?.id).toBe('CR-06-03');
    expect(pendingRequestFor('unit3-lesson1-ulama', 'ulama-verse-8', 'irab')?.id).toBe('CR-06-04');
    expect(pendingRequestFor('lesson3-lughati', 'lughati-verse-6', 'explanation')?.id).toBe('CR-06-05');
    expect(pendingRequestFor('lesson3-lughati', 'lughati-verse-5', 'irab')).toBeUndefined();
    expect(pendingRequestFor('unit2-lesson1-mukhtari', 'mukhtari-s1-1', 'irab')).toBeUndefined();
  });

  it('keeps CR-06-01 as the only request with no record yet, because the text itself is missing', () => {
    const withoutRecords = PR6_CROP_REQUESTS.filter((request) => request.blocked.length === 0);
    expect(withoutRecords.map((request) => request.id)).toEqual(['CR-06-01']);
    expect(withoutRecords[0].kind).toBe('missing_print_text');
    expect(pr6AdditionsFor('lesson2')).toEqual([]);
  });

  it('withholds blocked records even when their review state is approved', () => {
    for (const entry of approvedCorpus) {
      const document = PR6_DOCUMENTS.find((row) => row.id === entry.documentId)!;
      const visible = studentReadingAnnotations(document, [entry]).some((row) => row.id === entry.id);
      if (isBlockedByPending(entry.documentId, entry.unitId, entry.kind)) {
        expect(visible, `${entry.id} must stay hidden while its crop is awaited`).toBe(false);
      } else {
        expect(visible, `${entry.id} is independent and must pass when approved`).toBe(true);
      }
    }
  });

  it('cannot be bypassed by writing the id into PR6_APPROVALS', () => {
    const approvals = PR6_APPROVALS as Record<string, Review>;
    const blockedEntry = PR6_ADDITIONS.find((entry) => entry.unitId === 'lughati-verse-6' && entry.kind === 'irab')!;
    const freeEntry = PR6_ADDITIONS.find((entry) => entry.unitId === 'lughati-verse-1' && entry.kind === 'irab')!;
    const saved = { ...approvals };
    try {
      approvals[blockedEntry.id] = APPROVED_SAFE;
      approvals[freeEntry.id] = APPROVED_SAFE;

      // The registry itself now reports «approved» …
      expect(reviewFor(blockedEntry.id)).toEqual(APPROVED_SAFE);
      expect(reviewFor(freeEntry.id)).toEqual(APPROVED_SAFE);

      // … and the gate still refuses the crop-blocked record while allowing the free one.
      const blockedWithRegistryApproval = { ...blockedEntry, review: reviewFor(blockedEntry.id) };
      const freeWithRegistryApproval = { ...freeEntry, review: reviewFor(freeEntry.id) };
      expect(studentReadingAnnotations(LUGHATI_READING, [blockedWithRegistryApproval])).toEqual([]);
      expect(studentReadingAnnotations(LUGHATI_READING, [freeWithRegistryApproval])).toHaveLength(1);
    } finally {
      // Restore the owner's registry exactly (the free entry's real approval included).
      for (const id of Object.keys(approvals)) if (!(id in saved)) delete approvals[id];
      Object.assign(approvals, saved);
    }
    expect(approvals).toEqual(saved);
    expect(Object.keys(PR6_APPROVALS)).toHaveLength(10);
  });
});

describe('PR6.1 source references: the Unit-3 poem points at its real location', () => {
  it('never claims a verse position inside a lock that does not contain the poem', () => {
    for (const entry of additionsOf('unit3-lesson1-ulama')) {
      expect(entry.sourceRef).not.toContain('source-locks');
      expect(entry.sourceRef).not.toContain('#ص74');
      expect(entry.sourceRef).not.toContain('البيت-');
    }
  });

  it('points each entry at the matching stanza of U3L1_POEM in the lesson data', () => {
    const document = PR6_DOCUMENTS.find((row) => row.id === 'unit3-lesson1-ulama')!;
    for (const entry of additionsOf('unit3-lesson1-ulama')) {
      const index = document.units.findIndex((unit) => unit.id === entry.unitId);
      expect(entry.sourceRef).toBe(`src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[${index}]`);
      const stanza = U3L1_POEM.stanzas[index];
      expect(entry.sourceText).toBe(`${stanza.right} / ${stanza.left}`);
    }
    expect(lughatiSourceRefsStayOnTheLock()).toBe(true);
  });

  it('keeps documenting that the lock has no poem and no visual match was made', () => {
    for (const entry of additionsOf('unit3-lesson1-ulama')) {
      expect(entry.uncertaintyNote).toContain('قفل المصدر');
      expect(entry.uncertaintyNote).toContain('مطابقة بصرية');
      expect(entry.uncertaintyNote).toContain('ص٧٤');
    }
  });
});

/** Positive control: PR6.1 only re-pointed the Unit-3 poem, not every sourceRef. */
function lughatiSourceRefsStayOnTheLock(): boolean {
  return additionsOf('lesson3-lughati').every((entry) =>
    entry.sourceRef.startsWith('docs/source-locks/lesson-03-lughati.md#'));
}

/* ══════════════════════════════════════════════════════════════════════════
   PR6.2 / Mukhtari batch — grammatical and pedagogical audit regressions,
   without approving anything or lifting any pending-crop block.
   ══════════════════════════════════════════════════════════════════════════ */

const entryById = (id: string) => {
  const found = PR6_ADDITIONS.find((entry) => entry.id === id);
  if (!found) throw new Error(`missing PR6 entry ${id}`);
  return found;
};

describe('PR6 grammatical audit: 40 unblocked entries (لغتي ١–٥ · مخترع · الذكاء)', () => {
  it('refines verse 2 per the owner (2026-12-01): meaning first in the explanation, no disputed حال clause in the parse', () => {
    const v2Explanation = entryById('pr6-lesson3-lughati-lughati-verse-2-explanation').text;
    expect(v2Explanation.startsWith('إذا وقعت هذه اللغة (العربية)')).toBe(true);
    expect(v2Explanation).toContain('خبرٌ لمبتدأ محذوف تقديره «هي»');
    expect(v2Explanation).not.toContain('الجملة الفعلية');
    const v2Irab = entryById('pr6-lesson3-lughati-lughati-verse-2-irab').text;
    expect(v2Irab).toContain('لَنا: جار ومجرور متعلق بـ«برداً».');
    expect(v2Irab).not.toContain('حال محذوفة');
  });

  it('fixes «لغتي» verses 1–5: اسم تكن/خبرها، نعت بعد نكرة، وفاعل «يضيره» المؤخر بلا ازدواج', () => {
    const v1Irab = entryById('pr6-lesson3-lughati-lughati-verse-1-irab').text;
    expect(v1Irab).toContain('تَكُنْ: فعل مضارع ناقص مجزوم بـ«لَمْ» وعلامة جزمه السكون الظاهر.');
    expect(v1Irab).not.toContain('لالتقاء الساكنين');
    expect(v1Irab).toContain('أُمُّ: اسم «تكن» مرفوع');
    expect(v1Irab).toContain('هِيَ: ضمير منفصل مبني على الفتح في محل رفع مبتدأ');
    expect(v1Irab).toContain('المُنى: خبر «هي» مرفوع وعلامة رفعه الضمّة المقدّرة على الألف للتعذّر');
    // The second reading (ضمير فصل) is kept, with its own case for «المُنى».
    expect(v1Irab).toContain('ضمير فصل مبني على الفتح لا محل له من الإعراب');
    expect(v1Irab).toContain('خبر «تكن» منصوب وعلامة نصبه الفتحة المقدّرة على الألف للتعذّر');
    expect(v1Irab).toContain('لَمْ: حرف نفي وجزم وقلب، مبني على السكون لا محل له من الإعراب.');
    expect(v1Irab).not.toMatch(/لَمْ: حرف نفي وجزم وقلب\. تَكُنْ/);
    expect(v1Irab).not.toContain('أُمُّ: خبر «تكن»');
    expect(v1Irab).not.toContain('مبتدأ ثانٍ');

    const v3Irab = entryById('pr6-lesson3-lughati-lughati-verse-3-irab').text;
    expect(v3Irab).toContain('في محل نصب نعت لـ«رابطةً»');
    expect(v3Irab).not.toContain('في محل نصب حال');

    const v4Irab = entryById('pr6-lesson3-lughati-lughati-verse-4-irab').text;
    expect(v4Irab).toContain('تَباعُدُ: فاعل «يضيره» مؤخّر مرفوع');
    // «يضيره» must not claim a hidden pronoun subject alongside «تباعدُ».
    expect(v4Irab).not.toMatch(/يَضيرُهُ:[^.]*الفاعل ضمير مستتر/);
    expect(v4Irab).toContain('بَينَ: ظرف مكان منصوب وعلامة نصبه الفتحة الظاهرة متعلق بـ«يضيره»');
  });

  it('fixes «مخترع من بلادي»: single اسم يكن، جمعاءَ توكيد مجرور بالفتحة، وحين ظرف زمان غير شرطي', () => {
    const s1 = entryById('pr6-unit2-lesson1-mukhtari-mukhtari-s1-1-irab').text;
    expect(s1).toContain('أَحَدٌ: اسم «يكن» مرفوع');
    expect(s1).not.toMatch(/يَكُنْ:[^.]*واسمها ضمير مستتر/);
    expect(s1).toContain('حُبًّا: مفعول لأجله منصوب');
    expect(s1).not.toContain('مفعولًا مطلقًا');

    const s2 = entryById('pr6-unit2-lesson1-mukhtari-mukhtari-s2-1-irab').text;
    expect(s2).toContain('جَمْعَاءَ: توكيد معنوي لـ«البشريةِ» مجرور وعلامة جره الفتحة نيابةً عن الكسرة لأنه ممنوع من الصرف');
    expect(s2).not.toContain('جَمْعَاءَ: حال');

    const s5 = entryById('pr6-unit2-lesson1-mukhtari-mukhtari-s3-1-irab').text;
    expect(s5).toContain('حِينَ: ظرف زمان منصوب وعلامة نصبه الفتحة متعلق بالفعل «اخترع»');
    expect(s5).not.toContain('جواب «حين»');
    expect(s5).toContain('عَلَى سَطْحِ: جار ومجرور متعلقان بـ«تولّد»');
    expect(s5).toContain('مِنْ دُونِ: جار ومجرور متعلقان بـ«يختصر»');

    const s6 = entryById('pr6-unit2-lesson1-mukhtari-mukhtari-s3-2-irab').text;
    expect(s6).toMatch(/هَدَايَا:[^.]*وهو مضاف\.\s*الْعِلْمِ: مضاف إليه/);
  });

  it('fixes «الذكاء الاصطناعي»: مقول القول مع عنوان المتحدث، نون الوقاية في لكنني، ودلالة الاستفهام', () => {
    for (const id of [
      'pr6-unit2-lesson2-dhakaa-dhakaa-s4-1-irab',
      'pr6-unit2-lesson2-dhakaa-dhakaa-s8-1-irab',
      'pr6-unit2-lesson2-dhakaa-dhakaa-s9-1-irab',
    ]) {
      expect(entryById(id).text).toContain('مقول القول المقدّر');
      expect(entryById(id).text).not.toContain('والجملة بعده في محل رفع خبر');
    }

    const s6 = entryById('pr6-unit2-lesson2-dhakaa-dhakaa-s6-1-irab').text;
    expect(s6).toContain('إِذَنْ: حرف جواب واستنتاج مهمل');
    expect(s6).toContain('في محل نصب مقول القول');

    const s8 = entryById('pr6-unit2-lesson2-dhakaa-dhakaa-s8-1-irab').text;
    expect(s8).toContain('الدهشة والاستيثاق');
    expect(s8).not.toContain('للاستنكار');

    const s9 = entryById('pr6-unit2-lesson2-dhakaa-dhakaa-s9-1-irab').text;
    expect(s9).toContain('والنون للوقاية حرف مبني على الكسر لا محل له من الإعراب');
    expect(s9).toContain('والياء ضمير متصل مبني على السكون في محل نصب اسم «لكنَّ»');
    expect(s9).not.toContain('«نِي»: ضمير');
  });
});

describe('PR6.2 grammatical audit: settled fixes & preserved source holds in the 28 blocked entries', () => {
  it('fixes يهدينا، يأتينا، سريعاً، نِعْمَ، ما دام، وفينا in «العلماء الصغار»', () => {
    const v1 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-1-irab').text;
    expect(v1).toContain('يَهْدينا: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الياء للثقل');
    expect(v1).not.toMatch(/يَهْدينا:[^.]*الألف للتعذّر/);

    const v3 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-3-irab').text;
    expect(v3).toContain('سَرِيعاً: حال منصوبة مقدّمة');
    expect(v3).toContain('يَأْتِينا: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الياء للثقل');
    expect(v3).not.toMatch(/يَأْتِينا:[^.]*الألف للتعذّر/);

    const v4 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-4-irab').text;
    const nimaMatches = v4.match(/نِعْمَ: فعل ماضٍ جامد لإنشاء المدح، مبني على الفتح، لا محل له من الإعراب\./g) ?? [];
    expect(nimaMatches).toHaveLength(2);
    expect(v4).toContain('والمخصوص بالمدح محذوف');

    const v6Exp = entryById('pr6-unit3-lesson1-ulama-ulama-verse-6-explanation').text;
    expect(v6Exp).not.toContain('استمرار الشرط');

    const v8 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-8-irab').text;
    expect(v8).toContain('في محل جر بحرف الجر «في»');
    expect(v8).not.toMatch(/فِينَا:[^.]*مضاف إليه/);
  });

  it('keeps «لا تخشى / لا تخشَ» and «مشكلة» explicitly suspended pending CR-06-04 without guessing', () => {
    const v5 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-5-irab');
    expect(v5.text).toContain('والحسم معلّق بقصّة ص٧٤');
    expect(v5.uncertaintyNote).toContain('موقوف على التثبّت البصري');
    // Never asserts deletion of alif as a settled fact while the printed string carries «تَخْشَى».
    expect(v5.text).not.toContain('تَخْشَى: فعل مضارع مجزوم بـ«لا» وعلامة جزمه حذف حرف العلة');

    const v3 = entryById('pr6-unit3-lesson1-ulama-ulama-verse-3-irab');
    expect(v3.uncertaintyNote).toContain('مشكلة');
  });

  it('distinguishes inferred grammar from the printed marks and suspends the fifth-verse conflict', () => {
    const v1 = entryById('pr6-unit2-lesson3-bil-ilm-bil-ilm-verse-1-irab').text;
    expect(v1).toContain('الفتحة الإعرابية على الباء غير ظاهرة في الصورة');
    const v4 = entryById('pr6-unit2-lesson3-bil-ilm-bil-ilm-verse-4-irab').text;
    expect(v4).toContain('اكتِسابَا: مفعول لأجله منصوب');
    const v5 = entryById('pr6-unit2-lesson3-bil-ilm-bil-ilm-verse-5-irab');
    expect(v5.text).toContain('لا يُجزم بتعلّقها أو بإعرابها');
    expect(v5.uncertaintyNote).toContain('جَلَّلَ');
    expect(bareUnitIds('unit2-lesson3-bil-ilm')).toEqual(['bil-ilm-verse-6']);
  });

  it('documents «سِرْتُ» as visually verified in «لغتي» verse 6 while keeping explanation/irab blocked pending review', () => {
    const v6 = entryById('pr6-lesson3-lughati-lughati-verse-6-irab');
    // 2026-11-30: image cr-06-05-lughati-page26.png documents kasra (سِرْتُ) but record stays in_review blocked (documenting ≠ approval)
    expect(v6.uncertaintyNote).toContain('توثيق مصدري 2026-11-30');
    expect(v6.uncertaintyNote).toContain('سِرْتُ');
    expect(v6.uncertaintyNote).toContain('in_review');
    expect(v6.uncertaintyNote).toContain('محجوب');
    expect(v6.text).toContain('سِرْتُ');
    expect(v6.text).not.toContain('كَيفَ: اسم استفهام');
    expect(v6.text).toContain('خبر المبتدأ «أنا»');
  });
});

/* ══════════════════════════════════════════════════════════════════════════
   CR-06-01 — the poem's full text was actively searched and not found.
   The negative result is enforced: no document, no unit, no record, no approval.
   ══════════════════════════════════════════════════════════════════════════ */

describe('CR-06-01: the lesson-2 poem was searched and is not in the project', () => {
  const request = PR6_CROP_REQUESTS.find((entry) => entry.id === 'CR-06-01')!;
  const search = request.verification!;

  it('records a completed search with a negative outcome and zero authored records', () => {
    expect(search).toBeDefined();
    expect(search.outcome).toBe('full_text_not_found');
    expect(search.checkedOn).toBe('2026-11-30');
    expect(search.recordsAuthored).toBe(0);
    expect(PR6_CR0601_SOURCE_SEARCH).toEqual(search);
  });

  it('names the audit document and keeps it in the project', () => {
    expect(search.auditRef).toBe('docs/source-audits/lesson2-poem-full-text-search-cr-06-01.md');
    expect(search.auditRef).toBe(PR6_LESSON2_BLOCKED.auditRef);
    expect(CR0601_AUDIT_DOC).toContain('CR-06-01');
    expect(CR0601_AUDIT_DOC).toContain('لم يُعثر على النص الكامل');
    expect(CR0601_AUDIT_DOC).toContain('ص ١٣');
    // The audit must state the consequence, not only the miss.
    expect(CR0601_AUDIT_DOC).toContain('عدد السجلات المؤلفة من هذا البحث: **صفر**');
  });

  it('describes the history check on the FULL history, not on the shallow worktree', () => {
    const history = search.searched.find((item) => item.area.includes('git'))!;
    expect(history).toBeDefined();
    // The worktree was a shallow clone: the claim must be built on the unshallowed history.
    expect(history.findings).toContain('ضحلة');
    expect(history.findings).toContain('--unshallow');
    expect(history.findings).toContain('التاريخ الكامل');
    expect(history.findings).not.toContain('التزام واحد');
    // … and the audit document must record both the caveat and the re-check.
    expect(CR0601_AUDIT_DOC).toContain('Shallow');
    expect(CR0601_AUDIT_DOC).toContain('٢-أ');
    expect(CR0601_AUDIT_DOC).toContain('git fetch --unshallow origin');
    expect(CR0601_AUDIT_DOC).toContain('١٢٧');
    // The conclusion still holds: still no book image, still zero records.
    expect(search.outcome).toBe('full_text_not_found');
    expect(search.recordsAuthored).toBe(0);
  });

  it('lists every searched area with a finding, and separates attested facts from invention', () => {
    expect(search.searched.length).toBeGreaterThanOrEqual(6);
    for (const item of search.searched) {
      expect(item.area.trim().length).toBeGreaterThan(3);
      expect(item.findings.trim().length).toBeGreaterThan(20);
    }
    expect(search.searched.map((item) => item.area).join(' ')).toContain('source-locks');
    expect(search.searched.map((item) => item.area).join(' ')).toContain('git');
    expect(search.attested.length).toBeGreaterThanOrEqual(4);
    expect(search.attested.join(' ')).toContain('صالح هواري');
    expect(search.whyNotSufficient.length).toBeGreaterThan(80);
    // The two renderings of the refrain are the reason fragments cannot be adopted.
    expect(search.whyNotSufficient).toContain('فالحكمة تنضج');
    expect(search.whyNotSufficient).toContain('الحكمة لا تنضج إلا');
  });

  it('keeps each completed search attached to its matching request', () => {
    const withSearch = PR6_CROP_REQUESTS.filter((entry) => entry.verification);
    expect(withSearch.map((entry) => entry.id)).toEqual([
      'CR-06-01', 'CR-06-02', 'CR-06-03', 'CR-06-04', 'CR-06-05',
    ]);
    for (const other of PR6_CROP_REQUESTS.filter(
      (entry) => !['CR-06-01', 'CR-06-02', 'CR-06-03', 'CR-06-04', 'CR-06-05'].includes(entry.id),
    )) {
      expect(other.verification).toBeUndefined();
    }
  });

  it('authored nothing from the search: no lesson-2 document, unit or addition', () => {
    expect(PR6_DOCUMENTS.filter((document) => document.lessonId === 'lesson2')).toEqual([]);
    expect(PR6_GROUPS.map((group) => group.document.lessonId)).not.toContain('lesson2');
    expect(pr6AdditionsFor('lesson2')).toEqual([]);
    expect(readingGroupsForLesson('lesson2')).toEqual([]);
    expect(PR6_LESSON2_BLOCKED.document).toBeNull();
    expect(PR6_LESSON2_BLOCKED.recordsAuthored).toBe(0);
    expect(PR6_LESSON2_BLOCKED.searchOutcome).toBe('full_text_not_found');
    // No record may smuggle the poem's title or its quoted fragments into the corpus.
    for (const entry of PR6_ADDITIONS) {
      expect(entry.sourceText).not.toContain('بالرأي والرأي الآخر');
      expect(entry.text).not.toContain('بالرأي والرأي الآخر');
      expect(entry.sourceText).not.toContain('تنضج');
      expect(entry.text).not.toContain('الحكمة لا تنضج إلا');
    }
  });

  it('leaves the corpus and the review states exactly as they were', () => {
    expect(PR6_ADDITIONS).toHaveLength(74);
    // Nothing was authored or approved for lesson 2; the only approvals in the
    // registry are the owner's «لغتي» verses 1–5 entries (D1), unrelated to this search.
    expect(pr6AdditionsFor('lesson2')).toEqual([]);
    expect(approvedEntries().every((entry) => entry.documentId === APPROVED_DOCUMENT_ID)).toBe(true);
    expect(Object.keys(PR6_APPROVALS)).toHaveLength(10);
    expect(PR6_CROP_REQUESTS).toHaveLength(5);
    expect(request.blocked).toEqual([]);
    expect(PR6_LESSON2_BLOCKED.requestId).toBe('CR-06-01');
  });
});
