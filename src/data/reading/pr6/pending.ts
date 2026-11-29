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
 */

export type CropKind =
  | 'missing_print_text'
  | 'unresolved_word'
  | 'unverified_diacritics'
  | 'transcription_not_in_lock';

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
  /** PR6 content that stays blocked until the crop arrives. */
  readonly blocks: string;
}

export const PR6_CROP_REQUESTS: readonly CropRequest[] = [
  {
    id: 'CR-06-01',
    lessonId: 'lesson2',
    page: 13,
    position: 'النص الشعري كاملًا (المقاطع الثلاثة: البيت الأول إلى آخر بيت قبل صفحة ١٤)',
    part: 'صورة كاملة لص١٣ بخط واضح، ثم ثلاث قصّات مطابقة لعرض الصفحة: مقطع ١، مقطع ٢، مقطع ٣',
    reason:
      'قفل المصدر يسجّل نصّ القصيدة فجوةً معلنة (`LOCKED_SOURCE_GAPS.poemFullText`): المطبوع منه في بيانات الدرس العنوانُ واسم الشاعر وبنية المقاطع فقط، دون الأبيات.',
    kind: 'missing_print_text',
    blocks: 'شرح أبيات «بالرأي والرأي الآخر» وإعرابها، ومجموعتها في المرجع المركزي، وبالتالي كل عمل PR6 على الدرس الثاني.',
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
    blocks: 'اعتماد إعراب الأبيات ١–٥ (المؤلف الآن)؛ فالإعراب يتوقّف على الحركة، والرسم وحده لا يثبتها.',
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
    blocks: 'تثبيت إعراب البيت السادس من «لُغَتي» (مؤلف الآن بملاحظة عدم يقين).',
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
    'لا وحدات نصية مطبوعة للقصيدة في بيانات الدرس (فجوة مصدر معلنة)، فلا يمكن إنشاء مستند قراءة ولا إضافة واحدة دون اختراع نص.',
  requestId: 'CR-06-01',
} as const;
