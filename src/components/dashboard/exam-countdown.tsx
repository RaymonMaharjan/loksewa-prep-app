'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import { BS_MONTHS_NP, adKeyToBs, npDigits } from '@/lib/bs-calendar';
import { CALENDAR_MODE_KEY, type CalendarMode } from '@/lib/calendar-mode';
import { EVENT_TYPES, EXAM_EVENTS_KEY, countdownLabel, daysUntil, type ExamEvent } from '@/lib/exam-events';

export function ExamCountdown() {
  const [events] = useLocalStorage<ExamEvent[]>(EXAM_EVENTS_KEY, []);
  const [mode] = useLocalStorage<CalendarMode>(CALENDAR_MODE_KEY, 'ad');
  const upcoming = events.filter(e => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-lg"><CalendarClock className="h-5 w-5 text-primary" />Upcoming deadlines</CardTitle>
        <Button asChild variant="ghost" size="sm"><Link href="/exam-planner">Planner</Link></Button>
      </CardHeader>
      <CardContent className="flex-1">
        {upcoming.length === 0 ? (
          <div className="rounded-lg border border-dashed p-5 text-center space-y-3">
            <p className="text-sm text-muted-foreground">No exams or deadlines yet. Add one to see a countdown here.</p>
            <Button asChild size="sm"><Link href="/exam-planner">Add exam date</Link></Button>
          </div>
        ) : (
          <ul className="space-y-1">
            {upcoming.map(ev => {
              const d = daysUntil(ev.date);
              const bs = mode === 'bs' ? adKeyToBs(ev.date) : null;
              return (
                <li key={ev.id} className="flex items-center gap-3 rounded-lg p-2">
                  <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-muted leading-none">
                    <span className="text-[11px] uppercase text-muted-foreground">{bs ? BS_MONTHS_NP[bs.m] : format(new Date(ev.date + 'T00:00:00'), 'MMM')}</span>
                    <span className="text-lg font-bold">{bs ? npDigits(bs.d) : format(new Date(ev.date + 'T00:00:00'), 'd')}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block line-clamp-2 font-medium text-sm leading-snug">{ev.title}</span>
                    <span className="text-xs text-muted-foreground">{EVENT_TYPES[ev.type].label}</span>
                  </span>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium', d <= 3 ? 'bg-destructive/15 text-red-700 dark:text-red-300' : EVENT_TYPES[ev.type].badge)}>{countdownLabel(d)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
