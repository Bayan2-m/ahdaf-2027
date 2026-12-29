import type { CategoryDef, CategoryGroup, Goal, GoalPriority, GoalStatus } from '../types';

export const DEFAULT_CATEGORIES: readonly CategoryDef[] = [
  { id: 'prayer', name: 'المحافظة على الصلوات', group: 'religious' },
  { id: 'quran', name: 'قراءة القرآن وحفظه', group: 'religious' },
  { id: 'adhkar', name: 'أذكار الصباح والمساء', group: 'religious' },
  { id: 'religious-learning', name: 'تعلم أمور دينية', group: 'religious' },
  { id: 'charity', name: 'الصدقة', group: 'religious' },
  { id: 'parents', name: 'بر الوالدين', group: 'religious' },
  { id: 'study', name: 'الدراسة والجامعة', group: 'worldly' },
  { id: 'programming', name: 'البرمجة', group: 'worldly' },
  { id: 'language', name: 'تعلم لغة', group: 'worldly' },
  { id: 'reading', name: 'القراءة', group: 'worldly' },
  { id: 'career', name: 'التطور المهني', group: 'worldly' },
  { id: 'skills', name: 'تطوير المهارات', group: 'worldly' },
  { id: 'time', name: 'تنظيم الوقت', group: 'worldly' },
  { id: 'health', name: 'الصحة والعادات', group: 'worldly' },
  { id: 'family', name: 'العلاقات والأسرة', group: 'worldly' },
  { id: 'hobbies', name: 'الهوايات', group: 'worldly' },
];

export const FALLBACK_CATEGORY: CategoryDef = { id: 'uncategorized', name: 'بدون تصنيف', group: 'worldly' };

export const GROUP_LABELS: Record<CategoryGroup, string> = {
  religious: 'دينية',
  worldly: 'دنيوية',
};

export const STATUS_LABELS: Record<GoalStatus, string> = {
  not_started: 'لم يبدأ',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتمل',
};

export const PRIORITY_OPTIONS: readonly { value: GoalPriority; label: string }[] = [
  { value: 'high', label: 'عالية' },
  { value: 'medium', label: 'متوسطة' },
  { value: 'low', label: 'منخفضة' },
];

export function getAllCategories(custom: readonly CategoryDef[]): CategoryDef[] {
  return [...DEFAULT_CATEGORIES, ...custom];
}

export function findCategory(id: string, all: readonly CategoryDef[]): CategoryDef {
  return all.find((c) => c.id === id) ?? FALLBACK_CATEGORY;
}

export interface GoalProgress {
  done: number;
  total: number;
  percent: number;
}

/** التقدم يُحسب من الخطوات عند وجودها، وإلا من حالة الهدف نفسه. */
export function getGoalProgress(goal: Goal): GoalProgress {
  const total = goal.steps.length;
  if (total === 0) {
    const completed = goal.status === 'completed';
    return { done: completed ? 1 : 0, total: 0, percent: completed ? 100 : 0 };
  }
  const done = goal.steps.filter((s) => s.done).length;
  return { done, total, percent: Math.round((done / total) * 100) };
}

/** عند وجود خطوات تُشتق حالة الهدف منها، فلا يحتاج المستخدم إلى زر إكمال منفصل. */
export function normalizeGoal(goal: Goal): Goal {
  const total = goal.steps.length;
  if (total === 0) return goal;
  const done = goal.steps.filter((s) => s.done).length;
  let status: GoalStatus;
  if (done === total) status = 'completed';
  else if (done > 0) status = 'in_progress';
  else status = goal.status === 'not_started' ? 'not_started' : 'in_progress';
  return status === goal.status ? goal : { ...goal, status };
}
