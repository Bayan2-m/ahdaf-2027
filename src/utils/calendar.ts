import type { QuarterId } from '../types';
import { formatArabicDate } from './date';

export const YEAR = 2027;
export const WEEKS_PER_QUARTER = 12;
export const TOTAL_WEEKS = 48;
const DAY_MS = 86_400_000;

export type TimeStatus = 'upcoming' | 'current' | 'past';

export interface QuarterInfo {
  id: QuarterId;
  label: string;
  name: string;
  description: string;
  months: string;
  color: string;
}

export const QUARTERS: readonly QuarterInfo[] = [
  {
    id: 1,
    label: 'الربع الأول',
    name: 'البداية',
    description: 'ابدأ بخطوات واضحة، ورتّب أولوياتك لهذه السنة.',
    months: 'يناير – مارس',
    color: '#A8B9A1',
  },
  {
    id: 2,
    label: 'الربع الثاني',
    name: 'النمو',
    description: 'تابع ما بدأته، وامنح ما يحتاج وقتاً أطول مساحته.',
    months: 'أبريل – يونيو',
    color: '#7F9C84',
  },
  {
    id: 3,
    label: 'الربع الثالث',
    name: 'الاستمرار',
    description: 'حافظ على الإيقاع، واجعل العادات الجيدة جزءاً من يومك.',
    months: 'يوليو – سبتمبر',
    color: '#C4A77D',
  },
  {
    id: 4,
    label: 'الربع الرابع',
    name: 'الحصاد',
    description: 'انظر إلى ما أنجزته، وقدّر كل خطوة وصلت إليها.',
    months: 'أكتوبر – ديسمبر',
    color: '#344C3C',
  },
];

export function getQuarter(id: QuarterId): QuarterInfo {
  return QUARTERS[id - 1];
}

export function parseQuarterId(value: string | undefined): QuarterId | null {
  const n = Number(value);
  return [1, 2, 3, 4].includes(n) ? (n as QuarterId) : null;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

/** فرق الأيام بين يومين تقويميين، ويتحمل تغيّر التوقيت الصيفي. */
export function diffDays(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

export const YEAR_START = new Date(YEAR, 0, 1);

export interface WeekInfo {
  number: number;
  quarter: QuarterId;
  start: Date;
  end: Date;
}

/**
 * 48 أسبوعاً متتالية، كل أسبوع 7 أيام، ويبدأ الأسبوع الأول في 1 يناير 2027.
 * الأيام المتبقية بعد الأسبوع 48 (3 ديسمبر – 31 ديسمبر) للمراجعة السنوية.
 */
export const WEEKS: readonly WeekInfo[] = Array.from({ length: TOTAL_WEEKS }, (_, index) => {
  const start = addDays(YEAR_START, index * 7);
  return {
    number: index + 1,
    quarter: (Math.floor(index / WEEKS_PER_QUARTER) + 1) as QuarterId,
    start,
    end: addDays(start, 6),
  };
});

export function getWeek(number: number): WeekInfo | null {
  if (!Number.isInteger(number) || number < 1 || number > TOTAL_WEEKS) return null;
  return WEEKS[number - 1];
}

export function getQuarterWeeks(id: QuarterId): WeekInfo[] {
  return WEEKS.filter((week) => week.quarter === id);
}

export function getQuarterRange(id: QuarterId): { start: Date; end: Date } {
  const weeks = getQuarterWeeks(id);
  return { start: weeks[0].start, end: weeks[weeks.length - 1].end };
}

function statusForRange(start: Date, end: Date, today: Date): TimeStatus {
  const t = startOfDay(today).getTime();
  if (t < start.getTime()) return 'upcoming';
  if (t > end.getTime()) return 'past';
  return 'current';
}

export function getWeekStatus(week: WeekInfo, today: Date): TimeStatus {
  return statusForRange(week.start, week.end, today);
}

export function getQuarterStatus(id: QuarterId, today: Date): TimeStatus {
  const range = getQuarterRange(id);
  return statusForRange(range.start, range.end, today);
}

export function getWeeksPassed(today: Date): number {
  return WEEKS.filter((week) => getWeekStatus(week, today) === 'past').length;
}

export type YearPhase =
  | { kind: 'before'; daysUntilStart: number }
  | { kind: 'week'; week: WeekInfo }
  | { kind: 'reflection' };

export function getYearPhase(today: Date): YearPhase {
  const days = diffDays(YEAR_START, today);
  if (days < 0) return { kind: 'before', daysUntilStart: -days };
  const index = Math.floor(days / 7);
  if (index < TOTAL_WEEKS) return { kind: 'week', week: WEEKS[index] };
  return { kind: 'reflection' };
}

export function formatRange(start: Date, end: Date): string {
  return `${formatArabicDate(start, { day: 'numeric', month: 'long' })} – ${formatArabicDate(end, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })}`;
}
