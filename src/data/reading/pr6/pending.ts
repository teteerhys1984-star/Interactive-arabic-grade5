/**
 * PR6 — declared pending items and the exact crops they need.
 *
 * Rule applied here: an item that cannot be verified from the available source
 * is left pending with its reason, and it never blocks the parts that are sound.
 * No wording is guessed and no crop is described as «received».
 *
 * Every request names lesson, page, position, why it is needed and which part of
 * the page must be photographed, so the owner can shoot it without re-uploading
 * the book.
 *
 * ── PR6.1: these requests are ENFORCED, not documented ──────────────────────
 * Each request carries `blocked` selectors: the exact (document, unit, kind)
 * records whose approval depends on that crop. `data/reading/blocking.ts` turns
 * them into a lookup, and `studentReadingAnnotations` refuses to reveal a blocked
 * record even when its review state is `approved`. Writing an id into
 * `PR6_APPROVALS` therefore cannot bypass an awaited crop; only removing the
 * request after the crop is reviewed can, and that is a deliberate data change.
 *
 * ── CR-06-01: a documented search with a negative result ────────────────────
 * A request may also carry `verification`: the record of an actual search of the
 * project's files, source registry and attachments for the missing text, with the
 * outcome and the audit document that holds the evidence. A negative outcome is
 * recorded, never repaired by composing fragments or by adopting an external
 * text: the request stays open and no record is authored on its behalf.
 */

export type CropKind =
  | 'missing_print_text'
  | 'unresolved_word'
  | 'unverified_diacritics'
  | 'transcription_not_in_lock';

export type AdditionKind = 'explanation' | 'irab';

/** Machine-checked statement of which records a crop holds back. */
export interface BlockedSelector {
  readonly documentId: string;
  /** Unit ids of the document (as built from the lesson's source block). */
  readonly units: readonly string[];
  readonly kinds: readonly AdditionKind[];
}

export type CropSearchOutcome = 'full_text_found' | 'full_text_not_found';

/** One place that was actually searched, and what it did or did not yield. */
export interface SearchedArea {
  readonly area: string;
  readonly findings: string;
}

/**
 * Result of a search for a printed text that the project does not hold.
 *
 * This record exists so the gap is auditable: it names the audit document, lists
 * every searched area with its finding, separates what is attested from what would
 * have to be invented, and states how many reading records were authored as a
 * result. `recordsAuthored: 0` with `full_text_not_found` is the honest pairing.
 */
export interface CropSourceSearch {
  /** ISO date of the completed search round. */
  readonly checkedOn: string;
  /** The audit document recording the search and its evidence. */
  readonly auditRef: string;
  readonly outcome: CropSearchOutcome;
  /** Reading records authored from this search. Zero when the text was not found. */
  readonly recordsAuthored: number;
  readonly searched: readonly SearchedArea[];
  /** Facts about the text that the project does attest, verbatim where quoted. */
  readonly attested: readonly string[];
  /** Why the attested material cannot stand in for the missing text. */
  readonly whyNotSufficient: string;
}

export interface CropRequest {
  readonly id: string;
  readonly lessonId: string;
  readonly page: number;
  /** Printed position on the page. */
  readonly position: string;
  /** Which part of the page to photograph. */
  readonly part: string;
  /** Why the crop is required. */
  readonly reason: string;
  readonly kind: CropKind;
  /** Human-readable summary of what stays blocked until the crop arrives. */
  readonly blocks: string;
  /**
   * Records the gate must withhold while the crop is awaited.
   * Empty only where no record exists yet (a whole text that is still missing).
   */
  readonly blocked: readonly BlockedSelector[];
  /** Present when the project has been searched for the missing printed text. */
  readonly verification?: CropSourceSearch;
}

/**
 * CR-06-01 — search record for the full poem of lesson 2 (p. 13).
 *
 * The search was run across the source lock, the attachment set, the repository
 * history (re-checked on the FULL history after the worktree turned out to be a
 * shallow clone), the lesson data, the assessment texts, the PR6 corpus and the PR6
 * documentation. None of them holds the verses, so `recordsAuthored` is zero and
 * nothing was authored for the poem. Details and evidence:
 * `docs/source-audits/lesson2-poem-full-text-search-cr-06-01.md`.
 */
export const PR6_CR0601_SOURCE_SEARCH: CropSourceSearch = {
  checkedOn: '2026-11-30',
  auditRef: 'docs/source-audits/lesson2-poem-full-text-search-cr-06-01.md',
  outcome: 'full_text_not_found',
  recordsAuthored: 0,
  searched: [
    {
      area: 'قفل المصدر docs/source-locks/lesson-02-bil-rayi-wal-rayi-al-akhar.md',
      findings:
        'يسجّل هوية النص (العنوان، الشاعر، ص١٣) وبنية المقاطع الثلاثة ومعجم الكلمات و٥٣ سجلاً، ويُحيل ص١٣ إلى المرفق `image-2.png`؛ لكنه لا ينسخ بيتاً واحداً ولا شطراً، ولا يذكر عدد الأبيات.',
    },
    {
      area: 'المرفقات: docs/redesign/preview/** وpublic/** وقائمة ملفات المستودع',
      findings:
        '١٧ صورة PNG في المستودع كلها لقطات واجهة من PR-03 وPR-17 وPR-18، و`public/` لا يحوي إلا `favicon.svg`؛ فلا صورة للصفحة ١٣ ولا قصّة لها ولا ملف صوتي أو PDF أو أرشيف.',
    },
    {
      area: 'تاريخ المستودع الكامل: git rev-list --all --objects',
      findings:
        'نسخة العمل كانت ضحلة (`.git/shallow`، والتزامان ظاهران)؛ فجُلبت السلسلة الكاملة (`git fetch --unshallow`) ثم كل المراجع المتاحة، وأُعيد الفحص: ١٢٧ التزاماً على main و١٢٩ عبر المراجع، ولا كائن صورة كتاب ولا `image-*.png` في التاريخ الكامل، لا في الحاضر ولا في المحذوف.',
    },
    {
      area: 'بيانات الدرس: src/data/lesson2/{content,activities,sourceMeta,teacherGuide,lessonTest,sourceAudit}.ts',
      findings:
        'تعرض الهوية والمعجم وبنية المقاطع وتوجيهات القراءة، وتعلن الفجوة `LOCKED_SOURCE_GAPS.poemFullText` في `l2-s2` وفي السجلات L2-13-01…03؛ ولا وحدة نصية لبيت كامل في أي ملف منها.',
    },
    {
      area: 'نصوص التقويم: src/data/unit1/unitTest.ts وsrc/data/lesson2/lessonTest.ts',
      findings:
        'تثبت اسم الشاعر وبنية المقاطع الثلاثة (u1-t-16، u1-t-32) وتعيد استعمال مقتطف واحد داخل سؤال فهم (l2-t-20)؛ فهي بيانات عن النص لا نصٌّ متصل.',
    },
    {
      area: 'متن PR6: src/data/reading/pr6/',
      findings:
        'لا مستند قراءة للدرس الثاني في `src/data/reading/documents/`، ولا إضافة واحدة له، و`CR-06-01` هو الطلب الوحيد الذي لا يحجب أي سجل (`blocked: []`).',
    },
    {
      area: 'الوثائق: docs/redesign/pr-06-*.md · phase-1-diagnosis-and-concept.md · docs/coverage/unit-1-coverage-report.md',
      findings:
        'تعلن الثلاث فجوة النص صراحةً وتصفها بأنها غير قابلة للتجميع؛ ولا تنقل أي منها أبياتاً يمكن اعتمادها.',
    },
  ],
  attested: [
    'العنوان: «بالرأي والرأي الآخر»، والشاعر: صالح هواري، والصفحة: ١٣.',
    'بنية النص: ثلاثة مقاطع تفصل بينها علامات نجوم وردية.',
    'معجم ص١٣ (ثلاثة مداخل): تتصفّى = تنتقي؛ الحكمة = اعتماد العقل والعلم بحقائق الأمور؛ تاج محبتنا = عشقنا.',
    'شذرة في نص الفهم القرائي: «فالحكمة تنضج بالرأي والرأي الآخر» (l2-a-11، ومثلها في مثير l2-t-20).',
    'شذرة أخرى لازمة النص كما يصوغها سؤال الفهم القرائي: «الحكمة لا تنضج إلا بالرأي والرأي الآخر» (l2-a-16).',
    'تركيب «أرفع صوتي» موضعُ سؤال (l2-a-12)، و«تاج محبتنا» مدخل معجمي.',
    'للنص أبيات مرقّمة: سؤال l2-a-14 يطلب رقم البيت، وl2-a-16 يطلب تعليل تكرار العبارة.',
  ],
  whyNotSufficient:
    'الشذرتان المنسوبتان إلى اللازمة نفسها غير متطابقتين لفظاً («فالحكمة تنضج…» و«الحكمة لا تنضج إلا…»)، فإحداهما على الأقل صياغة منصة لا نقل حرفي، ولا يصح اعتماد أيٍّهما نصاً؛ وعدد الأبيات غير معلن، وتوزيعها على المقاطع غير معروف، ولا شطر كامل مضبوط بالحركات، والإعراب يتوقف على الحركة. فبناء مستند من هذه الشذرات يستلزم اختراع وحدات وترتيب، وهو ما تمنعه قواعد النزاهة.',
};

export const PR6_CROP_REQUESTS: readonly CropRequest[] = [
  {
    id: 'CR-06-01',
    lessonId: 'lesson2',
    page: 13,
    position: 'النص الشعري كاملًا (المقاطع الثلاثة: البيت الأول إلى آخر بيت قبل صفحة ١٤)',
    part: 'صورة كاملة لص١٣ بخط واضح، ثم ثلاث قصّات مطابقة لعرض الصفحة: مقطع ١، مقطع ٢، مقطع ٣',
    reason:
      'قفل المصدر يسجّل نصّ القصيدة فجوةً معلنة (`LOCKED_SOURCE_GAPS.poemFullText`): المطبوع منه في بيانات الدرس العنوانُ واسم الشاعر وبنية المقاطع فقط، دون الأبيات. وقد جرى بحث موثَّق في ملفات المشروع وسجل المصادر والمرفقات (٢٠٢٦-١١-٣٠) فلم يُعثر على النص الكامل.',
    kind: 'missing_print_text',
    blocks: 'شرح أبيات «بالرأي والرأي الآخر» وإعرابها، ومجموعتها في المرجع المركزي، وبالتالي كل عمل PR6 على الدرس الثاني.',
    // No document exists for lesson 2, so there is no record to hold back yet.
    // The request blocks the *creation* of that corpus, which the tests assert.
    blocked: [],
    verification: PR6_CR0601_SOURCE_SEARCH,
  },
  {
    id: 'CR-06-02',
    lessonId: 'unit2-lesson3',
    page: 62,
    position: 'البيت السادس، الشطر الأول: الكلمة الأخيرة بعد «لُغَةُ الضّادِ»',
    part: 'قصّة مكبّرة ٤٠٠٪ أو أعلى للكلمة وحدها مع السطر الذي يسبقها والتي تليها',
    reason:
      'قفل المصدر يعلن أن الكلمة الأخيرة تُظهر «شَدّةً ونقطاً ملتبسة»، ولم تُثبَت بعد تكبير ١٢٠٠٪ ومطابقة OCR، فوسمها الدرس بموضع غير محسوم.',
    kind: 'unresolved_word',
    blocks: 'شرح البيت السادس وإعرابه، واكتمال إعراب القصيدة كلها (خمسة أبيات من ستة حتى وصول القصّة).',
    blocked: [{ documentId: 'unit2-lesson3-bil-ilm', units: ['bil-ilm-verse-6'], kinds: ['explanation', 'irab'] }],
  },
  {
    id: 'CR-06-03',
    lessonId: 'unit2-lesson3',
    page: 62,
    position: 'الأبيات ١–٥ كاملة (الشطران)',
    part: 'خمس قصّات، قصّة لكل بيت، بدقة عالية تُظهر الحركات على كل حرف',
    reason:
      'قفل المصدر §٥ يعلن أن الأبيات الأخرى ص٦٢ (خارج البيت السادس) تحتاج قصّات عالية الدقة لتأكيد الحركات حرفًا بحرف.',
    kind: 'unverified_diacritics',
    blocks: 'اعتماد شرح الأبيات ١–٥ وإعرابها (المؤلف الآن)؛ فالإعراب يتوقّف على الحركة، والشرح يقتبس اللفظ نفسه.',
    blocked: [{
      documentId: 'unit2-lesson3-bil-ilm',
      units: ['bil-ilm-verse-1', 'bil-ilm-verse-2', 'bil-ilm-verse-3', 'bil-ilm-verse-4', 'bil-ilm-verse-5'],
      kinds: ['explanation', 'irab'],
    }],
  },
  {
    id: 'CR-06-04',
    lessonId: 'unit3-lesson1',
    page: 74,
    position: 'القصيدة كاملة: ثمانية أبيات بشطريها',
    part: 'صورة كاملة لص٧٤، ثم أربع قصّات: بيت ١–٢، بيت ٣–٤، بيت ٥–٦، بيت ٧–٨',
    reason:
      'قفل المصدر لا ينسخ نصّ القصيدة إطلاقًا (يسجّل العنوان والشاعر وعدد الأنشطة والفجوات فقط) مع أن `sourceMeta` يدّعي أن النصّ منسوخ فيه. فالنصّ المتاح هو نصّ بيانات الدرس، ولم يُتحقَّق منه بصريًا.',
    kind: 'transcription_not_in_lock',
    blocks: 'اعتماد شرح الأبيات الثمانية وإعرابها؛ المحتوى مؤلَّف لكن مصدر نصّه غير موثَّق في القفل.',
    blocked: [{
      documentId: 'unit3-lesson1-ulama',
      units: [
        'ulama-verse-1', 'ulama-verse-2', 'ulama-verse-3', 'ulama-verse-4',
        'ulama-verse-5', 'ulama-verse-6', 'ulama-verse-7', 'ulama-verse-8',
      ],
      kinds: ['explanation', 'irab'],
    }],
  },
  {
    id: 'CR-06-05',
    lessonId: 'lesson3',
    page: 26,
    position: 'البيت السادس، أول الشطر: «أَنا كَيفَ سَرتُ...»',
    part: 'قصّة مكبّرة للكلمتين «كَيفَ سَرتُ» تُظهر حركة فاء الفعل وحركة ما قبلها',
    reason:
      'حركة فاء «سَرتُ» غير مثبَتة في القفل (تُحتمل «سِرْتُ»)، والقفل ينسخ الرسم لا الضبط، فلم تُبنَ قراءة ولا إعراب على حركة غير مؤكدة.',
    kind: 'unverified_diacritics',
    blocks: 'اعتماد شرح البيت السادس وإعرابه من «لُغَتي» — أما الأبيات ١–٥ فلا تتوقّف على هذه القصّة.',
    blocked: [{ documentId: 'lesson3-lughati', units: ['lughati-verse-6'], kinds: ['explanation', 'irab'] }],
  },
];

/** True when a document/unit is blocked by a PR6 pending item. */
export function pendingForLesson(lessonId: string): readonly CropRequest[] {
  return PR6_CROP_REQUESTS.filter((request) => request.lessonId === lessonId);
}

/**
 * Lesson 2 is the only main reading text for which PR6 authored NOTHING:
 * its poem has no printed wording in the project, so there is no unit to attach
 * an explanation or a parse to. This is recorded here so the gap is a declared
 * item, not a silent omission.
 */
export const PR6_LESSON2_BLOCKED = {
  lessonId: 'lesson2',
  page: 13,
  document: null,
  reason:
    'لا وحدات نصية مطبوعة للقصيدة في بيانات الدرس (فجوة مصدر معلنة)، فلا يمكن إنشاء مستند قراءة ولا إضافة واحدة دون اختراع نص. وقد أُنجز البحث الموثَّق (٢٠٢٦-١١-٣٠) على ملفات المشروع وسجل المصادر والمرفقات ونتيجته سلبية: النص الكامل غير موجود في أي مصدر معتمد داخل المشروع.',
  requestId: 'CR-06-01',
  /** The audit document that records the search and its evidence. */
  auditRef: 'docs/source-audits/lesson2-poem-full-text-search-cr-06-01.md',
  /** Reading records authored for the poem while its text is missing. */
  recordsAuthored: 0,
  /** Search outcome: the whole text was not found, so nothing was invented. */
  searchOutcome: 'full_text_not_found',
} as const;
