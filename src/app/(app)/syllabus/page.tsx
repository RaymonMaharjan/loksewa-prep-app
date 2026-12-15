'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { gkSyllabusSection } from '@/lib/syllabus';
import { SYLLABUS_PROGRESS_KEY, type SyllabusProgress } from '@/lib/syllabus-progress';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'todo' | 'done';

export default function SyllabusPage() {
  const [progress, setProgress] = useLocalStorage<SyllabusProgress>(SYLLABUS_PROGRESS_KEY, {});
  const [filter, setFilter] = useState<Filter>('all');
  const { topics, title } = gkSyllabusSection;
  const done = topics.filter(t => progress[t.id]).length;
  const pct = Math.round((done / topics.length) * 100);
  const shown = topics.filter(t => filter === 'all' || (filter === 'done' ? progress[t.id] : !progress[t.id]));

  const toggle = (id: string, checked: boolean) => setProgress(p => ({ ...p, [id]: checked }));
  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: topics.length },
    { key: 'todo', label: 'To do', count: topics.length - done },
    { key: 'done', label: 'Done', count: done },
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Syllabus Tracker</h1>
          <p className="text-muted-foreground mt-1">Tick off topics as you finish them. Your progress is saved on this device.</p>
        </div>

        <Card>
          <CardHeader className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <CardTitle className="text-lg">{title}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">{done} of {topics.length} topics covered</p>
              </div>
              <span className="text-3xl font-bold tabular-nums">{pct}%</span>
            </div>
            <Progress value={pct} className="h-3" />
            {pct === 100 && (
              <p className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-300"><PartyPopper className="h-4 w-4" />Syllabus complete. Switch to mock tests to sharpen speed.</p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="Filter topics" className="inline-flex rounded-lg bg-muted p-1">
                {filters.map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    aria-pressed={filter === f.key}
                    className={cn('rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', filter === f.key ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {f.label} <span className="tabular-nums text-muted-foreground">{f.count}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => setProgress(Object.fromEntries(topics.map(t => [t.id, true])))}>Mark all done</Button>
                <Button variant="ghost" size="sm" disabled={done === 0} onClick={() => setProgress({})}>Reset</Button>
              </div>
            </div>

            {shown.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">{filter === 'done' ? 'No topics completed yet.' : 'Nothing left to do here.'}</p>
            ) : (
              <ul className="space-y-2">
                {shown.map(t => (
                  <li key={t.id} className={cn('flex items-center gap-3 rounded-lg border p-3 transition-colors', progress[t.id] ? 'bg-muted/40' : 'bg-card hover:border-primary/60')}>
                    <Checkbox id={`topic-${t.id}`} checked={!!progress[t.id]} onCheckedChange={c => toggle(t.id, c === true)} className="h-5 w-5" />
                    <label htmlFor={`topic-${t.id}`} className="flex-1 cursor-pointer text-sm leading-snug">
                      <span className={cn(progress[t.id] && 'text-muted-foreground line-through')}>{t.label}</span>
                    </label>
                    <Button asChild variant="outline" size="sm" className="shrink-0"><Link href="/custom-test" aria-label={`Practice: ${t.label}`}>Practice</Link></Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
