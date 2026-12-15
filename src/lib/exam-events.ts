export type EventType = 'exam' | 'form-opens' | 'single-fee' | 'double-fee' | 'result' | 'other';

export interface ExamEvent {
  id: string;
  title: string;
  date: string; // yyyy-MM-dd
  type: EventType;
}

export const EVENT_TYPES: Record<EventType, { label: string; dot: string; badge: string; chip: string }> = {
  exam: { label: 'Exam', dot: 'bg-blue-500', badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300', chip: 'bg-blue-500/20 text-blue-800 dark:text-blue-200' },
  'form-opens': { label: 'Form opens', dot: 'bg-green-500', badge: 'bg-green-500/15 text-green-700 dark:text-green-300', chip: 'bg-green-500/20 text-green-800 dark:text-green-200' },
  'single-fee': { label: 'Single-fee last day', dot: 'bg-amber-500', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', chip: 'bg-amber-500/20 text-amber-800 dark:text-amber-200' },
  'double-fee': { label: 'Double-fee last day', dot: 'bg-red-500', badge: 'bg-red-500/15 text-red-700 dark:text-red-300', chip: 'bg-red-500/20 text-red-800 dark:text-red-200' },
  result: { label: 'Result', dot: 'bg-purple-500', badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300', chip: 'bg-purple-500/20 text-purple-800 dark:text-purple-200' },
  other: { label: 'Other', dot: 'bg-gray-400', badge: 'bg-gray-500/15 text-gray-700 dark:text-gray-300', chip: 'bg-gray-500/20 text-gray-800 dark:text-gray-200' },
};

export const EXAM_EVENTS_KEY = 'loksewaExamEvents';

/** Whole days from today (local) to the given yyyy-MM-dd date. Negative = past. */
export function daysUntil(dateStr: string, now = new Date()): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function countdownLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `${days} days left`;
  return `${Math.abs(days)}d ago`;
}
