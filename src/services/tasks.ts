import { getWeek } from '../utils/calendar';
import { generateId } from '../utils/id';
import type { GoalPriority, UserData, WeeklyTask } from '../types';

export const TASK_LIMITS = { title: 120, description: 500 } as const;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface TaskInput {
  title: string;
  description: string;
  dueDate: string | null;
  priority: GoalPriority;
  goalId: string | null;
}

export function validateTaskInput(input: TaskInput, data: UserData): string | null {
  const title = input.title.trim();
  if (!title) return 'اكتب عنوان المهمة.';
  if (title.length > TASK_LIMITS.title) return `العنوان طويل، الحد الأقصى ${TASK_LIMITS.title} حرفاً.`;
  if (input.description.trim().length > TASK_LIMITS.description) {
    return `الوصف طويل، الحد الأقصى ${TASK_LIMITS.description} حرفاً.`;
  }
  if (input.dueDate && !DATE_RE.test(input.dueDate)) return 'تاريخ الاستحقاق غير صالح.';
  if (input.goalId !== null && !data.goals.some((g) => g.id === input.goalId)) {
    return 'الهدف المختار لم يعد موجوداً. اختر هدفاً آخر أو بدون ربط.';
  }
  return null;
}

function assertValid(input: TaskInput, data: UserData): void {
  const error = validateTaskInput(input, data);
  if (error) throw new Error(error);
}

function mapTask(data: UserData, id: string, change: (task: WeeklyTask) => WeeklyTask): UserData {
  if (!data.weeklyTasks.some((t) => t.id === id)) {
    throw new Error('لم نجد هذه المهمة. ربما حُذفت من هذا المتصفح.');
  }
  return { ...data, weeklyTasks: data.weeklyTasks.map((t) => (t.id === id ? change(t) : t)) };
}

export function createTask(data: UserData, weekNumber: number, input: TaskInput, now: string): UserData {
  if (!getWeek(weekNumber)) throw new Error('هذا الأسبوع غير موجود.');
  assertValid(input, data);
  const task: WeeklyTask = {
    id: generateId(),
    weekNumber,
    title: input.title.trim(),
    description: input.description.trim(),
    dueDate: input.dueDate,
    priority: input.priority,
    goalId: input.goalId,
    done: false,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  return { ...data, weeklyTasks: [...data.weeklyTasks, task] };
}

export function updateTask(data: UserData, id: string, input: TaskInput, now: string): UserData {
  assertValid(input, data);
  return mapTask(data, id, (task) => ({
    ...task,
    title: input.title.trim(),
    description: input.description.trim(),
    dueDate: input.dueDate,
    priority: input.priority,
    goalId: input.goalId,
    updatedAt: now,
  }));
}

export function toggleTask(data: UserData, id: string, now: string): UserData {
  return mapTask(data, id, (task) => ({
    ...task,
    done: !task.done,
    completedAt: task.done ? null : now,
    updatedAt: now,
  }));
}

export function deleteTask(data: UserData, id: string): UserData {
  if (!data.weeklyTasks.some((t) => t.id === id)) {
    throw new Error('لم نجد هذه المهمة. ربما حُذفت من هذا المتصفح.');
  }
  return { ...data, weeklyTasks: data.weeklyTasks.filter((t) => t.id !== id) };
}
