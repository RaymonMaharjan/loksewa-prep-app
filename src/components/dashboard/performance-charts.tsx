'use client';

import { useMemo } from 'react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useLoksewa } from '@/hooks/use-loksewa';

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];
const barConfig = { score: { label: 'Score', color: 'hsl(var(--chart-1))' } };

function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function PerformanceCharts() {
  const { history, getRecentScores, getTopicPerformance } = useLoksewa();
  const recent = useMemo(() => getRecentScores(), [history]);
  const topics = useMemo(() => getTopicPerformance().map((t, i) => ({ ...t, fill: COLORS[i % COLORS.length] })), [history]);
  const pieConfig = useMemo(() => Object.fromEntries(topics.map(t => [t.name, { label: t.name, color: t.fill }])), [topics]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Recent scores</CardTitle>
          <CardDescription>Percentage on your last five tests.</CardDescription>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <Empty title="No tests yet" hint="Take a quiz and your scores will appear here." />
          ) : (
            <ChartContainer config={barConfig} className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recent} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                  <YAxis domain={[0, 100]} unit="%" width={44} tickLine={false} axisLine={false} tickMargin={4} fontSize={12} />
                  <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                  <Bar dataKey="score" fill="var(--color-score)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Topic strength</CardTitle>
          <CardDescription>Average performance by topic.</CardDescription>
        </CardHeader>
        <CardContent>
          {topics.length === 0 ? (
            <Empty title="No topic data" hint="Finish a few tests to see which topics need work." />
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <ChartContainer config={pieConfig} className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
                    <Pie data={topics} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} innerRadius={58}>
                      {topics.map((t, i) => <Cell key={i} fill={t.fill} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
              <ul className="space-y-2 text-sm">
                {topics.map(t => (
                  <li key={t.name} className="flex items-center gap-2">
                    <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: t.fill }} />
                    <span className="flex-1 truncate">{t.name}</span>
                    <span className="tabular-nums text-muted-foreground">{t.value}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
