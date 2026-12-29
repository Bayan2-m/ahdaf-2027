import { getWeek, type WeekInfo } from '../utils/calendar';
import { getAllCategories, normalizeGoal } from '../utils/goals';
import { generateId } from '../utils/id';
import type { CategoryDef, CategoryGroup, Goal, GoalPriority, QuarterId, UserData } from '../types';

export const LIMITS = {
  title: 120,
  description: 500,
  notes: 1000,
  step: 120,
  category: 40,
} as const;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface GoalInput {
  title: string;
  description: string;
  categoryId: string;
  quarter: QuarterId | null;
  week: number | null;
  priority: GoalPriority;
  startDate: string | null;
  targetDate: string | null;
  notes: string;
}

/** يُرجع رسالة الخطأ بالعربية، أو null إذا كانت البيانات سليمة. */
export function validateGoalInput(input: GoalInput, customCategories: readonly CategoryDef[]): string | null {
  const title = input.title.trim();
  if (!title) return 'اكتب عنوان الهدف.';
  if (title.length > LIMITS.title) return `العنوان طويل، الحد الأقصى ${LIMITS.title} حرفاً.`;
  if (input.description.trim().length > LIMITS.description) {
    return `الوصف طويل، الحد الأقصى ${LIMITS.description} حرفاً.`;
  }
  if (input.notes.trim().length > LIMITS.notes) return `الملاحظات طويلة، الحد الأقصى ${LIMITS.notes} حرف.`;
  if (!getAllCategories(customCategories).some((c) => c.id === input.categoryId)) {
    return 'اختر تصنيفاً للهدف.';
  }
  if (input.week !== null) {
    const week = getWeek(input.week);
    if (!week) return 'الأسبوع المختار غير موجود.';
    if (input.quarter !== null && input.quarter !== week.quarter) {
      return 'الأسبوع المختار لا يقع في الربع المحدد.';
    }
  }
  if (input.startDate && !DATE_RE.test(input.startDate)) return 'تاريخ البداية غير صالح.';
  if (input.targetDate && !DATE_RE.test(input.targetDate)) return 'التاريخ المستهدف غير صالح.';
  if (input.startDate && input.targetDate && input.targetDate < input.startDate) {
    return 'التاريخ المستهدف يجب أن يكون في تاريخ البداية أو بعده.';
  }
  return null;
}

function resolveQuarter(input: GoalInput): QuarterId | null {
  if (input.week !== null) {
    const week: WeekInfo | null = getWeek(input.week);
    if (week) return week.quarter;
  }
  return input.quarter;
}

function assertValid(input: GoalInput, data: UserData): void {
  const error = validateGoalInput(input, data.customCategories);
  if (error) throw new Error(error);
}

function mapGoal(data: UserData, id: string, change: (goal: Goal) => Goal): UserData {
  if (!data.goals.some((g) => g.id === id)) {
    throw new Error('لم نجد هذا الهدف. ربما حُذف من هذا المتصفح.');
  }
  return { ...data, goals: data.goals.map((g) => (g.id === id ? normalizeGoal(change(g)) : g)) };
}

function cleanTitle(value: string, max: number, emptyMessage: string): string {
  const title = value.trim();
  if (!title) throw new Error(emptyMessage);
  if (title.length > max) throw new Error(`النص طويل، الحد الأقصى ${max} حرفاً.`);
  return title;
}

export function createGoal(data: UserData, input: GoalInput, now: string): UserData {
  assertValid(input, data);
  const goal: Goal = {
    id: generateId(),
    title: input.title.trim(),
    description: input.description.trim(),
    categoryId: input.categoryId,
    quarter: resolveQuarter(input),
    week: input.week,
    priority: input.priority,
    status: 'not_started',
    startDate: input.startDate,
    targetDate: input.targetDate,
    notes: input.notes.trim(),
    steps: [],
    createdAt: now,
    updatedAt: now,
  };
  return { ...data, goals: [goal, ...data.goals] };
}

export function updateGoal(data: UserData, id: string, input: GoalInput, now: string): UserData {
  assertValid(input, data);
  return mapGoal(data, id, (goal) => ({
    ...goal,
    title: input.title.trim(),
    description: input.description.trim(),
    categoryId: input.categoryId,
    quarter: resolveQuarter(input),
    week: input.week,
    priority: input.priority,
    startDate: input.startDate,
    targetDate: input.targetDate,
    notes: input.notes.trim(),
    updatedAt: now,
  }));
}

export function deleteGoal(data: UserData, id: string): UserData {
  if (!data.goals.some((g) => g.id === id)) {
    throw new Error('لم نجد هذا الهدف. ربما حُذف من هذا المتصفح.');
  }
  // المهام الأسبوعية تبقى كما هي، لكنها تفقد الربط بالهدف المحذوف.
  return {
    ...data,
    goals: data.goals.filter((g) => g.id !== id),
    weeklyTasks: data.weeklyTasks.map((t) => (t.goalId === id ? { ...t, goalId: null } : t)),
  };
}

export function setGoalCompleted(data: UserData, id: string, completed: boolean, now: string): UserData {
  return mapGoal(data, id, (goal) => {
    if (goal.steps.length > 0) {
      throw new Error('هذا الهدف له خطوات، ويكتمل تلقائياً عند إنجاز كل خطوة.');
    }
    return { ...goal, status: completed ? 'completed' : 'in_progress', updatedAt: now };
  });
}

export function setGoalPriority(data: UserData, id: string, priority: GoalPriority, now: string): UserData {
  return mapGoal(data, id, (goal) => ({ ...goal, priority, updatedAt: now }));
}

export function addGoalStep(data: UserData, goalId: string, title: string, now: string): UserData {
  const cleaned = cleanTitle(title, LIMITS.step, 'اكتب الخطوة أولاً.');
  return mapGoal(data, goalId, (goal) => ({
    ...goal,
    steps: [...goal.steps, { id: generateId(), title: cleaned, done: false }],
    updatedAt: now,
  }));
}

export function toggleGoalStep(data: UserData, goalId: string, stepId: string, now: string): UserData {
  return mapGoal(data, goalId, (goal) => ({
    ...goal,
    steps: goal.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
    updatedAt: now,
  }));
}

export function removeGoalStep(data: UserData, goalId: string, stepId: string, now: string): UserData {
  return mapGoal(data, goalId, (goal) => ({
    ...goal,
    steps: goal.steps.filter((s) => s.id !== stepId),
    updatedAt: now,
  }));
}

export function addCustomCategory(data: UserData, name: string, group: CategoryGroup): UserData {
  const cleaned = cleanTitle(name, LIMITS.category, 'اكتب اسم التصنيف.');
  const exists = getAllCategories(data.customCategories).some(
    (c) => c.name.trim().toLowerCase() === cleaned.toLowerCase(),
  );
  if (exists) throw new Error('هذا التصنيف موجود بالفعل.');
  return { ...data, customCategories: [...data.customCategories, { id: generateId(), name: cleaned, group }] };
}

export function removeCustomCategory(data: UserData, id: string): UserData {
  if (data.goals.some((g) => g.categoryId === id)) {
    throw new Error('لا يمكن حذف تصنيف مستخدم في أهداف. انقل تلك الأهداف إلى تصنيف آخر أولاً.');
  }
  return { ...data, customCategories: data.customCategories.filter((c) => c.id !== id) };
}
