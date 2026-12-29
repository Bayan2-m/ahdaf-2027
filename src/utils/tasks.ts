import { getWeek } from './calendar';
import type { QuarterId, WeeklyTask } from '../types';

export interface TaskSummary {
  done: number;
  total: number;
  percent: number;
}

export function summarizeTasks(tasks: readonly WeeklyTask[]): TaskSummary {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** غير المنجزة أولاً، ثم حسب تاريخ الاستحقاق، ثم حسب تاريخ الإضافة. */
export function sortTasks(tasks: readonly WeeklyTask[]): WeeklyTask[] {
  return [...tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99') ||
      a.createdAt.localeCompare(b.createdAt),
  );
}

export function getWeekTasks(tasks: readonly WeeklyTask[], weekNumber: number): WeeklyTask[] {
  return sortTasks(tasks.filter((t) => t.weekNumber === weekNumber));
}

export function getQuarterTasks(tasks: readonly WeeklyTask[], quarter: QuarterId): WeeklyTask[] {
  return tasks.filter((t) => getWeek(t.weekNumber)?.quarter === quarter);
}
