import {
  BarChart2, BookCheck, Calendar, CalendarClock, FileStack, FileText, FlaskConical,
  Globe, LayoutDashboard, ListChecks, Newspaper, Wand, type LucideIcon,
} from 'lucide-react';

export interface NavItem { href: string; label: string; icon: LucideIcon }
export interface NavGroup { label: string | null; items: NavItem[] }

/** Sidebar structure, ordered the way an aspirant works: plan → learn → practice → review. */
export const NAV_GROUPS: NavGroup[] = [
  { label: null, items: [{ href: '/dashboard', label: 'Today', icon: LayoutDashboard }] },
  {
    label: 'Plan',
    items: [
      { href: '/exam-planner', label: 'Exam Planner', icon: CalendarClock },
      { href: '/syllabus', label: 'Syllabus', icon: ListChecks },
      { href: '/study-plan', label: 'Study Plan', icon: Wand },
      { href: '/routine', label: 'Daily Routine', icon: BookCheck },
    ],
  },
  {
    label: 'Learn',
    items: [
      { href: '/current-affairs', label: 'Current Affairs', icon: Newspaper },
      { href: '/old-questions', label: 'Old Questions', icon: FileStack },
    ],
  },
  {
    label: 'Practice',
    items: [
      { href: '/daily-quiz', label: 'Daily Quiz', icon: Calendar },
      { href: '/mock-test', label: 'Mock Test', icon: FileText },
      { href: '/custom-test', label: 'Custom Test', icon: FlaskConical },
      { href: '/gk-iq', label: 'GK & IQ', icon: Globe },
    ],
  },
  { label: 'Review', items: [{ href: '/performance', label: 'Performance', icon: BarChart2 }] },
];

const EXTRA_TITLES: Record<string, string> = {
  '/gk-quiz': 'GK Quiz',
  '/iq-test': 'IQ Test',
  '/daily-mock-test': 'Daily Mock Test',
  '/feedback': 'Feedback',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export function titleFor(pathname: string): string {
  const all = NAV_GROUPS.flatMap(g => g.items);
  const hit = all.find(i => pathname === i.href || pathname.startsWith(i.href + '/'));
  if (hit) return hit.label;
  const extra = Object.keys(EXTRA_TITLES).find(k => pathname.startsWith(k));
  return extra ? EXTRA_TITLES[extra] : 'Loksewa Prep';
}

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}
