'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMemo } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useLoksewa, type TestResult } from '@/hooks/use-loksewa';

const ScoreTrend = dynamic(() => import('@/components/dashboard/score-trend'), { ssr: false, loading: () => <Skeleton className="h-[280px]" /> });
const PerformanceCharts = dynamic(() => import('@/components/dashboard/performance-charts'), { ssr: false, loading: () => <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-[330px]" /><Skeleton className="h-[330px]" /></div> });

const TYPE_LABEL: Record<TestResult['type'], string> = {
  'daily-quiz': 'Daily quiz',
  'mock-test': 'Mock test',
  'custom-test': 'Custom test',
  'iq-test': 'IQ test',
};

export default function PerformancePage() {
  const { history, getScoresOverTime } = useLoksewa();
  const trend = useMemo(getScoresOverTime, [history]);
  const recent = useMemo(() => history.slice().sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 25), [history]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Performance</h2>
        <p className="mt-1 text-muted-foreground">See how you are trending and which topics need more work.</p>
      </div>

      {history.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <p className="font-serif text-xl font-semibold">No results yet</p>
            <p className="max-w-md text-muted-foreground">Finish a quiz or mock test and your scores, trend and weak topics will show up here.</p>
            <Button asChild><Link href="/daily-quiz">Take the daily quiz</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Average score by month</CardTitle>
              <CardDescription>Across every test you have taken.</CardDescription>
            </CardHeader>
            <CardContent><ScoreTrend data={trend} /></CardContent>
          </Card>

          <PerformanceCharts />

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Test history</CardTitle>
              <CardDescription>Your {recent.length} most recent attempts.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {recent.map(r => {
                  const pct = Math.round((r.score / r.totalQuestions) * 100);
                  return (
                    <li key={r.id} className="flex items-center gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{TYPE_LABEL[r.type] ?? r.type}</p>
                        <p className="truncate text-sm text-muted-foreground">{format(new Date(r.date), 'd MMM yyyy, h:mm a')}{r.topics.length > 0 && ` · ${r.topics.slice(0, 2).join(', ')}${r.topics.length > 2 ? '…' : ''}`}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold tabular-nums">{r.score.toFixed(1)} / {r.totalQuestions}</p>
                        <p className={pct >= 60 ? 'text-sm text-green-700 dark:text-green-400' : 'text-sm text-muted-foreground'}>{pct}%</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
