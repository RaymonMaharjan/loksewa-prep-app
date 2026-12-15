'use client';

import Link from 'next/link';
import { ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { gkSyllabusSection } from '@/lib/syllabus';
import { SYLLABUS_PROGRESS_KEY, type SyllabusProgress } from '@/lib/syllabus-progress';

export function SyllabusProgressCard() {
  const [progress] = useLocalStorage<SyllabusProgress>(SYLLABUS_PROGRESS_KEY, {});
  const total = gkSyllabusSection.topics.length;
  const done = gkSyllabusSection.topics.filter(t => progress[t.id]).length;
  const pct = Math.round((done / total) * 100);
  const next = gkSyllabusSection.topics.find(t => !progress[t.id]);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-lg"><ListChecks className="h-5 w-5 text-primary" />Syllabus progress</CardTitle>
        <Button asChild variant="ghost" size="sm"><Link href="/syllabus">Open</Link></Button>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-sm text-muted-foreground">{done} of {total} topics covered</span>
            <span className="text-2xl font-bold tabular-nums">{pct}%</span>
          </div>
          <Progress value={pct} className="h-2.5" />
        </div>
        {next ? (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Study next</p>
            <p className="text-sm line-clamp-2">{next.label}</p>
          </div>
        ) : (
          <p className="text-sm font-medium">All topics covered. Time for mock tests!</p>
        )}
      </CardContent>
    </Card>
  );
}
