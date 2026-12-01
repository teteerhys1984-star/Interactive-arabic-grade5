import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ReadingExperience, splitHemistichs } from '../components/curriculum/reading/ReadingExperience';
import { Unit2Lesson1StepRenderer } from '../components/curriculum/Unit2Lesson1StepRenderer';
import { Unit2Lesson2StepRenderer } from '../components/curriculum/Unit2Lesson2StepRenderer';
import { Unit2Lesson3StepRenderer } from '../components/curriculum/Unit2Lesson3StepRenderer';
import { Unit3Lesson1StepRenderer } from '../components/curriculum/Unit3Lesson1StepRenderer';
import { hasUnresolvedPosition } from '../components/curriculum/unresolvedMarker';
import { PR6_DOCUMENTS } from '../data/reading/pr6';
import { ReadingAddition, ReadingDocument } from '../data/reading/model';
import { DHAKAA_READING } from '../data/reading/documents/dhakaa';
import { MUKHTARI_READING } from '../data/reading/documents/mukhtari';
import { getLessonById } from '../data/curriculumRegistry';
import { U2L3_POEM, U2L3_STEPS } from '../data/unit2Lesson3/content';
import { U3L1_POEM, U3L1_STEPS } from '../data/unit3Lesson1/content';
import readingCss from '../components/curriculum/reading/reading.css?raw';
import u2l3Css from '../components/curriculum/unit2Lesson3.css?raw';
import u3l1Css from '../components/curriculum/unit3Lesson1.css?raw';

/**
 * Poetry display — owner decision 2026-12-01: the two-hemistich layout is the
 * general rule for every poem in the platform, and never touches prose.
 *
 * What this file proves, for every poem that exists today and any added later:
 *  1. every document classified `kind: 'poem'` prints each of its units as two
 *     facing hemistichs — in reader mode (the text itself) and in annotations
 *     mode (the quoted verse above its explanation);
 *  2. the split is lossless: joining the two halves reproduces the stored unit
 *     text exactly, so `sourceText` matching, explanations and parses are unaffected;
 *  3. every document classified `kind: 'prose'` is printed as one unsplit text;
 *  4. the two poems printed by their own lesson renderers (p. 62 and p. 74) also
 *     carry the two-hemistich markup, and the prose lessons' reading steps carry none;
 *  5. the three stylesheets implement the same contract: two columns on wide
 *     screens, one hemistich per row at ≤700px.
 */

afterEach(cleanup);

const poems = PR6_DOCUMENTS.filter((document) => document.kind === 'poem');
const prose = PR6_DOCUMENTS.filter((document) => document.kind === 'prose');

const stepOf = (lessonId: string, stepId: string) => {
  const lesson = getLessonById(lessonId)?.lesson;
  const step = lesson?.steps.find((row) => row.id === stepId);
  if (!step) throw new Error(`missing step ${lessonId}/${stepId}`);
  return step;
};

/** A synthetic approved explanation per unit, on a cloned document id, so crop blocks and the real registry never interfere with a layout test. */
const quotedCopy = (document: ReadingDocument) => {
  const clone: ReadingDocument = { ...document, id: `${document.id}-layout` };
  const additions: ReadingAddition[] = document.units.map((unit) => ({
    id: `layout-${clone.id}-${unit.id}`,
    documentId: clone.id,
    unitId: unit.id,
    sourceText: unit.text,
    kind: 'explanation' as const,
    text: 'شرحٌ تجريبيٌّ لاختبار التخطيط فقط.',
    sourceRef: 'test/poem-layout',
    review: { status: 'approved' as const, reviewer: 'test', date: '2026-01-01', reference: 'test/poem-layout', disclosure: 'safe' as const },
  }));
  return { clone, additions };
};

/** The halves a `.reading-poem-line` element prints, in reading order. */
const printedHalves = (line: Element): [string, string] => [
  line.querySelector('.reading-poem-right')!.textContent!,
  line.querySelector('.reading-poem-left')!.textContent!,
];

describe('Every poem in the platform prints its verses as two facing hemistichs', () => {
  it('finds the three classified poems and the two prose documents', () => {
    expect(poems.map((document) => document.id)).toEqual([
      'lesson3-lughati', 'unit3-lesson1-ulama', 'unit2-lesson3-bil-ilm',
    ]);
    expect(prose.map((document) => document.id)).toEqual(['unit2-lesson1-mukhtari', 'unit2-lesson2-dhakaa']);
  });

  it('splits every poem unit losslessly: the two halves re-join into the stored text, diacritics included', () => {
    for (const document of poems) {
      for (const unit of document.units) {
        const halves = splitHemistichs(unit.text);
        expect(halves, `${document.id}/${unit.id}`).not.toBeNull();
        expect(halves![0].trim().length).toBeGreaterThan(0);
        expect(halves![1].trim().length).toBeGreaterThan(0);
        expect(halves!.join(' / '), `${document.id}/${unit.id}`).toBe(unit.text);
      }
    }
  });

  it('reader mode: one two-hemistich line per unit for every poem, in order', () => {
    for (const document of poems) {
      cleanup();
      const { container } = render(<ReadingExperience document={document} additions={[]} />);
      const lines = [...container.querySelectorAll('.reading-poem-line')];
      expect(lines, document.id).toHaveLength(document.units.length);
      lines.forEach((line, index) => {
        expect([...line.children].map((child) => child.className)).toEqual(['reading-poem-right', 'reading-poem-left']);
        expect(printedHalves(line).join(' / ')).toBe(document.units[index].text);
      });
      // The verse is no longer one text node: the split is what the layout is.
      expect(screen.queryByText(document.units[0].text)).not.toBeInTheDocument();
    }
  });

  it('annotations mode (شرح الأبيات): every quoted verse is two facing hemistichs too', () => {
    for (const document of poems) {
      cleanup();
      const { clone, additions } = quotedCopy(document);
      const { container } = render(<ReadingExperience mode="annotations" document={clone} additions={additions} />);
      const quotations = [...container.querySelectorAll('.reading-quotation')];
      expect(quotations, document.id).toHaveLength(document.units.length);
      quotations.forEach((quotation, index) => {
        const line = quotation.querySelector('.reading-poem-line');
        expect(line, `${document.id}/${document.units[index].id}`).not.toBeNull();
        expect(printedHalves(line!).join(' / ')).toBe(document.units[index].text);
      });
    }
  });
});

describe('Prose is never split', () => {
  it('reader mode: every prose unit stays one unsplit text node, and no poem-line markup appears', () => {
    for (const document of prose) {
      cleanup();
      const { container } = render(<ReadingExperience document={document} additions={[]} />);
      expect(container.querySelector('.reading-poem-line')).toBeNull();
      expect(container.querySelector('.reading-poem')).toBeNull();
      for (const unit of document.units) expect(screen.getByText(unit.text), unit.id).toBeInTheDocument();
      for (const unit of document.units) expect(splitHemistichs(unit.text), `${document.id}/${unit.id} is prose`).toBeNull();
    }
  });

  it('annotations mode: a prose quotation stays one text node', () => {
    for (const document of prose) {
      cleanup();
      const { clone, additions } = quotedCopy(document);
      const { container } = render(<ReadingExperience mode="annotations" document={clone} additions={additions} />);
      expect(container.querySelector('.reading-poem-line')).toBeNull();
      for (const unit of document.units) {
        expect(screen.getByText(unit.text), `${document.id}/${unit.id}`).toBeInTheDocument();
      }
    }
  });

  it('the prose lessons’ reading steps carry no poem markup at all', () => {
    cleanup();
    const u2l1 = render(<Unit2Lesson1StepRenderer step={stepOf('unit2-lesson1', MUKHTARI_READING.stepId)} />);
    expect(u2l1.container.querySelector('.reading-poem-line, .u2l3-poem-line, .u3l1-poem-line')).toBeNull();
    expect(screen.getByText(MUKHTARI_READING.units[0].text)).toBeInTheDocument();
    cleanup();
    const u2l2 = render(<Unit2Lesson2StepRenderer step={stepOf('unit2-lesson2', DHAKAA_READING.stepId)} />);
    expect(u2l2.container.querySelector('.reading-poem-line, .u2l3-poem-line, .u3l1-poem-line')).toBeNull();
    // That renderer prints the section marker «-١-» as its own element (pre-existing markup),
    // so the paragraph is asserted on the rendered text, marker excluded.
    const norm = (value: string) => value.replace(/\s+/gu, ' ');
    const paragraph = DHAKAA_READING.units[0].text.replace(/^-١-\s*/u, '');
    expect(norm(u2l2.container.textContent ?? '')).toContain(norm(paragraph));
  });
});

describe('The two poems printed by their own lesson renderers carry the two-hemistich markup', () => {
  it('بِالْعِلْمِ تَرْقَى (ص٦٢): every stanza is one line with a right and a left half, verbatim', () => {
    const { container } = render(<Unit2Lesson3StepRenderer step={U2L3_STEPS.find((step) => step.id === 'u2l3-s2')!} />);
    const lines = [...container.querySelectorAll('.u2l3-poem-line')];
    expect(lines).toHaveLength(U2L3_POEM.stanzas.length);
    lines.forEach((line, index) => {
      const stanza = U2L3_POEM.stanzas[index];
      expect(line.querySelector('.u2l3-poem-left')!.textContent).toBe(stanza.left);
      const right = line.querySelector('.u2l3-poem-right')!;
      if (hasUnresolvedPosition(stanza.right)) {
        // The unsettled word is a labelled chip, never dropped (PR #48); its settled part stays verbatim.
        expect(right.querySelector('[role="note"]')).not.toBeNull();
        expect(right.textContent).toContain('لُغَةُ الضّادِ');
      } else {
        expect(right.textContent).toBe(stanza.right);
      }
    });
  });

  it('العُلَماءُ الصِّغارُ (ص٧٤): every stanza is one line with a right and a left half, verbatim', () => {
    const { container } = render(<Unit3Lesson1StepRenderer step={U3L1_STEPS.find((step) => step.id === 'u3l1-s2')!} />);
    const lines = [...container.querySelectorAll('.u3l1-poem-line')];
    expect(lines).toHaveLength(U3L1_POEM.stanzas.length);
    lines.forEach((line, index) => {
      const stanza = U3L1_POEM.stanzas[index];
      expect(line.querySelector('.u3l1-poem-right')!.textContent).toBe(stanza.right);
      expect(line.querySelector('.u3l1-poem-left')!.textContent).toBe(stanza.left);
    });
  });
});

describe('Stylesheet contract: two facing columns on wide screens, one hemistich per row at ≤700px', () => {
  const twoColumns = (css: string, cls: string) =>
    new RegExp(`\\.${cls}\\s*\\{[^}]*grid-template-columns:\\s*1fr 1fr;`, 'u').test(css);
  const oneColumnOnMobile = (css: string, cls: string) =>
    [...css.matchAll(/@media \(max-width: 700px\)\s*\{([\s\S]*?)\n\}/gu)]
      .some((match) => new RegExp(`\\.${cls}\\s*\\{[^}]*grid-template-columns:\\s*1fr;`, 'u').test(match[1]));

  it.each([
    ['reading.css (لغتي reader + every poem quotation)', readingCss, 'reading-poem-line'],
    ['unit2Lesson3.css (ص٦٢)', u2l3Css, 'u2l3-poem-line'],
    ['unit3Lesson1.css (ص٧٤)', u3l1Css, 'u3l1-poem-line'],
  ])('%s', (_label, css, cls) => {
    expect(twoColumns(css, cls)).toBe(true);
    expect(oneColumnOnMobile(css, cls)).toBe(true);
    // The second half is visually separated on mobile by a start border, not by color alone.
    const mobile = [...css.matchAll(/@media \(max-width: 700px\)\s*\{([\s\S]*?)\n\}/gu)].map((match) => match[1]).join('\n');
    expect(mobile).toMatch(new RegExp(`\\.${cls.replace('-line', '-left')}\\s*\\{[^}]*border-inline-start:`, 'u'));
  });
});
