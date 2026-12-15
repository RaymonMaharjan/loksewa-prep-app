'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const config = { score: { label: 'Score (%)', color: 'hsl(var(--chart-1))' } };

export default function ScoreTrend({ data }: { data: { date: string; score: number }[] }) {
  return (
    <ChartContainer config={config} className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis domain={[0, 100]} unit="%" width={44} tickLine={false} axisLine={false} tickMargin={4} />
          <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="score" fill="var(--color-score)" radius={6} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
