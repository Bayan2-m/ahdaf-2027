import type { Goal, QuarterId } from '../types';
import { getGoalProgress } from './goals';

export interface GoalSummary {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  percent: number;
}

/** نسبة الإنجاز الإجمالية: متوسط تقدم الأهداف، ويساوي نسبة المكتملة عند عدم وجود خطوات. */
export function summarizeGoals(goals: readonly Goal[]): GoalSummary {
  const total = goals.length;
  const completed = goals.filter((g) => g.status === 'completed').length;
  const inProgress = goals.filter((g) => g.status === 'in_progress').length;
  const notStarted = goals.filter((g) => g.status === 'not_started').length;
  const percent =
    total === 0 ? 0 : Math.round(goals.reduce((sum, g) => sum + getGoalProgress(g).percent, 0) / total);
  return { total, completed, inProgress, notStarted, percent };
}

export function getQuarterGoals(goals: readonly Goal[], quarter: QuarterId): Goal[] {
  return goals.filter((g) => g.quarter === quarter);
}

export function getWeekGoals(goals: readonly Goal[], week: number): Goal[] {
  return goals.filter((g) => g.week === week);
}
