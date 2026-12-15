'use client';

import { useMemo, useState } from 'react';
import { Check, ExternalLink, FileStack, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/use-local-storage';

interface Paper {
  id: string;
  title: string;
  commission: string;
  level: string;
  year: string;
  url: string;
  attempted: boolean;
}

const COMMISSIONS = ['Public Service Commission', 'Teacher Service Commission', 'Bank / Institution', 'Other'];
const ALL = 'all';

function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export default function OldQuestionsPage() {
  const [papers, setPapers] = useLocalStorage<Paper[]>('loksewaOldQuestions', []);
  const [fCommission, setFCommission] = useState(ALL);
  const [fLevel, setFLevel] = useState(ALL);
  const [form, setForm] = useState({ title: '', commission: COMMISSIONS[0], level: '', year: '', url: '' });
  const [urlError, setUrlError] = useState('');

  const levels = useMemo(() => Array.from(new Set(papers.map(p => p.level).filter(Boolean))).sort(), [papers]);
  const shown = papers
    .filter(p => (fCommission === ALL || p.commission === fCommission) && (fLevel === ALL || p.level === fLevel))
    .sort((a, b) => b.year.localeCompare(a.year));

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const url = form.url.trim() ? safeUrl(form.url.trim()) : '';
    if (url === null) { setUrlError('Enter a valid http(s) link.'); return; }
    setUrlError('');
    setPapers(p => [...p, { id: crypto.randomUUID(), ...form, title: form.title.trim(), url, attempted: false }]);
    setForm(f => ({ ...f, title: '', url: '' }));
  };

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2"><FileStack className="h-7 w-7 text-primary" />Old Questions</h1>
          <p className="text-muted-foreground mt-1">Collect past papers in one place. Save a link, filter by commission and level, and track which ones you've attempted.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-start">
          <Card>
            <CardHeader><CardTitle>Add paper</CardTitle><CardDescription>Link to a paper you found (PSC website, PDF, Drive…).</CardDescription></CardHeader>
            <CardContent>
              <form onSubmit={add} className="space-y-3">
                <div className="space-y-1"><Label htmlFor="op-title">Title</Label><Input id="op-title" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Section Officer 2081 – First Paper" /></div>
                <div className="space-y-1">
                  <Label>Commission</Label>
                  <Select value={form.commission} onValueChange={v => setForm({ ...form, commission: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{COMMISSIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1"><Label htmlFor="op-level">Level</Label><Input id="op-level" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} placeholder="e.g. 5" /></div>
                  <div className="space-y-1"><Label htmlFor="op-year">Year</Label><Input id="op-year" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} placeholder="e.g. 2082" /></div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="op-url">Link (optional)</Label>
                  <Input id="op-url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://…" />
                  {urlError && <p className="text-xs text-destructive">{urlError}</p>}
                </div>
                <Button type="submit" className="w-full"><Plus className="h-4 w-4 mr-1" />Add</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Your papers ({shown.length})</CardTitle>
              <div className="flex flex-wrap gap-3 pt-2">
                <Select value={fCommission} onValueChange={setFCommission}>
                  <SelectTrigger className="w-[220px]"><SelectValue placeholder="Commission" /></SelectTrigger>
                  <SelectContent><SelectItem value={ALL}>All commissions</SelectItem>{COMMISSIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={fLevel} onValueChange={setFLevel}>
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Level" /></SelectTrigger>
                  <SelectContent><SelectItem value={ALL}>All levels</SelectItem>{levels.map(l => <SelectItem key={l} value={l}>Level {l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {shown.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center space-y-2">
                  <FileStack className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="font-medium">{papers.length === 0 ? 'Your library is empty' : 'No papers match these filters'}</p>
                  <p className="text-sm text-muted-foreground">{papers.length === 0 ? 'Add a paper with the form to start building your collection.' : 'Try choosing “All commissions” or “All levels”.'}</p>
                </div>
              ) : (
                <ul className="divide-y">
                  {shown.map(p => (
                    <li key={p.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium truncate">{p.title}</div>
                        <div className="text-xs text-muted-foreground">{p.commission}{p.level && ` · Level ${p.level}`}{p.year && ` · ${p.year}`}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant={p.attempted ? 'secondary' : 'outline'} size="sm" aria-pressed={p.attempted} onClick={() => setPapers(all => all.map(x => x.id === p.id ? { ...x, attempted: !x.attempted } : x))}>
                          {p.attempted && <Check className="h-4 w-4 mr-1" />}{p.attempted ? 'Attempted' : 'Mark attempted'}
                        </Button>
                        {p.url && <Button asChild variant="ghost" size="icon" aria-label="Open paper"><a href={p.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a></Button>}
                        <Button variant="ghost" size="icon" aria-label="Delete paper" onClick={() => setPapers(all => all.filter(x => x.id !== p.id))}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
