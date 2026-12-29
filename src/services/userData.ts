import { getWeek } from '../utils/calendar';
import { normalizeGoal } from '../utils/goals';
import type {
  CategoryDef,
  CategoryGroup,
  FinalLetter,
  Goal,
  GoalPriority,
  GoalStatus,
  GoalStep,
  Habit,
  QuarterId,
  QuarterReview,
  Reflection,
  UserData,
  WeeklyReview,
  WeeklyTask,
} from '../types';
import { userDataKey } from './profiles';
import { readJSON, writeJSON } from './storage';

const EPOCH = new Date(0).toISOString();

export const EMPTY_USER_DATA: UserData = Object.freeze({
  finalLetter: null,
  goals: [],
  habits: [],
  customCategories: [],
  weeklyTasks: [],
  weeklyReviews: [],
  quarterReviews: [],
  reflections: [],
}) as UserData;

const PRIORITIES: GoalPriority[] = ['high', 'medium', 'low'];
const STATUSES: GoalStatus[] = ['not_started', 'in_progress', 'completed'];
const GROUPS: CategoryGroup[] = ['religious', 'worldly'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function nonNull<T>(value: T | null): value is T {
  return value !== null;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asDate(value: unknown): string | null {
  return typeof value === 'string' && DATE_RE.test(value) ? value : null;
}

function asQuarter(value: unknown): QuarterId | null {
  return value === 1 || value === 2 || value === 3 || value === 4 ? value : null;
}

function asWeek(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 48 ? value : null;
}

function asRating(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5 ? value : null;
}

function sanitizeStep(value: unknown): GoalStep | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.title !== 'string') return null;
  return { id: value.id, title: value.title, done: value.done === true };
}

function sanitizeGoal(value: unknown): Goal | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.title !== 'string') return null;
  const week = asWeek(value.week);
  const weekInfo = week === null ? null : getWeek(week);
  const quarter = weekInfo ? weekInfo.quarter : asQuarter(value.quarter);
  const steps = Array.isArray(value.steps) ? value.steps.map(sanitizeStep).filter(nonNull) : [];
  return normalizeGoal({
    id: value.id,
    title: value.title,
    description: asString(value.description),
    categoryId: asString(value.categoryId, 'uncategorized'),
    quarter,
    week: weekInfo ? week : null,
    priority: PRIORITIES.find((p) => p === value.priority) ?? 'medium',
    status: STATUSES.find((s) => s === value.status) ?? 'not_started',
    startDate: asDate(value.startDate),
    targetDate: asDate(value.targetDate),
    notes: asString(value.notes),
    steps,
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  });
}

function sanitizeCategory(value: unknown): CategoryDef | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') return null;
  const group = GROUPS.find((g) => g === value.group);
  if (!group) return null;
  return { id: value.id, name: value.name, group };
}

function sanitizeTask(value: unknown): WeeklyTask | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.title !== 'string') return null;
  const weekNumber = asWeek(value.weekNumber);
  if (weekNumber === null) return null;
  return {
    id: value.id,
    weekNumber,
    title: value.title,
    description: asString(value.description),
    dueDate: asDate(value.dueDate),
    priority: PRIORITIES.find((p) => p === value.priority) ?? 'medium',
    goalId: typeof value.goalId === 'string' ? value.goalId : null,
    done: value.done === true,
    completedAt: typeof value.completedAt === 'string' ? value.completedAt : null,
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  };
}

function sanitizeWeeklyReview(value: unknown): WeeklyReview | null {
  if (!isRecord(value)) return null;
  const weekNumber = asWeek(value.weekNumber);
  if (weekNumber === null) return null;
  return {
    weekNumber,
    achievements: asString(value.achievements),
    missed: asString(value.missed),
    challenges: asString(value.challenges),
    lessons: asString(value.lessons),
    nextImprove: asString(value.nextImprove),
    rating: asRating(value.rating),
    notes: asString(value.notes),
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  };
}

function sanitizeQuarterReview(value: unknown): QuarterReview | null {
  if (!isRecord(value)) return null;
  const quarter = asQuarter(value.quarter);
  if (quarter === null) return null;
  return {
    quarter,
    successes: asString(value.successes),
    challenges: asString(value.challenges),
    lessons: asString(value.lessons),
    keepDoing: asString(value.keepDoing),
    changeNext: asString(value.changeNext),
    notes: asString(value.notes),
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  };
}

function sanitizeReflection(value: unknown): Reflection | null {
  if (!isRecord(value) || typeof value.id !== 'string') return null;
  return {
    id: value.id,
    feelings: asString(value.feelings),
    gratitude: asString(value.gratitude),
    improve: asString(value.improve),
    message: asString(value.message),
    freeText: asString(value.freeText),
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  };
}

function sanitizeFinalLetter(value: unknown): FinalLetter | null {
  if (!isRecord(value)) return null;
  return {
    journey: asString(value.journey),
    achievements: asString(value.achievements),
    challenges: asString(value.challenges),
    learned: asString(value.learned),
    habits: asString(value.habits),
    improve: asString(value.improve),
    gratitude: asString(value.gratitude),
    advice: asString(value.advice),
    freeText: asString(value.freeText),
    createdAt: asString(value.createdAt, EPOCH),
    updatedAt: asString(value.updatedAt, EPOCH),
  };
}

function isHabit(value: unknown): value is Habit {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string' && typeof value.name === 'string' && typeof value.createdAt === 'string';
}

/** يقرأ بيانات ملف واحد فقط، ويتجاهل أي عنصر تالف بدل أن ينهار التطبيق. */
export function loadUserData(userId: string): UserData {
  const raw = readJSON<unknown>(userDataKey(userId), null);
  if (!isRecord(raw)) return { ...EMPTY_USER_DATA };
  const list = <T,>(value: unknown, fn: (v: unknown) => T | null): T[] =>
    Array.isArray(value) ? value.map(fn).filter(nonNull) : [];
  return {
    finalLetter: sanitizeFinalLetter(raw.finalLetter),
    goals: list(raw.goals, sanitizeGoal),
    habits: Array.isArray(raw.habits) ? raw.habits.filter(isHabit) : [],
    customCategories: list(raw.customCategories, sanitizeCategory),
    weeklyTasks: list(raw.weeklyTasks, sanitizeTask),
    weeklyReviews: list(raw.weeklyReviews, sanitizeWeeklyReview),
    quarterReviews: list(raw.quarterReviews, sanitizeQuarterReview),
    reflections: list(raw.reflections, sanitizeReflection),
  };
}

export function saveUserData(userId: string, data: UserData): void {
  if (!writeJSON(userDataKey(userId), data)) {
    throw new Error('تعذّر حفظ البيانات على هذا المتصفح. تحقق من إعدادات التخزين ثم حاول مرة أخرى.');
  }
}
