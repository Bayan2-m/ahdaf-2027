import { getWeek } from '../utils/calendar';
import { generateId } from '../utils/id';
import type { QuarterId, UserData } from '../types';

export const REVIEW_LIMIT = 1000;

export interface WeeklyReviewInput {
  achievements: string;
  missed: string;
  challenges: string;
  lessons: string;
  nextImprove: string;
  rating: number | null;
  notes: string;
}

export interface QuarterReviewInput {
  successes: string;
  challenges: string;
  lessons: string;
  keepDoing: string;
  changeNext: string;
  notes: string;
}

export interface ReflectionInput {
  feelings: string;
  gratitude: string;
  improve: string;
  message: string;
  freeText: string;
}

function checkLengths(fields: Record<string, string>): string | null {
  for (const value of Object.values(fields)) {
    if (value.trim().length > REVIEW_LIMIT) return `النص طويل، الحد الأقصى ${REVIEW_LIMIT} حرف لكل مساحة.`;
  }
  return null;
}

function trimAll<T extends Record<string, string>>(fields: T): T {
  const out = {} as Record<string, string>;
  for (const [k, v] of Object.entries(fields)) out[k] = v.trim();
  return out as T;
}

export function saveWeeklyReview(data: UserData, weekNumber: number, input: WeeklyReviewInput, now: string): UserData {
  if (!getWeek(weekNumber)) throw new Error('هذا الأسبوع غير موجود.');
  if (input.rating !== null && (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5)) {
    throw new Error('اختر تقييماً من 1 إلى 5.');
  }
  const error = checkLengths({
    achievements: input.achievements,
    missed: input.missed,
    challenges: input.challenges,
    lessons: input.lessons,
    nextImprove: input.nextImprove,
    notes: input.notes,
  });
  if (error) throw new Error(error);
  const existing = data.weeklyReviews.find((r) => r.weekNumber === weekNumber);
  const text = trimAll({
    achievements: input.achievements,
    missed: input.missed,
    challenges: input.challenges,
    lessons: input.lessons,
    nextImprove: input.nextImprove,
    notes: input.notes,
  });
  const review = {
    weekNumber,
    ...text,
    rating: input.rating,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  return {
    ...data,
    weeklyReviews: existing
      ? data.weeklyReviews.map((r) => (r.weekNumber === weekNumber ? review : r))
      : [...data.weeklyReviews, review],
  };
}

export function saveQuarterReview(data: UserData, quarter: QuarterId, input: QuarterReviewInput, now: string): UserData {
  const error = checkLengths({ ...input });
  if (error) throw new Error(error);
  const existing = data.quarterReviews.find((r) => r.quarter === quarter);
  const review = {
    quarter,
    ...trimAll({ ...input }),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  return {
    ...data,
    quarterReviews: existing
      ? data.quarterReviews.map((r) => (r.quarter === quarter ? review : r))
      : [...data.quarterReviews, review],
  };
}

function validateReflection(input: ReflectionInput): void {
  const values = Object.values(input).map((v) => v.trim());
  if (values.every((v) => v === '')) throw new Error('اكتب شيئاً في إحدى المساحات قبل الحفظ.');
  const error = checkLengths({ ...input });
  if (error) throw new Error(error);
}

export function addReflection(data: UserData, input: ReflectionInput, now: string): UserData {
  validateReflection(input);
  const entry = { id: generateId(), ...trimAll({ ...input }), createdAt: now, updatedAt: now };
  return { ...data, reflections: [...data.reflections, entry] };
}

export function updateReflection(data: UserData, id: string, input: ReflectionInput, now: string): UserData {
  validateReflection(input);
  if (!data.reflections.some((r) => r.id === id)) throw new Error('لم نجد هذا الإدخال. ربما حُذف.');
  return {
    ...data,
    reflections: data.reflections.map((r) =>
      r.id === id ? { ...r, ...trimAll({ ...input }), updatedAt: now } : r,
    ),
  };
}

export function deleteReflection(data: UserData, id: string): UserData {
  if (!data.reflections.some((r) => r.id === id)) throw new Error('لم نجد هذا الإدخال. ربما حُذف.');
  return { ...data, reflections: data.reflections.filter((r) => r.id !== id) };
}
