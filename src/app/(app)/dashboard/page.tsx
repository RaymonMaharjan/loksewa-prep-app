'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { differenceInCalendarDays, format, isSameDay, subDays } from 'date-fns';
import { ArrowRight, Check, Circle, Newspaper, ListChecks, Calendar, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ExamCountdown } from '@/components/dashboard/exam-countdown';
import { SyllabusProgressCard } from '@/components/dashboard/syllabus-progress';
import { useLoksewa } from '@/hooks/use-loksewa';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { gkSyllabusSection } from '@/lib/syllabus';
import { SYLLABUS_PROGRESS_KEY, type SyllabusProgress } from '@/lib/syllabus-progress';
import { cn } from '@/lib/utils';

// Charts pull in all of recharts; load them after the page is interactive.
const PerformanceCharts = dynamic(() => import('@/components/dashboard/performance-charts'), {
  ssr: false,
  loading: () => <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-[330px]" /><Skeleton className="h-[330px]" /></div>,
});

function greeting(h: number) {
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

interface Task { key: string; title: string; detail: string; href: string; done: boolean; icon: typeof Calendar }

export default function DashboardPage() {
  const { history } = useLoksewa();
  const [progress] = useLocalStorage<SyllabusProgress>(SYLLABUS_PROGRESS_KEY, {});
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const stats = useMemo(() => {
    const dates = history.map(h => new Date(h.date));
    const avg = history.length ? Math.round(history.reduce((a, h) => a + (h.score / h.totalQuestions) * 100, 0) / history.length) : null;
    // streak: consecutive days with a test, counting back from today (or yesterday if nothing today yet)
    let streak = 0;
    if (now) {
      let day = dates.some(d => isSameDay(d, now)) ? now : subDays(now, 1);
      while (dates.some(d => isSameDay(d, day))) { streak++; day = subDays(day, 1); }
    }
    const lastMock = history.filter(h => h.type === 'mock-test').map(h => new Date(h.date)).sort((a, b) => +b - +a)[0];
    const quizToday = now ? history.find(h => h.type === 'daily-quiz' && isSameDay(new Date(h.date), now)) : undefined;
    const best = history.length ? Math.round(Math.max(...history.map(h => (h.score / h.totalQuestions) * 100))) : null;
    return { count: history.length, avg, best, streak, lastMock, quizToday };
  }, [history, now]);

  const nextTopic = gkSyllabusSection.topics.find(t => !progress[t.id]);
  const mockDays = stats.lastMock && now ? differenceInCalendarDays(now, stats.lastMock) : null;

  const tasks: Task[] = [
    {
      key: 'quiz', icon: Calendar, href: '/daily-quiz', done: !!stats.quizToday,
      title: stats.quizToday ? 'Daily quiz done' : "Take today's quiz",
      detail: stats.quizToday ? `You scored ${stats.quizToday.score}/${stats.quizToday.totalQuestions}. Come back tomorrow.` : '20 questions, about 15 minutes.',
    },
    {
      key: 'topic', icon: ListChecks, href: '/syllabus', done: !nextTopic,
      title: nextTopic ? 'Study your next syllabus topic' : 'Syllabus complete',
      detail: nextTopic ? nextTopic.label : 'Every topic is ticked off. Focus on mock tests now.',
    },
    {
      key: 'ca', icon: Newspaper, href: '/current-affairs', done: false,
      title: 'Read today’s current affairs',
      detail: 'Five minutes on recent events, with a question on each.',
    },
    {
      key: 'mock', icon: FileText, href: '/mock-test', done: mockDays !== null && mockDays < 7,
      title: mockDays !== null && mockDays < 7 ? 'Weekly mock test done' : 'Sit a full mock test',
      detail: mockDays === null ? 'You have not taken one yet.' : mockDays < 7 ? `Last one ${mockDays === 0 ? 'today' : `${mockDays} day${mockDays > 1 ? 's' : ''} ago`}.` : `Last one ${mockDays} days ago. Time for another.`,
    },
  ];
  const doneCount = tasks.filter(t => t.done).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div>
        <h2 className="text-3xl font-bold md:text-4xl">{now ? greeting(now.getHours()) : 'Welcome'}</h2>
        <p className="mt-1 text-muted-foreground">{now ? format(now, 'EEEE, d MMMM yyyy') : ' '}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-baseline justify-between gap-3">
              <CardTitle className="text-xl">Today’s plan</CardTitle>
              <span className="text-sm text-muted-foreground tabular-nums">{doneCount} of {tasks.length} done</span>
            </div>
            <CardDescription>Small, steady steps beat long cramming sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {tasks.map(t => (
                <li key={t.key}>
                  <Link href={t.href} className="group -mx-2 flex items-center gap-4 rounded-lg px-2 py-3.5 transition-colors hover:bg-muted/70">
                    <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full border', t.done ? 'border-transparent bg-primary text-primary-foreground' : 'text-muted-foreground')}>
                      {t.done ? <Check className="h-4 w-4" aria-label="Done" /> : <Circle className="h-3 w-3" aria-label="Not done" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('block font-medium', t.done && 'text-muted-foreground')}>{t.title}</span>
                      <span className="block truncate text-sm text-muted-foreground">{t.detail}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <ExamCountdown />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="flex flex-col">
          <CardHeader className="pb-3"><CardTitle className="text-xl">Your progress</CardTitle></CardHeader>
          <CardContent className="my-auto">
            <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[
                { label: 'Tests taken', value: String(stats.count) },
                { label: 'Average score', value: stats.avg === null ? '-' : `${stats.avg}%` },
                { label: 'Best score', value: stats.best === null ? '-' : `${stats.best}%` },
                { label: 'Day streak', value: String(stats.streak) },
              ].map(s => (
                <div key={s.label}>
                  <dd className="font-serif text-3xl font-semibold tabular-nums">{s.value}</dd>
                  <dt className="mt-0.5 text-sm text-muted-foreground">{s.label}</dt>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <SyllabusProgressCard />
      </div>

      <PerformanceCharts />
    </div>
  );
}
