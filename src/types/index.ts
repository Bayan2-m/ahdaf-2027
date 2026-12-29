export type AvatarKey =
  | 'leaf'
  | 'sprout'
  | 'sun'
  | 'moon'
  | 'mountain'
  | 'feather'
  | 'flower'
  | 'star';

export interface Profile {
  id: string;
  name: string;
  avatar: AvatarKey;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileInput {
  name: string;
  avatar: AvatarKey;
  color: string;
}

export type QuarterId = 1 | 2 | 3 | 4;

export type GoalStatus = 'not_started' | 'in_progress' | 'completed';
export type GoalPriority = 'high' | 'medium' | 'low';
export type CategoryGroup = 'religious' | 'worldly';

export interface CategoryDef {
  id: string;
  name: string;
  group: CategoryGroup;
}

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  quarter: QuarterId | null;
  week: number | null;
  priority: GoalPriority;
  status: GoalStatus;
  startDate: string | null;
  targetDate: string | null;
  notes: string;
  steps: GoalStep[];
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  name: string;
  createdAt: string;
}

/** مهمة أسبوعية: نظام مستقل عن خطوات الأهداف. */
export interface WeeklyTask {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  dueDate: string | null;
  priority: GoalPriority;
  goalId: string | null;
  done: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyReview {
  weekNumber: number;
  achievements: string;
  missed: string;
  challenges: string;
  lessons: string;
  nextImprove: string;
  rating: number | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuarterReview {
  quarter: QuarterId;
  successes: string;
  challenges: string;
  lessons: string;
  keepDoing: string;
  changeNext: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reflection {
  id: string;
  feelings: string;
  gratitude: string;
  improve: string;
  message: string;
  freeText: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinalLetter {
  journey: string;
  achievements: string;
  challenges: string;
  learned: string;
  habits: string;
  improve: string;
  gratitude: string;
  advice: string;
  freeText: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserData {
  finalLetter: FinalLetter | null;
  goals: Goal[];
  habits: Habit[];
  customCategories: CategoryDef[];
  weeklyTasks: WeeklyTask[];
  weeklyReviews: WeeklyReview[];
  quarterReviews: QuarterReview[];
  reflections: Reflection[];
}
