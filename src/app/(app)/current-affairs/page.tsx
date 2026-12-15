'use client';

import { useState } from 'react';
import { Check, Info, Loader2, Newspaper, RefreshCw, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { generateCurrentAffairs, type GenerateCurrentAffairsInput, type GenerateCurrentAffairsOutput } from '@/ai/flows/generate-current-affairs';
import { cn } from '@/lib/utils';

type Category = GenerateCurrentAffairsInput['category'];
type Item = GenerateCurrentAffairsOutput['items'][0];
const CATEGORIES: Category[] = ['Nepal', 'International', 'Economy', 'Science & Environment', 'Sports'];
const CACHE_KEY = 'loksewaCurrentAffairs';

export default function CurrentAffairsPage() {
  const { toast } = useToast();
  const [category, setCategory] = useState<Category>('Nepal');
  const [loading, setLoading] = useState(false);
  const [cache, setCache] = useLocalStorage<Partial<Record<Category, { items: Item[]; at: string }>>>(CACHE_KEY, {});
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const current = cache[category];
  const answeredCount = current ? current.items.filter((_, i) => answers[`${category}-${i}`]).length : 0;
  const correctCount = current ? current.items.filter((it, i) => answers[`${category}-${i}`] === it.correctAnswer).length : 0;

  const load = async () => {
    setLoading(true);
    try {
      const res = await generateCurrentAffairs({ category, count: 6 });
      setCache(c => ({ ...c, [category]: { items: res.items, at: new Date().toISOString() } }));
      setAnswers({});
    } catch (e) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Could not generate current affairs', description: 'Please try again in a moment.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2"><Newspaper className="h-7 w-7 text-primary" />Current Affairs</h1>
          <p className="text-muted-foreground mt-1">Short exam-focused updates, each with one quick question to lock it in.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select value={category} onValueChange={v => { setCategory(v as Category); setAnswers({}); }}>
            <SelectTrigger className="w-[220px]" aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Button onClick={load} disabled={loading} variant={current ? 'outline' : 'default'}>
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : current ? <RefreshCw className="h-4 w-4 mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
            {loading ? 'Writing…' : current ? 'Get fresh items' : 'Generate digest'}
          </Button>
          {current && !loading && <span className="text-sm text-muted-foreground">Updated {new Date(current.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>}
          {current && answeredCount > 0 && <span className="ml-auto text-sm font-medium tabular-nums">Score: {correctCount}/{answeredCount}</span>}
        </div>

        <p className="flex items-start gap-2 text-sm text-muted-foreground"><Info className="h-4 w-4 mt-0.5 shrink-0" />Written by AI, so double-check important facts against a newspaper or official source.</p>

        {loading && (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        )}

        {!current && !loading && (
          <div className="rounded-xl border border-dashed p-10 text-center space-y-3">
            <Newspaper className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="font-medium">No digest for “{category}” yet</p>
            <p className="text-sm text-muted-foreground">Generate a set of recent, exam-relevant updates with a question on each.</p>
            <Button onClick={load}><Sparkles className="h-4 w-4 mr-2" />Generate digest</Button>
          </div>
        )}

        <div className={cn("grid gap-4 md:grid-cols-2", loading && "hidden")}>
          {current?.items.map((item, i) => {
            const key = `${category}-${i}`;
            const picked = answers[key];
            return (
              <Card key={key}>
                <CardHeader>
                  <CardDescription>{item.period}</CardDescription>
                  <CardTitle className="text-lg leading-snug">{item.headline}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm leading-relaxed">{item.summary}</p>
                  <div className="border-t pt-3 space-y-2">
                    <p className="text-sm font-medium">{item.question}</p>
                    {item.options.map(opt => {
                      const isCorrect = opt === item.correctAnswer;
                      return (
                        <button
                          key={opt}
                          disabled={!!picked}
                          onClick={() => setAnswers(a => ({ ...a, [key]: opt }))}
                          className={cn(
                            'w-full text-left text-sm rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            !picked && 'hover:border-primary',
                            picked && isCorrect && 'border-green-600 bg-green-500/15',
                            picked === opt && !isCorrect && 'border-red-600 bg-red-500/15',
                            picked && !isCorrect && picked !== opt && 'opacity-60'
                          )}
                        >
                          <span>{opt}</span>
                          {picked && isCorrect && <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" aria-label="Correct answer" />}
                          {picked === opt && !isCorrect && <X className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-label="Your answer, incorrect" />}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
