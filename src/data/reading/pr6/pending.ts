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
 * project's files, source registry, attachments and (where relevant) public sources
 * for missing text or an unresolved word, with the outcome and audit document that
 * holds the evidence. A negative outcome is recorded, never repaired by composing
 * fragments or adopting unapproved external text: the request stays open and no
 * record is authored on its behalf.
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

export type CropSearchOutcome = 'full_text_found' | 'full_text_not_found' | 'word_not_resolved' | 'diacritics_not_verified' | 'partial_source_conflict';

/** One place that was actually searched, and what it did or did not yield. */
export interface SearchedArea {
  readonly area: string;
  readonly findings: string;
}

/**
 * Result of a search for missing printed text or an unresolved printed word.
 *
 * This record exists so the gap is auditable: it names the audit document, lists
 * every searched area with its finding, separates what is attested from what would
 * have to be invented, and states how many reading records were authored as a
 * result. Negative outcomes such as `full_text_not_found` and `word_not_resolved`
 * must pair with `recordsAuthored: 0`.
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


/**
 * CR-06-02 — searched for an authoritative reading of the unresolved word in
 * verse 6 (p. 62). Public educational videos contain conflicting transcriptions;
 * none is an owner-approved source, and no page image or trusted copy was found.
 * The word remains unresolved and no explanation or parse is authored.
 */
export const PR6_CR0602_SOURCE_SEARCH: CropSourceSearch = {
  checkedOn: '2026-11-30',
  auditRef: 'docs/source-audits/unit2-lesson3-verse6-word-search-cr-06-02.md',
  outcome: 'word_not_resolved',
  recordsAuthored: 0,
  searched: [
    {
      area: 'مرفقات جلسة العمل ومجلد الرفع `/tmp/arena-coding-uploads/`',
      findings:
        'مجلد الرفع غير موجود في بيئة العمل الحالية، ولم تتوفر صورة الصفحة ٦٢ أو الملفات الأصلية image-1.png…image-12.png للمعاينة المباشرة.',
    },
    {
      area: "نظام الملفات المتاح: `find / -xdev -iname 'image-*.png'`",
      findings:
        'لم يُعثر على صورة مطابقة في نظام الملفات المتاح؛ لذلك تعذّرت إعادة قراءة قصّة image-10.png مكبّرة في هذه الجولة.',
    },
    {
      area: 'تاريخ Git الكامل وكل المراجع المتاحة (١٣١ التزاماً، بما فيها refs/pull/*/head)',
      findings:
        'بعد جلب التاريخ الكامل ومراجع PR، لا توجد صور كتاب في كائنات Git سوى صور معاينة الواجهة، ولم يظهر أي نص بديل أو قراءة أخرى للبيت السادس في blobs المشروع.',
    },
    {
      area: 'القفل وسجل الدرس وبيانات القراءة: `docs/source-locks/unit2-lesson-03-bil-ilmi-tarqa.md` و`src/data/unit2Lesson3/` و`src/data/reading/pr6/`',
      findings:
        'القفل يصرّح بالتباس الشدة والنقط حتى تكبير ١٢٠٠٪ وOCR؛ بيانات الدرس تضع [موضع غير محسوم بصرياً]، وبيانات PR6 لا تحتوي شرحاً أو إعراباً للبيت السادس.',
    },
    {
      area: 'مواد تعليمية عامة على الويب: فيديو «بالعلم نرقى الصف الخامس المنهاج السوري الوحدة الثانية» (31-10-2025) وفيديو «شرح و حل درس بالعلم نرقى الصف الخامس 5» (06-11-2025)',
      findings:
        'تفريغا الفيديوهين يقدمان قراءتين مختلفتين للكلمة بعد «لُغَةُ الضّادِ»: «نمتكم» في الأول و«ربتكم» في الثاني؛ كما يظهر اختلاف تفريغ «دابا/دابه». لا يعرض أي منهما صورة الصفحة ٦٢ أو إحالة إلى طبعة يمكن مطابقتها، والمادة التعليمية الخارجية لا تعتمد دون موافقة المالك.',
    },
    {
      area: 'بحث الويب عن البيت، قصيدة الصف الخامس، وصورة صفحة ٦٢ أو نسخة موثوقة',
      findings:
        'ظهرت صفحات عامة وفيديوهات شرح/قراءة ومصادر مناهج أخرى؛ لم يظهر نص موثوق مطابق لطبعة المشروع أو صورة الصفحة. لم يُعتمد أي نص خارجي.',
    },
    {
      area: 'قصّتا المصدر السابقتان `image-2.png` و`image-10.png`',
      findings:
        'المرجع إليهما محفوظ في قفل المشروع، لكن ملفات القصّات نفسها غير متاحة الآن لإعادة الفحص؛ القفل يصف صورة image-10 بأنها ملتبسة حتى ١٢٠٠٪ مع OCR.',
    },
  ],
  attested: [
    'الشطر الأول يثبت العبارة «لُغَةُ الضّادِ» ثم يضع القفل الكلمة التالية موضعاً غير محسوم بصرياً.',
    'القفل يسجّل أن الشدة والنقط في الكلمة لا تجزمان بقراءة واحدة بعد تكبير ١٢٠٠٪ ومقارنة OCR.',
    'الشطر الثاني مثبت في بيانات الدرس: «فاحْذَرُوا العُجْمَةَ دابا».',
    'تفريغا الفيديو التعليميين يختلفان في موضع الكلمة: «نمتكم» و«ربتكم»؛ وهذا اختلاف في مصادر ثانوية لا يحسم لفظ الكتاب.',
  ],
  whyNotSufficient:
    'الكلمة المطبوعة نفسها غير قابلة للتمييز من الصورة الموصوفة في القفل، وقراءات الفيديوهات التعليمية متعارضة ولا تُطابق صورة الصفحة أو طبعتها. كما أن قواعد المشروع (README.md §٥) لا تجيز اعتماد نص من الويب أو ملف خارجي دون موافقة صريحة من المالك ومصدر محدد؛ لذلك لا تُعتمد أي قراءة من تلك المواد. حسم الكلمة يتطلب تصريحاً صريحاً من المالك أو قصّة عالية الدقة للصفحة ٦٢ تُظهر الكلمة وسياقها.',
};

/**
 * CR-06-04: the p. 74 crop never arrived; a documented search found no poem
 * text anywhere in the project. The sixteen `ulama` records stay `in_review`
 * and blocked, and nothing is authored on their behalf.
 */
export const PR6_CR0604_SOURCE_SEARCH: CropSourceSearch = {
  checkedOn: '2026-11-30',
  auditRef: 'docs/source-audits/unit3-lesson1-page-74-poem-search-cr-06-04.md',
  outcome: 'full_text_not_found',
  recordsAuthored: 0,
  searched: [
    {
      area: 'قفل المصدر docs/source-locks/unit3-lesson-01-al-ulama-as-sighar.md',
      findings:
        'يسجّل الهوية (العنوان، الشاعر إبراهيم فهد منصور كما طُبع دون تشكيل)، والعنوان الفرعي، و٥٧ سجل نشاط (U3L1-73-01 … U3L1-83-02)، والفجوات المعلنة. حجم الملف ٦٢٠١ بايت. لا ينسخ بيتًا واحدًا ولا شطرًا ولا سطرًا من القصيدة.',
    },
    {
      area: 'سجل مصدر الدرس src/data/unit3Lesson1/sourceMeta.ts',
      findings:
        'يدّعي صراحةً أن القصيدة «Transcribed in docs/source-locks/unit3-lesson-01-al-ulama-as-sighar.md» — وهو التعارض الموثق بين وصف المصدر وحقيقة القفل (لا نص للقصيدة فيه).',
    },
    {
      area: 'بيانات الدرس src/data/unit3Lesson1/content.ts#U3L1_POEM',
      findings:
        'يحمل الثمانية أبيات، كل بيت شطرا أيمن وأيسر، بالرسم والحركات كما في البيانات — وهو النص المعروض على الطالب بالفعل في خطوة u3l1-s2، وليس نسخًا موثقًا من القفل ولا مطابقة بصرية لص٧٤.',
    },
    {
      area: 'المرفقات ومساحة العمل: find . خارج .git، public/، docs/redesign/preview/',
      findings:
        '١٧ صورة PNG جميعها لقطات واجهة من PR-03/PR-17/PR-18، بالإضافة إلى cr-06-03-owner-poem.png (صورة المالك الخاصة بالبيت الخامس من «بالعلم ترقى»، ص٦٢ — طلب مستقل CR-06-03، لا علاقة لها بص٧٤). public/ لا تحوي إلا favicon.svg. لا صورة لص٧٤، ولا قصّة لها، ولا تسجيل صوتي، ولا PDF، ولا أرشيف.',
    },
    {
      area: 'تاريخ Git الكامل بعد `git fetch --unshallow` وكل المراجع المتاحة (١٣٥ التزامًا، git rev-list --all --objects)',
      findings:
        'نسخة العمل كانت ضحلة (.git/shallow والتزامان ظاهران)؛ فُُجلب التاريخ الكامل (`git fetch --unshallow`) ثم كل المراجع المتاحة، وأُعيد الفحص: ١٣٥ التزامًا عبر جميع الفروع، ولا كائن صورة كتاب ولا `image-*.png` في التاريخ الكامل، لا في الحاضر ولا في المحذوف. الصور الوحيدة المسجلة عبر التاريخ هي لقطات الواجهة وصورة CR-06-03.',
    },
    {
      area: 'دفتر الرفع /tmp/arena-coding-uploads/',
      findings:
        'غير موجود في بيئة العمل الحالية؛ لم تتوفر صورة ص٧٤ أو الملفات الأصلية image-1.png … image-27.png للمعاينة المباشرة.',
    },
    {
      area: 'وثائق المشروع (تقرير PR6، أقفال المصادر، تقارير التغطية، كود PR6)',
      findings:
        'طلب CR-06-04 مسجل معلقًا مع ١٦ سجلًا محجوبة؛ لا نص قصيدة معتمد في أي وثيقة؛ PR6_APPROVALS = {}.',
    },
  ],
  attested: [
    'العنوان: «العُلَماءُ الصِّغارُ»، والشاعر: إبراهيم فهد منصور (كما طُبع دون تشكيل)، والصفحة: ٧٤، والخطوة: u3l1-s2 «أقرأ: العلماء الصغار».',
    'القفل ٦٢٠١ بايت: العنوان والشاعر وعدد الأنشطة والفجوات فقط؛ لا نسخ لبيت ولا لشطر ولا لسطر من القصيدة.',
    'sourceMeta.ts يدّعي النسخ في القفل، والقفل لا يحتويه — اختلاف موثق لا يُحسم بافتراض.',
    'نص بيانات الدرس في U3L1_POEM: ثمانية أبيات بشطريها، بالرسم والحركات كما في البيانات — يُعرض على الطالب بالفعل لكنه غير مثبت بصريًا مقابل ص٧٤.',
    '١٦ سجل PR6 (verse-1…verse-8 × {شرح، إعراب}) جميعها بحالة in_review، وPR6_APPROVALS = {}، والسجلات محجوبة من واجهة الطالب طالما CR-06-04 معلق.',
  ],
  whyNotSufficient:
    'لا صورة موثوقة للصفحة ٧٤ في أي مكان يمكن الوصول إليه، فلا يمكن التحقق من الرسم والحركات (التشكيل) المطبوعة. أي إعراب يُبنى على تحريك غير مؤكد قد يكون غير صحيح، وقواعد النزاهة (README.md §٥) لا تجيز اختراع نص أو استنتاج شطر أو اعتماد نص خارجي دون موافقة صريحة من المالك ومصدر محدد يمكن مطابقته بالطبعة. حقائق العنوان والشاعر وعدد الأبيات في بيانات الدرس ليست بديلًا عن النص المطبوع.',
};

/** CR-06-03: the owner supplied an excerpt; verse 5 conflicts with the old lock. */
export const PR6_CR0603_SOURCE_SEARCH: CropSourceSearch = {
  checkedOn: '2026-11-30',
  auditRef: 'docs/source-audits/unit2-lesson3-verses1-5-search-cr-06-03.md',
  outcome: 'partial_source_conflict',
  recordsAuthored: 0,
  searched: [
    { area: 'صورة القصيدة المرسلة من المالك', findings: 'تظهر الأبيات ١–٥ وحركاتها الظاهرة؛ الصورة محفوظة في docs/source-audits/assets/cr-06-03-owner-poem.png. عنوانها «بالعلم نرقى»، وعجز البيت الخامس يقرأ «جَلَّ» لا «جَلَّلَ» كما في القفل السابق.' },
    { area: 'قفل المصدر وبيانات الدرس والإضافات', findings: 'الأبيات ١–٤ راجعناها مقابل الصورة وعدّلنا الرسم ليحفظ الحركات الظاهرة فقط. نقلنا رسم البيت الخامس من الصورة وأبقينا شرحه وإعرابه محجوبين بسبب اختلاف الفعل مع القفل السابق.' },
    { area: 'المرفقات الأصلية المشار إليها في القفل', findings: 'صورة الصفحة الأصلية image-2.png غير متاحة في بيئة العمل؛ المرفق الجديد لا يُظهر رقم الصفحة أو معجمها، فلا يمكن التسوية بين النسختين منه وحده.' },
  ],
  attested: [
    'الأبيات ١–٤ في الصورة قابلة للقراءة بشطريها، ولا تُستنتج حركات لم تطبع فيها.',
    'في البيت الخامس تقرأ الصورة «نُورُه جَلَّ الهِضَابا»؛ القفل السابق يسجل «نُورُهُ جَلَّلَ الهِضابا».',
    'الصورة تسمي القصيدة «بالعلم نرقى»، بينما قفل الدرس يذكر «بالعلم ترقى»؛ العنوان خارج نطاق هذه الدفعة ولم يُغيّر.',
  ],
  whyNotSufficient: 'اختلاف لفظ الفعل وعنوان القصيدة عن القفل القديم يحتاج صورة الأصل ص٦٢، بما فيها البيت الخامس ومعجم الصفحة والعنوان، لتحديد العلاقة بين المصدرين قبل الجزم بشرح الفعل ومتعلقه. البيت السادس مستقل تحت CR-06-02.',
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
    verification: PR6_CR0602_SOURCE_SEARCH,
  },
  {
    id: 'CR-06-03',
    lessonId: 'unit2-lesson3',
    page: 62,
    position: 'البيت الخامس: «جَلَّ» في الصورة الجديدة مقابل «جَلَّلَ» في القفل السابق',
    part: 'صورة أصل الصفحة ٦٢ أو قصّة واضحة لعجز البيت الخامس مع مدخل معجمه وعنوان القصيدة',
    reason:
      'صورة المالك تقرأ «جَلَّ» وعنوانها «بالعلم نرقى»، والقفل السابق يقرأ «جَلَّلَ» وعنوانه «بالعلم ترقى»؛ لم تتوفر صورة الصفحة الأصلية لتفسير الاختلاف.',
    kind: 'transcription_not_in_lock',
    verification: PR6_CR0603_SOURCE_SEARCH,
    blocks: 'شرح البيت الخامس وإعرابه حتى مقارنة الصورة بأصل الصفحة وتفسير اختلاف الفعل.',
    blocked: [{
      documentId: 'unit2-lesson3-bil-ilm',
      units: ['bil-ilm-verse-5'],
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
    verification: PR6_CR0604_SOURCE_SEARCH,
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
    verification: {
      checkedOn: '2026-11-30',
      auditRef: 'docs/source-audits/lughati-verse6-diacritics-cr-06-05.md',
      outcome: 'diacritics_not_verified',
      recordsAuthored: 0,
      searched: [
        { area: 'مرفقات المشروع وملفات PNG/JPG/PDF المتاحة', findings: 'لا صورة لص٢٦ ولا قصاصة مكبّرة؛ الصورة المصدرية الوحيدة ضمن source-audits تخص طلبًا آخر، ولقطات الواجهة ليست مصدرًا مطبوعًا.' },
        { area: 'قفل المصدر docs/source-locks/lesson-03-lughati.md', findings: 'ينقل نص القصيدة لكنه لا يحسم حركة فاء الفعل المطلوبة، كما يقر سبب CR-06-05.' },
        { area: 'بيانات القراءة src/data/reading/documents/lughati.ts وsrc/data/reading/pr6/lughati.ts', findings: 'توجد صيغة البيت وملاحظة عدم اليقين في بيانات المنصة؛ لا تثبت هذه البيانات حركة الطبعة.' },
        { area: 'تاريخ Git المتاح', findings: 'النسخة ضحلة وتعرض التزام الأساس المدموج فقط؛ لا يمكن تعميم نتيجة البحث على تاريخ أعمق غير متاح، ولا يوجد مرفق حاسم ضمن الملفات والكائنات المتاحة.' },
        { area: 'المرفقات الخارجية ومصدر موثوق قابل للمطابقة', findings: 'لم تتوفر صورة كتاب أصلية أو قصاصة من المالك أو نسخة موثوقة مطابقة للطبعة في بيئة العمل.' },
      ],
      attested: [
        'طلب CR-06-05 يحدد موضع البيت السادس ص٢٦ والكلمتين «كَيفَ سَرتُ».',
        'القفل لا يثبت حركة فاء «سرتُ»؛ وتظل «سِرْتُ» احتمالًا غير محسوم.',
        'سجلا الشرح والإعراب الموجودان يحملان ملاحظة عدم يقين ولا يجعلان الحركة أساسًا محسومًا.',
      ],
      whyNotSufficient: 'القفل وبيانات المنصة ليست صورة مطبوعة موثوقة، ولا تحسم الحركة المرئية في الطبعة. لا يجوز ترجيح «سَرتُ» أو «سِرتُ» ولا تعديل الشرح أو الإعراب دون قصاصة واضحة قابلة للمطابقة.',
    },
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
