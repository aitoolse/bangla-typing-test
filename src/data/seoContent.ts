export interface TipGroup {
  title: string;
  subtitle: string;
  items: string[];
}

export const PRACTICE_TIPS: TipGroup[] = [
  {
    title: 'Home-Row Finger Placement',
    subtitle: 'Build speed without looking down',
    items: [
      'Rest left fingers on A S D F and right fingers on J K L ; with both thumbs lightly over the Spacebar.',
      'In Avro Phonetic, typing follows English sound mapping (e.g., "amar" -> আমার, "bangla" -> বাংলা). Keep your eyes on the passage, not the keys.',
      'In fixed layouts like Probhat or Windows Inscript, master the core consonants and vowel kars (া, ি, ী, ু, ে, ো) on the middle row first.',
    ],
  },
  {
    title: 'Common Bangla Conjuncts (যুক্তাক্ষর)',
    subtitle: 'Use Hasant (্) to join consonants',
    items: [
      'ক্ষ = ক + ্ + ষ (Avro: kkho / k+o+Sho)',
      'জ্ঞ = জ + ্ + ঞ (Avro: ggo / j+o+N)',
      'ত্র = ত + ্ + র (Avro: tr) · শ্র = শ + ্ + র (Avro: shr)',
      'ন্ত = ন + ্ + ত · ন্ধ = ন + ্ + ধ · ঙ্গ = ঙ + ্ + গ',
      'End sentences with Bangla Dari (।) — in Avro press "." (period) or check your layout key.',
    ],
  },
  {
    title: 'Unicode Keyboard Setup Tips',
    subtitle: 'Windows, Mac & Mobile',
    items: [
      'Windows 10/11: Press Win + Space to toggle between English and Bengali (Phonetic or Inscript).',
      'Avro Keyboard: Press F12 (default shortcut) to switch between English and Bangla Unicode.',
      'Bijoy Bayanno users: Switch layout mode to "Unicode" (Ctrl + Alt + V) rather than "Bijoy Classic" ANSI before typing here.',
    ],
  },
];

export interface HowToStep {
  step: string;
  title: string;
  description: string;
}

export const HOW_TO_USE_STEPS: HowToStep[] = [
  {
    step: '01',
    title: 'Activate Your Unicode Bangla Keyboard',
    description:
      'Switch your device input method to Avro Keyboard, Windows Bangla (Phonetic or Inscript), Probhat, or a mobile Bangla keyboard in Unicode mode.',
  },
  {
    step: '02',
    title: 'Choose Mode, Duration & Category',
    description:
      'Select Test mode (1, 2, or 5 minutes) for timed scoring or Practice mode for untimed drills. Pick General, Govt Job, BCS, or Literature passages.',
  },
  {
    step: '03',
    title: 'Start Typing in the Input Box',
    description:
      'Click inside the typing box below the passage. The timer starts automatically on your first typed character, highlighting correct letters in green and mistakes in red.',
  },
  {
    step: '04',
    title: 'Review Results & Track Local Progress',
    description:
      'When time ends (or when you click Finish in Practice mode), review your WPM, CPM, accuracy, and error breakdown. Your last 10 tests save automatically in your browser.',
  },
];

export const GOVT_JOB_EXAM_TIPS: { title: string; body: string }[] = [
  {
    title: 'Prioritize 95%+ Accuracy Before Chasing Speed',
    body: 'Frequent backspacing and uncorrected vowel-sign mistakes drastically lower net WPM. Practice cleanly at a steady rhythm first, then gradually increase pace.',
  },
  {
    title: 'Drill Administrative & Constitutional Vocabulary',
    body: 'Government circulars, office orders (অফিস আদেশ), and BCS civics prose contain recurring conjuncts like প্রশাসনিক, প্রজ্ঞাপন, সাংবিধানিক, বাস্তবায়ন, and জবাবদিহিতা. Practice these passages regularly.',
  },
  {
    title: 'Train with 5-Minute Stamina Blocks',
    body: 'A 1-minute sprint tests burst speed, whereas 5-minute timed tests mirror real exam endurance, helping you maintain posture and concentration without fatigue.',
  },
  {
    title: 'Confirm Layout Rules in Your Recruitment Circular',
    body: 'Different Bangladesh government recruitment tests specify either Unicode or Bijoy layouts. Always verify the official exam notice for exact keyboard software and evaluation rules.',
  },
];

export const UNICODE_VS_BIJOY_ROWS: {
  aspect: string;
  unicode: string;
  bijoy: string;
}[] = [
  {
    aspect: 'Encoding Standard',
    unicode: 'Global UTF-8/Unicode standard (supported on all modern browsers & OS)',
    bijoy: 'Legacy ANSI encoding (requires Bijoy-specific fonts like SutonnyMJ)',
  },
  {
    aspect: 'Supported Keyboards',
    unicode: 'Avro, Windows Bangla Phonetic/Inscript, Probhat, Ridmik, Gboard, Bijoy Unicode',
    bijoy: 'Bijoy Classic ANSI layout only',
  },
  {
    aspect: 'Web & Mobile Compatibility',
    unicode: 'Displays properly everywhere without installing special fonts',
    bijoy: 'Often turns into unreadable symbols outside desktop word processors',
  },
  {
    aspect: 'This Tool',
    unicode: '100% Unicode Bangla with grapheme-aware evaluation',
    bijoy: 'Switch Bijoy Bayanno to Unicode mode to type in this tool',
  },
];

export const FEATURES_LIST: { title: string; description: string }[] = [
  {
    title: 'Grapheme-Aware Bangla Engine',
    description:
      'Normalizes NFC Unicode forms and segments conjuncts (Juktakkhor) and vowel signs using Intl.Segmenter so compound letters compare fairly.',
  },
  {
    title: 'IME Composition Ready',
    description:
      'Built around a real visible textarea with native composition support for Avro Phonetic, Windows Bangla keyboard, and mobile IMEs.',
  },
  {
    title: '12+ Long Categorized Passages',
    description:
      'Original Unicode Bangla passages across General, Govt Job, BCS, and Literature—each long enough for 5-minute sessions with seamless continuation.',
  },
  {
    title: 'Timed Test & Untimed Practice Modes',
    description:
      'Switch cleanly between 1, 2, or 5-minute timed tests and untimed Practice mode with beginner home-row and conjunct guides.',
  },
  {
    title: 'Fair Test Integrity',
    description:
      'Blocks copy-pasting during Test mode with a polite reminder while allowing normal Backspace corrections.',
  },
  {
    title: '100% Private Local History',
    description:
      'Saves your WPM, CPM, accuracy, and trend chart exclusively in localStorage—zero signups, zero servers, and zero data leaving your device.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which Bangla keyboard works with this typing test?',
    answer:
      'Any Unicode Bangla keyboard or IME works smoothly, including Avro Keyboard (Phonetic, Probhat, Avro Easy), Windows built-in Bangla Phonetic or Inscript keyboards, macOS Bangla, and mobile keyboards like Ridmik or Gboard.',
  },
  {
    question: 'Is this tool Unicode Bangla or Bijoy ANSI?',
    answer:
      'This typing test uses standard Unicode Bangla. If you normally use Bijoy Bayanno, simply switch its mode from Bijoy Classic (ANSI) to Unicode before typing here.',
  },
  {
    question: 'How are Bangla WPM and CPM calculated?',
    answer:
      'Following standard typing test conventions, Net WPM equals (Correct Characters ÷ 5) ÷ Elapsed Minutes, and CPM equals Correct Characters ÷ Elapsed Minutes. Accuracy is (Correct Characters ÷ Total Typed Characters) × 100.',
  },
  {
    question: 'Why is my typing not matching or showing English letters?',
    answer:
      'Click inside the typing box below the Bangla passage and confirm your OS keyboard or Avro is switched to Bangla Unicode mode (not English and not Bijoy Classic ANSI).',
  },
  {
    question: 'Can I practice for Bangladesh Government Job and BCS typing tests here?',
    answer:
      'Yes. Select the Govt Job or BCS category to practice formal administrative, office-order, constitutional, and civics Bangla passages in 1, 2, or 5-minute sessions. Always check your specific recruitment circular for official keyboard layout rules.',
  },
  {
    question: 'Is my typing history saved or sent to any server?',
    answer:
      'No data leaves your browser. Your completed test results, best scores, and chart history are saved strictly in your browser localStorage and can be cleared anytime.',
  },
  {
    question: 'How does the tool handle Bangla conjuncts (Juktakkhor) and vowel signs?',
    answer:
      'The typing engine normalizes Unicode text to NFC form and uses grapheme-cluster segmentation (Intl.Segmenter) so compound letters, hasant conjuncts, and vowel signs evaluate accurately as complete Bangla visual characters.',
  },
];
