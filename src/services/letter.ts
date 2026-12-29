import type { FinalLetter, UserData } from '../types';

export const LETTER_LIMIT = 2000;

export const LETTER_FIELDS = [
  { key: 'journey', label: 'كيف كانت رحلتي خلال سنة 2027؟' },
  { key: 'achievements', label: 'ما أهم الإنجازات التي أفتخر بها؟' },
  { key: 'challenges', label: 'ما أصعب التحديات التي واجهتني؟' },
  { key: 'learned', label: 'ماذا تعلمت عن نفسي؟' },
  { key: 'habits', label: 'ما العادات التي نجحت في بنائها؟' },
  { key: 'improve', label: 'ما الأمور التي أريد تحسينها؟' },
  { key: 'gratitude', label: 'ما اللحظات التي أشعر بالامتنان لحدوثها؟' },
  { key: 'advice', label: 'ما النصيحة التي أريد تقديمها لنفسي؟' },
  { key: 'freeText', label: 'رسالة حرة ومفتوحة أكتب فيها كل ما أريد' },
] as const;

export type LetterKey = (typeof LETTER_FIELDS)[number]['key'];
export type LetterAnswers = Record<LetterKey, string>;

export const EMPTY_ANSWERS: LetterAnswers = {
  journey: '',
  achievements: '',
  challenges: '',
  learned: '',
  habits: '',
  improve: '',
  gratitude: '',
  advice: '',
  freeText: '',
};

export function answersFromLetter(letter: FinalLetter | null): LetterAnswers {
  if (!letter) return { ...EMPTY_ANSWERS };
  return LETTER_FIELDS.reduce<LetterAnswers>(
    (acc, f) => ({ ...acc, [f.key]: letter[f.key] }),
    { ...EMPTY_ANSWERS },
  );
}

/** يحفظ الرسالة كاملة، ويحتفظ بتاريخ الإنشاء الأصلي عند التعديل. */
export function saveFinalLetter(data: UserData, answers: LetterAnswers, now: string): UserData {
  const trimmed = LETTER_FIELDS.reduce<LetterAnswers>(
    (acc, f) => ({ ...acc, [f.key]: answers[f.key].trim() }),
    { ...EMPTY_ANSWERS },
  );
  if (Object.values(trimmed).every((v) => v === '')) {
    throw new Error('اكتب شيئاً في إحدى المساحات قبل حفظ الرسالة.');
  }
  if (Object.values(trimmed).some((v) => v.length > LETTER_LIMIT)) {
    throw new Error(`إحدى المساحات طويلة، الحد الأقصى ${LETTER_LIMIT} حرف.`);
  }
  return {
    ...data,
    finalLetter: {
      ...trimmed,
      createdAt: data.finalLetter?.createdAt ?? now,
      updatedAt: now,
    },
  };
}
