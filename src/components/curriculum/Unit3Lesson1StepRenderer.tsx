import React from 'react';
import { LessonStep } from '../../types/curriculum';
import { SourceBadge } from '../common/SourceBadge';
import { AnswerReveal } from '../common/AnswerReveal';
import { resolveAnswerReveal } from '../common/answerDisclosure';
import { ArabicNumber } from '../common/BiDi';
import {
  U3L1_ACTIVITY_BY_ID,
  U3L1Activity,
  U3L1Interaction,
} from '../../data/unit3Lesson1/activities';
import { U3L1Block, U3L1_POEM, U3L1_STEP_CONTENT } from '../../data/unit3Lesson1/content';
import { U3L1_LISTENING_AUDIO_GAP, U3L1_LOCKED_SOURCE_NOTES } from '../../data/unit3Lesson1/sourceMeta';
import { clearDraft, readDraft, writeDraft } from '../../utils/draftStorage';
import { isStudentBlockVisible } from './studentVisibility';
import { ReadingExperience } from './reading/ReadingExperience';
import { ReadingIrabLink } from './reading/ReadingIrabLink';
import { ULAMA_SIGHAR_READING } from '../../data/reading/documents/ulamaSighar';
import { ULAMA_PR6_ADDITIONS } from '../../data/reading/pr6/ulamaSighar';
import { u3l1RevealRecord, u3l1GuidanceNotice } from '../../data/unit3Lesson1/guidance';
import './unit3Lesson1.css';

/**
 * Unit 3 Lesson 1 renderer («العُلَماءُ الصِّغار», pp. 73–83).
 *
 * Uses the established LessonShell → LessonFlow → StepRenderer pipeline, the
 * shared SourceBadge / draftStorage / CSS design system, and no new storage
 * or navigation mechanism. Source blocks are labelled «من الكتاب»; platform
 * interface notes are labelled «ملاحظة المنصة» and never attributed to the
 * textbook. There is still NO approved answer key, NO correctness feedback and
 * NO grading widget: the supplied source carries no approved key. What the
 * lesson DOES offer is a platform-authored suggested answer for every activity
 * that can be answered from the printed task and the reproduced book content,
 * surfaced through the shared «أظهر الجواب» path under «إرشادات للإجابة» and
 * followed by an explicit notice that it is not an approved key.
 */
const U3L1_DRAFT_SCOPE = 'unit3lesson1';

// Student-facing summaries are keyed by the unchanged, authoritative source notes.
// Unknown notes fail closed rather than exposing internal audit details.
const STUDENT_SOURCE_NOTES: Record<string, string> = {
  [U3L1_LISTENING_AUDIO_GAP]:
    'التسجيل غير متوفر. الأسئلة الثلاثة معروضة كما طُبعت، ومعها إرشادات مشروطة تساعد على فهم القصيدة المطبوعة ص٧٤، ولا تحسم أسئلة الاستماع ولا تدّعي أنها نصّ التسجيل.',
  [U3L1_LOCKED_SOURCE_NOTES.poemListeningRelation]: 'القصيدة نصّ قراءة فقط؛ لا تُنسب إلى نصّ الاستماع.',
  [U3L1_LOCKED_SOURCE_NOTES.dictationAudio]: 'تسجيل الإملاء غير متوفر. ينفّذ المعلم الإملاء بقراءة النص المطبوع.',
  [U3L1_LOCKED_SOURCE_NOTES.handwritingModels]: 'شاهد أشكال الخط في الكتاب ونفّذها يدويًا على ورقة مسطّرة؛ لا يعرضها خط الحاسوب كما رُسمت.',
  [U3L1_LOCKED_SOURCE_NOTES.printedDate]: 'التاريخ المطبوع يُعرض كما طُبع دون تغيير.',
  [U3L1_LOCKED_SOURCE_NOTES.images]: 'الصور لا تُعاد إنتاجها؛ تُعرض ملاحظة منصة محايدة لما يظهر فيها.',
};

const studentSourceNote = (note: string | undefined): string =>
  (note && STUDENT_SOURCE_NOTES[note]) || 'توجد ملاحظة حول المصدر؛ راجع معلّمك.';

export const Unit3Lesson1StepRenderer: React.FC<{ step: LessonStep }> = ({ step }) => {
  const content = U3L1_STEP_CONTENT[step.id];
  if (!content) {
    return <p className="step-empty-note">لا يوجد محتوى موثق لهذه الخطوة.</p>;
  }
  return (
    <div className="step-renderer lesson2-step-renderer u3l1-step-renderer">
      {content.blocks
        // Student view only (§٦): listening / oral-communication blocks are removed by
        // explicit identifier in `studentVisibility.ts`; the data is untouched.
        .filter((block) => isStudentBlockVisible('unit3-lesson1', step.id, block))
        .map((block, index) => (
          <U3L1BlockView key={`${step.id}-${index}`} block={block} />
        ))}
      {step.id === ULAMA_SIGHAR_READING.stepId && (
        <>
          <ReadingExperience mode="annotations" document={ULAMA_SIGHAR_READING} additions={ULAMA_PR6_ADDITIONS} />
          <ReadingIrabLink document={ULAMA_SIGHAR_READING} additions={ULAMA_PR6_ADDITIONS} />
        </>
      )}
    </div>
  );
};

type SourceBlock = Extract<U3L1Block, { kind: 'source_info' | 'source_sentences' | 'vocab' | 'rule' | 'instruction' | 'source_table' | 'poem' }>;

const SourceSection: React.FC<{ label: string; block: SourceBlock; children: React.ReactNode }> = ({ label, block, children }) => (
  <section className={`l2-source-info ${block.kind === 'source_info' && block.gap ? 'l2-source-gap-panel' : ''}`}>
    <header className="block-source-head">
      <span className={block.kind === 'source_info' && block.gap ? 'source-label-explain' : 'source-label-original'}>{label}</span>
      <SourceBadge source={block.source} />
    </header>
    {'heading' in block && <h3 className="block-heading">{block.heading}</h3>}
    {children}
  </section>
);

const U3L1BlockView: React.FC<{ block: U3L1Block }> = ({ block }) => {
  switch (block.kind) {
    case 'source_info':
      return (
        <SourceSection label={block.gap ? 'ملاحظة المنصة' : 'مادة موثقة من الكتاب'} block={block}>
          <ul className="l2-source-info-list">
            {block.gap
              ? <li>{studentSourceNote(block.source.uncertaintyNote)}</li>
              : block.lines.map((line, index) => <li key={index}>{line}</li>)}
          </ul>
        </SourceSection>
      );
    case 'source_sentences':
      return (
        <SourceSection label="الأمثلة من الكتاب" block={block}>
          <ul className="source-sentence-list">
            {block.sentences.map((sentence, index) => <li key={index}>{sentence}</li>)}
          </ul>
        </SourceSection>
      );
    case 'source_table':
      return (
        <SourceSection label="الجدول من الكتاب" block={block}>
          <div className="teacher-coverage-table-wrap">
            <table className="u3l1-source-table">
              <thead>
                <tr>{block.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr>
              </thead>
              <tbody>
                <tr>{block.columns.map((_, index) => <td key={index} aria-label="خانة فارغة في الكتاب">&nbsp;</td>)}</tr>
              </tbody>
            </table>
          </div>
        </SourceSection>
      );
    case 'poem':
      return (
        <SourceSection label="النص الأصلي من الكتاب" block={block}>
          <div className="u3l1-poem">
            {block.stanzas.map((line, index) => (
              <React.Fragment key={index}>
                <div className="u3l1-poem-line">
                  <span className="u3l1-poem-right">{line.right}</span>
                  <span className="u3l1-poem-left">{line.left}</span>
                </div>
                {index % 2 === 1 && <div className="u3l1-poem-separator" aria-hidden="true">{U3L1_POEM.stanzaSeparator}</div>}
              </React.Fragment>
            ))}
            <p className="u3l1-poem-poet">{block.poet}</p>
          </div>
        </SourceSection>
      );
    case 'vocab':
      return (
        <SourceSection label="معجم الكلمات (من الكتاب)" block={block}>
          <div className="vocab-grid">
            {block.items.map((item) => (
              <article className="vocab-card" key={item.term}>
                <span className="vocab-term">{item.term}</span>
                <span className="vocab-meaning">{item.meaning}</span>
              </article>
            ))}
          </div>
        </SourceSection>
      );
    case 'rule':
      return (
        <SourceSection label="القاعدة / الفائدة (من الكتاب)" block={block}>
          <div className="rule-box">
            {block.lines.map((line, index) => <p key={index}>{line}</p>)}
          </div>
        </SourceSection>
      );
    case 'instruction':
      return (
        <SourceSection label="توجيه من الكتاب" block={block}>
          <p className="instruction-text">{block.text}</p>
        </SourceSection>
      );
    case 'platform_note':
      return (
        <section className="block-explanation l2-platform-explanation">
          <span className="source-label-explain">ملاحظة المنصة</span>
          <h3 className="block-heading">{block.heading}</h3>
          {block.lines.map((line, index) => <p key={index}>{line === U3L1_LOCKED_SOURCE_NOTES.images ? studentSourceNote(line) : line}</p>)}
        </section>
      );
    case 'activity': {
      const activity = U3L1_ACTIVITY_BY_ID[block.activityId];
      return activity ? <U3L1ActivityWidget activity={activity} /> : null;
    }
    default:
      return null;
  }
};

/* ---------------- Source activity widget ---------------- */

const U3L1ActivityWidget: React.FC<{ activity: U3L1Activity }> = ({ activity }) => {
  const [values, setValues] = React.useState<Record<string, string>>(() =>
    readDraft(U3L1_DRAFT_SCOPE, activity.sourceActivityId),
  );
  const [saved, setSaved] = React.useState(false);
  const [saveFailed, setSaveFailed] = React.useState(false);
  const [cleared, setCleared] = React.useState(false);

  const update = (id: string, value: string) => {
    setSaved(false);
    setSaveFailed(false);
    setCleared(false);
    setValues((current) => {
      const next = { ...current, [id]: value };
      writeDraft(U3L1_DRAFT_SCOPE, activity.sourceActivityId, next);
      return next;
    });
  };

  const handleSave = () => {
    const persisted = writeDraft(U3L1_DRAFT_SCOPE, activity.sourceActivityId, values);
    setSaved(persisted);
    setSaveFailed(!persisted);
    setCleared(false);
  };

  /**
   * Shared «أظهر الجواب» path — the SAME resolver and component as every other
   * lesson. `u3l1RevealRecord` only attaches the platform's suggested answer to
   * the activity's own disclosure; it never decides visibility. The eight
   * activities that depend on a missing artifact declare `no_approved_content`,
   * so the resolver returns null for them and no button exists (not even an
   * empty one).
   */
  const revealProps = resolveAnswerReveal(u3l1RevealRecord(activity), 'student');

  const handleReset = () => {
    clearDraft(U3L1_DRAFT_SCOPE, activity.sourceActivityId);
    setValues({});
    setSaved(false);
    setSaveFailed(false);
    setCleared(true);
  };

  return (
    <section
      className={`activity-widget l2-activity-widget ${activity.gapNote ? 'l2-activity-gap' : ''}`}
      aria-label={`نشاط المصدر ${activity.sourceActivityId}`}
    >
      <header className="activity-head l2-activity-head">
        <div>
          {activity.printedNumber !== '—' && <span className="activity-number">نشاط <ArabicNumber value={activity.printedNumber} /></span>}
          <span className="l2-activity-id">{activity.sourceActivityId}</span>
        </div>
        <SourceBadge source={activity.source} compact />
      </header>
      <p className="activity-instruction">{activity.instruction}</p>
      {activity.subparts.length > 0 && (
        <div className="u3l1-printed-parts">
          {activity.subparts.map((part, index) => <p key={index}>{part}</p>)}
        </div>
      )}
      {activity.gapNote && (
        <aside className="l2-gap-notice" role="note">
          <strong>ملاحظة المنصة:</strong> {studentSourceNote(activity.gapNote)}
        </aside>
      )}
      <U3L1InteractionView
        interaction={activity.interaction}
        values={values}
        update={update}
        activityId={activity.id}
      />
      {revealProps && (
        <div className="u3l1-reveal-block">
          <AnswerReveal {...revealProps} />
          <p className="u3l1-guidance-notice" role="note">{u3l1GuidanceNotice(activity.id)}</p>
        </div>
      )}
      <footer className="l2-activity-footer">
        <button type="button" className="btn btn-secondary btn-small" onClick={handleSave}>
          حفظ مسودة إجابتي
        </button>
        <button type="button" className="btn btn-ghost btn-small" onClick={handleReset}>
          مسح مسودتي
        </button>
        {saved && <span className="l2-saved-status" role="status">حُفظت مسودتك في جلسة التصفح الحالية، وتُستعاد عند العودة إلى النشاط خلال الجلسة.</span>}
        {saveFailed && <span className="l2-saved-status" role="alert">تعذّر حفظ المسودة في هذه الجلسة؛ انسخ إجابتك قبل مغادرة الصفحة.</span>}
        {cleared && <span className="l2-saved-status" role="status">مُسحت مسودة هذا النشاط.</span>}
      </footer>
    </section>
  );
};

interface InteractionProps {
  interaction: U3L1Interaction;
  values: Record<string, string>;
  update: (id: string, value: string) => void;
  activityId: string;
}

const DraftTextArea: React.FC<{
  id: string; label: string; value: string; onChange: (value: string) => void; rows?: number;
}> = ({ id, label, value, onChange, rows = 3 }) => (
  <label className="inter-field" htmlFor={id}>
    <span className="inter-label">{label}</span>
    <textarea
      id={id}
      className="inter-textarea"
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="اكتب إجابتك هنا…"
    />
  </label>
);

const U3L1InteractionView: React.FC<InteractionProps> = ({ interaction, values, update, activityId }) => {
  switch (interaction.kind) {
    case 'text_fields':
      return (
        <div className="inter-text-inputs">
          {interaction.fields.map((field) => field.multiline ? (
            <DraftTextArea
              key={field.id}
              id={`${activityId}-${field.id}`}
              label={field.label}
              value={values[field.id] || ''}
              onChange={(value) => update(field.id, value)}
            />
          ) : (
            <label className="inter-field" key={field.id} htmlFor={`${activityId}-${field.id}`}>
              <span className="inter-label">{field.label}</span>
              <input
                id={`${activityId}-${field.id}`}
                className="inter-input"
                type="text"
                value={values[field.id] || ''}
                onChange={(event) => update(field.id, event.target.value)}
                placeholder="اكتب إجابتك هنا"
              />
            </label>
          ))}
        </div>
      );
    case 'write':
      return (
        <DraftTextArea
          id={`${activityId}-write`}
          label={interaction.label || 'مساحة الكتابة (واجهة المنصة)'}
          rows={interaction.rows || 4}
          value={values.write || ''}
          onChange={(value) => update('write', value)}
        />
      );
    case 'choice_groups':
      return (
        <div className="u3l1-choice-groups">
          {interaction.groups.map((group) => (
            <div className="u3l1-choice-group" key={group.id}>
              <p className="inter-label">{group.label}</p>
              <div className="inter-choices u3l1-choices-row">
                {group.choices.map((choice) => {
                  const selected = values[`group-${group.id}`] === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      className={`inter-choice ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => update(`group-${group.id}`, choice.id)}
                    >
                      {choice.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
    case 'matching':
      return (
        <div className="l2-classification-list">
          {interaction.leftItems.map((item) => (
            <label className="l2-classification-row" key={item.id}>
              <span>{item.text}</span>
              <select
                value={values[`match-${item.id}`] || ''}
                onChange={(event) => update(`match-${item.id}`, event.target.value)}
                aria-label={`وصل ${item.text}`}
              >
                <option value="">اختر الوصلة</option>
                {interaction.rightItems.map((right) => (
                  <option key={right.id} value={right.id}>{right.text}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      );
    case 'table_rows':
      return (
        <div className="teacher-coverage-table-wrap">
          <table className="u3l1-work-table">
            <thead>
              <tr>{interaction.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {Array.from({ length: interaction.rows }, (_, rowIndex) => (
                <tr key={rowIndex}>
                  {interaction.columns.map((_, columnIndex) => (
                    <td key={columnIndex}>
                      <input
                        type="text"
                        className="inter-input"
                        aria-label={`صف ${rowIndex + 1}، ${interaction.columns[columnIndex]}`}
                        value={values[`row-${rowIndex}-col-${columnIndex}`] || ''}
                        onChange={(event) => update(`row-${rowIndex}-col-${columnIndex}`, event.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'speak':
      return (
        <div className="l2-speak-panel">
          <p className="inter-speak-note">🗣 أداء شفهي: حضّر كلامك ثم نفّذه أمام زملائك أو معلّمك.</p>
          {interaction.criteria && (
            <ul className="l2-performance-criteria">
              {interaction.criteria.map((criterion, index) => <li key={index}>{criterion}</li>)}
            </ul>
          )}
          <DraftTextArea
            id={`${activityId}-speech`}
            label="مخطط أدائي (مساحة من المنصة)"
            value={values.speech || ''}
            onChange={(value) => update('speech', value)}
          />
        </div>
      );
    case 'handwriting':
      return (
        <div className="l2-handwriting-workspace">
          {interaction.modelDescription && <p className="l2-interaction-instruction">{interaction.modelDescription}</p>}
          {interaction.modelText && <p className="l2-calligraphy-model">{interaction.modelText}</p>}
          <DraftTextArea
            id={`${activityId}-handwriting`}
            label="ملاحظاتك حول التدريب (يُنفّذ الخط يدوياً على ورقة مسطّرة بقلمك)"
            value={values.handwriting || ''}
            onChange={(value) => update('handwriting', value)}
            rows={4}
          />
        </div>
      );
    case 'cards': {
      const count = Math.max(interaction.initialCards, Number(values.cardCount) || 0);
      return (
        <div className="u3l1-cards">
          {Array.from({ length: count }, (_, index) => (
            <label className="inter-field" key={index} htmlFor={`${activityId}-card-${index}`}>
              <span className="inter-label">بطاقة <ArabicNumber value={index + 1} /></span>
              <input
                id={`${activityId}-card-${index}`}
                className="inter-input"
                type="text"
                value={values[`card-${index}`] || ''}
                onChange={(event) => update(`card-${index}`, event.target.value)}
                placeholder="اكتب الكلمة هنا"
              />
            </label>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => update('cardCount', String(count + 1))}
          >
            أضف بطاقة
          </button>
        </div>
      );
    }
    default:
      return null;
  }
};
