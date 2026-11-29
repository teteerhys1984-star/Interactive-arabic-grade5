import { ReadingAddition } from '../model';
import { ULAMA_SIGHAR_READING } from '../documents/ulamaSighar';
import { buildAdditions } from './build';

/**
 * Unit 3, Lesson 1 「العُلَماءُ الصِّغار」 (إبراهيم فهد منصور) — p. 74, eight verses.
 *
 * Full coverage: one simplified explanation and one complete parse per verse,
 * eight of eight, in printed order.
 *
 * ⚠ Declared source limit (this is a PR6 finding, not an assumption):
 * `src/data/unit3Lesson1/sourceMeta.ts` states the poem is «Transcribed in
 * docs/source-locks/unit3-lesson-01-al-ulama-as-sighar.md», but that lock
 * contains no transcription of the poem at all (it records the title, poet,
 * activity count and gaps only). The verses below are therefore derived from
 * `U3L1_POEM` in the lesson data — the same string the student already sees —
 * and NOT from a documented transcription.
 *
 * PR6.1: `sourceRef` therefore points at the real location of each verse,
 * `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[i]`, and never at a verse
 * position inside a lock that does not contain the poem. The lock gap and the
 * absence of any visual match are still declared in every entry's
 * `uncertaintyNote`, and the p. 74 crop is requested in `pending.ts` (CR-06-04),
 * which also withholds these records at the gate.
 */
export const ULAMA_SOURCE_LIMIT =
  'لا يوجد للقصيدة نصّ في قفل المصدر (خلافاً لما يذكره sourceMeta)، ولا موضع آية/بيت فيه يُشار إليه؛ مرجع النص هو بيانات الدرس `U3L1_POEM` في `src/data/unit3Lesson1/content.ts`، ولم تُجرَ مطابقة بصرية مع ص٧٤. يلزم قصّة ص٧٤.';

export const ULAMA_PR6_ADDITIONS: readonly ReadingAddition[] = buildAdditions(ULAMA_SIGHAR_READING, [
  /* ------------------------------- verse 1 ------------------------------- */
  {
    unit: 0, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[0]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نعلو بالعلم حتى نبلغ الأقمار، ونسير إلى النور؛ والعقل هو الذي يهدينا السبيل. صورة تجعل الطموح صعودًا، والنورَ هدفًا، والعقلَ دليلًا في الطريق.',
  },
  {
    unit: 0, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[0]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نَسْمُو: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الواو للثقل، والفاعل ضمير مستتر تقديره «نحن». لِلأَقْمارِ: جار ومجرور، و«الأقمار» اسم مجرور وعلامة جره الكسرة الظاهرة. وَ: حرف عطف. نَعْلُو: فعل مضارع معطوف مرفوع وعلامة رفعه الضمة المقدّرة على الواو للثقل، والفاعل ضمير مستتر تقديره «نحن». لِلنُّورِ: جار ومجرور، و«النور» اسم مجرور وعلامة جره الكسرة. وَ: حرف استئناف. يَهْدينا: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الألف للتعذّر، و«نا» ضمير متصل في محل نصب مفعول به. العَقْلُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة.',
  },

  /* ------------------------------- verse 2 ------------------------------- */
  {
    unit: 1, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[1]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نشرب العلم ولا نتكاسل ولا نتقاعس، فلا يغلبنا الجهل. و«لا نَتَوانَى» نفيٌ للكسل: الإصرار شرط التقدّم، والجهل عدوٌّ يُهزَم بالعلم لا بالتمنّي.',
  },
  {
    unit: 1, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[1]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نَنْهَلُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». عِلْماً: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة. لا: حرف نفي مبني لا محل له. نَتَوانَى: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الألف للتعذّر، والفاعل ضمير مستتر تقديره «نحن». كَلّا: حرف ردع وزجر مبني على السكون لا محل له من الإعراب. لَنْ: حرف نفي ونصب واستقبال. يَغْلِبَنا: فعل مضارع منصوب بلن وعلامة نصبه الفتحة الظاهرة، و«نا» ضمير متصل في محل نصب مفعول به. الجَهْلُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة.',
  },

  /* ------------------------------- verse 3 ------------------------------- */
  {
    unit: 2, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[2]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نبحث في أيّ مشكلة تواجهنا، فيأتي الحل سريعًا. و«أيَّةِ» تفيد الشمول: لا مشكلة مستثناة من البحث، والسرعة هنا ثمرة الجدّ لا الصدفة.',
  },
  {
    unit: 2, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[2]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نَبْحَثُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». في: حرف جر مبني لا محل له. أَيَّةِ: اسم مجرور بـ«في» وعلامة جره الكسرة الظاهرة، وهو مضاف. مُشْكَلَةٍ: مضاف إليه مجرور وعلامة جره الكسرة المنوّنة. وَ: حرف عطف. سَرِيعاً: نائب مفعول مطلق منصوب وعلامة نصبه الفتحة الظاهرة (صفة لمصدر محذوف تقديره «إتياناً سريعاً»). يَأْتِينا: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الألف للتعذّر، و«نا» ضمير متصل في محل نصب مفعول به. الحَلُّ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة.',
  },

  /* ------------------------------- verse 4 ------------------------------- */
  {
    unit: 3, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[3]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'ندرس بجدّ ونشاط؛ فحُسن القول وحُسن الفعل مقياس العمل. و«نِعْمَ» أسلوب مدح، فقدّم القول على الفعل لأن القول الصادق يسبق العمل ويُثمره.',
  },
  {
    unit: 3, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[3]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نَدْرُسُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». في: حرف جر. جِدٍّ: اسم مجرور وعلامة جره الكسرة المنوّنة. وَ: حرف عطف. نَشاطٍ: اسم معطوف مجرور وعلامة جره الكسرة المنوّنة. نِعْمَ: فعل ماضٍ جامد لإنشاء المدح مبني على الفتح لا محل له من الإعراب. القَوْلُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة. وَ: حرف عطف. نِعْمَ: فعل ماضٍ جامد لإنشاء المدح. الفِعْلُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة.',
  },

  /* ------------------------------- verse 5 ------------------------------- */
  {
    unit: 4, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[4]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نتحدّى المجهول ونمضي، ولا نخشى الفشل أبدًا؛ لأن الخوف من الفشل يمنع المحاولة أصلًا. والخطاب في «لا تخشى» لفظُه للمفرد، ومعناه الجماعة كلها.',
  },
  {
    unit: 4, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[4]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نَتَحَدَّى: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الألف للتعذّر، والفاعل ضمير مستتر تقديره «نحن». المَجْهُولَ: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة. وَ: حرف عطف. نَمْضِي: فعل مضارع معطوف مرفوع وعلامة رفعه الضمة المقدّرة على الياء للثقل، والفاعل ضمير مستتر تقديره «نحن». لا: حرف نهي جازم. تَخْشَى: فعل مضارع مجزوم بـ«لا» وعلامة جزمه حذف حرف العلة (الألف)، والفاعل ضمير مستتر تقديره «أنت». أَبَداً: ظرف زمان منصوب وعلامة نصبه الفتحة، متعلق بـ«تخشى». أَنْ: حرف مصدري ونصب. تَفْشَلَ: فعل مضارع منصوب بـ«أن» وعلامة نصبه الفتحة الظاهرة، والفاعل ضمير مستتر تقديره «أنت»، والمصدر المؤول في محل نصب مفعول به.',
  },

  /* ------------------------------- verse 6 ------------------------------- */
  {
    unit: 5, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[5]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'ما دمنا نواصل دراستنا خطوةً خطوة، فسعادتنا في العمل نفسه لا في بلوغ الغاية وحدها. و«ما دام» تفيد استمرار الشرط، فالعمل شرطٌ دائم للسعادة.',
  },
  {
    unit: 5, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[5]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'ما: حرف مصدري ظرفي مبني على السكون. دُمْنا: فعل ماضٍ ناقص مبني على السكون لاتصاله بـ«نا»، و«نا» ضمير متصل في محل رفع اسم «ما دام». نَدْرُسُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». خُطْوَتَنا: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة، وهو مضاف، و«نا» في محل جر مضاف إليه، والجملة الفعلية في محل نصب خبر «ما دام». وَ: حرف استئناف. سَعَادَتُنا: مبتدأ مرفوع وعلامة رفعه الضمة الظاهرة، وهو مضاف، و«نا» في محل جر مضاف إليه. أَنَّا: «أنَّ» حرف توكيد ونصب، و«نا» ضمير متصل في محل نصب اسمها. نَعْمَلُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن»، والجملة في محل رفع خبر «أنَّ»، والمصدر المؤول من «أنَّ» ومعموليها في محل رفع خبر المبتدأ «سعادتنا».',
  },

  /* ------------------------------- verse 7 ------------------------------- */
  {
    unit: 6, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[6]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'ندرك العلوم بالأرقام، أي بالقياس والحساب، ونهندس علم المستقبل؛ فالعلم بناءٌ يُخطَّط له ويُقاس. و«نهندس» تجعل العقل مهندسًا يصنع الغد.',
  },
  {
    unit: 6, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[6]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'نُدْرِكُ: فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». بِالأَرْقَامِ: جار ومجرور، و«الأرقام» اسم مجرور وعلامة جره الكسرة، والجار والمجرور متعلق بـ«ندرك». عُلُوماً: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة. وَ: حرف عطف. نُهَنْدِسُ: فعل مضارع معطوف مرفوع وعلامة رفعه الضمة الظاهرة، والفاعل ضمير مستتر تقديره «نحن». عِلْمَ: مفعول به منصوب وعلامة نصبه الفتحة الظاهرة، وهو مضاف. المُسْتَقْبَلِ: مضاف إليه مجرور وعلامة جره الكسرة الظاهرة.',
  },

  /* ------------------------------- verse 8 ------------------------------- */
  {
    unit: 7, kind: 'explanation', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[7]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'بنا يزهو الوطن الأغلى، وبنا يصبح الحاضر أجمل؛ فالعلم خدمةٌ للوطن ولزمننا الحاضر معًا. والبيت خاتمة تربط العلم بالانتماء.',
  },
  {
    unit: 7, kind: 'irab', sourceRef: `src/data/unit3Lesson1/content.ts#U3L1_POEM.stanzas[7]`, uncertaintyNote: ULAMA_SOURCE_LIMIT,
    text: 'فِينَا: جار ومجرور، و«نا» في محل جر مضاف إليه، والجار والمجرور متعلق بـ«يزهو». يَزْهُو: فعل مضارع مرفوع وعلامة رفعه الضمة المقدّرة على الواو للثقل. الوَطَنُ: فاعل مرفوع وعلامة رفعه الضمة الظاهرة. الأَغْلَى: نعت مرفوع وعلامة رفعه الضمة المقدّرة على الألف للتعذّر. وَ: حرف عطف. بِنا: جار ومجرور متعلق بـ«يغدو». يَغْدُو: فعل مضارع ناقص مرفوع وعلامة رفعه الضمة المقدّرة على الواو للثقل. الحاضِرُ: اسم «يغدو» مرفوع وعلامة رفعه الضمة الظاهرة. أَجْمَلَ: خبر «يغدو» منصوب وعلامة نصبه الفتحة الظاهرة.',
  },
]);
