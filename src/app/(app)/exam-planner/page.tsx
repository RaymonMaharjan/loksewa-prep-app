'use client';

import { useMemo, useState } from 'react';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns';
import { CalendarPlus, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import { EVENT_TYPES, EXAM_EVENTS_KEY, countdownLabel, daysUntil, type EventType, type ExamEvent } from '@/lib/exam-events';
import {
  BS_MONTHS_EN, BS_MONTHS_NP, BS_WEEKDAYS_NP, BS_WEEKDAYS_NP_SHORT, adKeyToBs, adToBs, bsMonthLength, bsToAd,
  formatBs, npDigits, shiftBsMonth,
} from '@/lib/bs-calendar';
import { CALENDAR_MODE_KEY, type CalendarMode } from '@/lib/calendar-mode';
import { DatePicker } from '@/components/planner/date-picker';

const toDate = (s: string) => new Date(s + 'T00:00:00');
const AD_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ExamPlannerPage() {
  const [events, setEvents] = useLocalStorage<ExamEvent[]>(EXAM_EVENTS_KEY, []);
  const [mode, setMode] = useLocalStorage<CalendarMode>(CALENDAR_MODE_KEY, 'ad');
  const isBs = mode === 'bs';

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const [month, setMonth] = useState(() => startOfMonth(today)); // A.D. month being viewed
  const [bsView, setBsView] = useState(() => {
    const b = adToBs(today);
    return { y: b?.y ?? 2083, m: b?.m ?? 0 };
  }); // B.S. month being viewed
  const [selected, setSelected] = useState(todayStr);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayStr);
  const [dateMode, setDateMode] = useState<CalendarMode>('ad'); // which calendar the dialog uses to pick the date
  const [type, setType] = useState<EventType>('exam');

  // Cells are always real A.D. dates; the mode only changes how they are labelled and which month is shown.
  const days = useMemo(() => {
    if (!isBs) return eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) });
    const first = bsToAd({ ...bsView, d: 1 });
    const last = bsToAd({ ...bsView, d: bsMonthLength(bsView.y, bsView.m) });
    return eachDayOfInterval({ start: startOfWeek(first), end: endOfWeek(last) });
  }, [isBs, month, bsView]);

  const byDate = useMemo(() => {
    const map: Record<string, ExamEvent[]> = {};
    events.forEach(e => (map[e.date] ||= []).push(e));
    return map;
  }, [events]);
  const upcoming = useMemo(() => events.filter(e => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)), [events]);

  const switchMode = (next: CalendarMode) => {
    if (next === mode) return;
    // keep the selected day as the anchor so the view doesn't jump
    const sel = toDate(selected);
    const b = adToBs(sel);
    if (next === 'bs' && b) setBsView({ y: b.y, m: b.m });
    if (next === 'ad') setMonth(startOfMonth(sel));
    setMode(next);
  };

  const goToday = () => {
    const b = adToBs(new Date());
    if (b) setBsView({ y: b.y, m: b.m });
    setMonth(startOfMonth(new Date()));
    setSelected(todayStr);
  };
  const showDate = (key: string) => {
    setSelected(key);
    const b = adKeyToBs(key);
    if (b) setBsView({ y: b.y, m: b.m });
    setMonth(startOfMonth(toDate(key)));
  };
  const prev = () => (isBs ? setBsView(v => shiftBsMonth(v, -1) ?? v) : setMonth(m => addMonths(m, -1)));
  const next = () => (isBs ? setBsView(v => shiftBsMonth(v, 1) ?? v) : setMonth(m => addMonths(m, 1)));

  const openAdd = (forDate?: string) => {
    setDate(forDate ?? selected);
    setDateMode(mode); // start in whichever calendar you are viewing
    setOpen(true);
  };

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setEvents(prev => [...prev, { id: crypto.randomUUID(), title: title.trim(), date, type }]);
    setTitle('');
    showDate(date);
    setOpen(false);
  };

  const selectedEvents = byDate[selected] ?? [];
  const selectedBs = adKeyToBs(selected);
  const dateBs = date ? adKeyToBs(date) : null;

  // Month heading + A.D. span shown under it in B.S. mode
  const heading = isBs ? `${BS_MONTHS_NP[bsView.m]} ${npDigits(bsView.y)}` : format(month, 'MMMM yyyy');
  const subheading = isBs
    ? `${BS_MONTHS_EN[bsView.m]} ${bsView.y} B.S. · ${format(days.find(d => adToBs(d)?.m === bsView.m) ?? days[0], 'd MMM')} – ${format([...days].reverse().find(d => adToBs(d)?.m === bsView.m) ?? days[days.length - 1], 'd MMM yyyy')}`
    : null;
  const atMin = isBs && shiftBsMonth(bsView, -1) === null;
  const atMax = isBs && shiftBsMonth(bsView, 1) === null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Exam Planner</h2>
          <p className="text-muted-foreground mt-1">Never miss a form deadline. Add exams, single and double fee dates, and results.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" onClick={() => { setDate(selected); setDateMode(mode); }}><CalendarPlus className="h-5 w-5 mr-2" />Add event</Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={addEvent} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Add event</DialogTitle>
                <DialogDescription>For example: “Section Officer – single fee last day”.</DialogDescription>
              </DialogHeader>
              <div className="space-y-2"><Label htmlFor="ev-title">What is it?</Label><Input id="ev-title" autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Vacancy or exam name" required /></div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Date</Label>
                  <div role="group" aria-label="Date type" className="inline-flex rounded-md bg-muted p-0.5">
                    {([['ad', 'A.D.'], ['bs', 'B.S. (वि.सं.)']] as const).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setDateMode(k)}
                        aria-pressed={dateMode === k}
                        className={cn('rounded px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', dateMode === k ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}
                      >{label}</button>
                    ))}
                  </div>
                </div>
                <DatePicker key={dateMode} calendar={dateMode} value={date || todayStr} onChange={k => /^\d{4}-\d{2}-\d{2}$/.test(k) && setDate(k)} />
                {date && (
                  <p className="text-xs text-muted-foreground" aria-live="polite">
                    {dateMode === 'ad'
                      ? dateBs && `B.S. ${formatBs(dateBs, 'np')} (${formatBs(dateBs)})`
                      : `A.D. ${format(toDate(date), 'EEEE, d MMMM yyyy')}`}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={v => setType(v as EventType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(EVENT_TYPES).map(([k, v]) => <SelectItem key={k} value={k}><span className="flex items-center gap-2"><span className={cn('h-2.5 w-2.5 rounded-full', v.dot)} />{v.label}</span></SelectItem>)}</SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit">Save event</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6 min-w-0">
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
              <div>
                <CardTitle className="text-xl">{heading}</CardTitle>
                {subheading && <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div role="group" aria-label="Calendar type" className="inline-flex rounded-lg bg-muted p-1">
                  {([['ad', 'English'], ['bs', 'नेपाली']] as const).map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => switchMode(k)}
                      aria-pressed={mode === k}
                      className={cn('rounded-md px-3 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', mode === k ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}
                    >{label}</button>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={goToday}>{isBs ? 'आज' : 'Today'}</Button>
                <div className="flex">
                  <Button variant="ghost" size="icon" aria-label="Previous month" disabled={atMin} onClick={prev}><ChevronLeft className="h-5 w-5" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Next month" disabled={atMax} onClick={next}><ChevronRight className="h-5 w-5" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 text-center text-xs font-medium text-muted-foreground pb-2">
                {(isBs ? BS_WEEKDAYS_NP_SHORT : AD_WEEKDAYS).map(d => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-px rounded-lg overflow-hidden border bg-border">
                {days.map(day => {
                  const key = format(day, 'yyyy-MM-dd');
                  const dayEvents = byDate[key] ?? [];
                  const isToday = key === todayStr;
                  const isSelected = key === selected;
                  const bs = adToBs(day);
                  const inMonth = isBs ? bs?.y === bsView.y && bs?.m === bsView.m : isSameMonth(day, month);
                  const label = isBs ? (bs ? npDigits(bs.d) : '') : format(day, 'd');
                  const aria = isBs && bs ? `${formatBs(bs)}, ${format(day, 'd MMMM')}` : format(day, 'd MMMM');
                  return (
                    <button
                      key={key}
                      onClick={() => setSelected(key)}
                      onDoubleClick={() => openAdd(key)}
                      aria-label={`${aria}${dayEvents.length ? `, ${dayEvents.length} events` : ''}`}
                      aria-pressed={isSelected}
                      className={cn(
                        'bg-card h-16 md:h-24 p-1 md:p-1.5 text-left flex flex-col gap-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                        !inMonth && 'bg-muted text-muted-foreground',
                        isSelected && 'bg-[linear-gradient(hsl(var(--primary)/0.08),hsl(var(--primary)/0.08)),linear-gradient(hsl(var(--card)),hsl(var(--card)))] ring-2 ring-inset ring-primary'
                      )}
                    >
                      <span className="flex items-start justify-between">
                        <span className={cn('inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-sm', isToday && 'bg-primary text-primary-foreground font-bold')}>{label}</span>
                        {/* the other calendar, small, so both dates are always readable */}
                        {isBs && <span className="hidden md:inline text-[11px] text-muted-foreground">{format(day, day.getDate() === 1 ? 'MMM d' : 'd')}</span>}
                        {!isBs && bs && <span className="hidden md:inline text-[11px] text-muted-foreground">{npDigits(bs.d)}</span>}
                      </span>
                      <span className="flex gap-1 flex-wrap md:hidden">
                        {dayEvents.slice(0, 4).map(ev => <span key={ev.id} className={cn('h-2 w-2 rounded-full', EVENT_TYPES[ev.type].dot)} />)}
                      </span>
                      <span className="hidden md:flex flex-col gap-0.5 min-w-0">
                        {dayEvents.slice(0, 2).map(ev => (
                          <span key={ev.id} className={cn('truncate rounded px-1.5 py-0.5 text-[11px] leading-tight', EVENT_TYPES[ev.type].chip)}>{ev.title}</span>
                        ))}
                        {dayEvents.length > 2 && <span className="text-[11px] text-muted-foreground px-1">+{dayEvents.length - 2} more</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-4 text-xs text-muted-foreground">
                {Object.values(EVENT_TYPES).map(t => (
                  <span key={t.label} className="flex items-center gap-1.5"><span className={cn('h-2.5 w-2.5 rounded-full', t.dot)} />{t.label}</span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="text-lg">
                  {isBs && selectedBs ? `${BS_WEEKDAYS_NP[toDate(selected).getDay()]}, ${formatBs(selectedBs, 'np')}` : format(toDate(selected), 'EEEE, d MMMM yyyy')}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isBs ? format(toDate(selected), 'EEEE, d MMMM yyyy') : selectedBs ? `${formatBs(selectedBs, 'np')} B.S.` : ''}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => openAdd()}>Add to this day</Button>
            </CardHeader>
            <CardContent>
              {selectedEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing scheduled for this day.</p>
              ) : (
                <ul className="divide-y">
                  {selectedEvents.map(ev => (
                    <li key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium', EVENT_TYPES[ev.type].badge)}>{EVENT_TYPES[ev.type].label}</span>
                        <span className="truncate">{ev.title}</span>
                      </div>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${ev.title}`} onClick={() => setEvents(p => p.filter(x => x.id !== ev.id))}><Trash2 className="h-4 w-4" /></Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader className="pb-3"><CardTitle className="text-lg">Coming up</CardTitle></CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <div className="text-center py-6 space-y-3">
                <p className="font-medium">No upcoming dates</p>
                <p className="text-sm text-muted-foreground">Add your exam date and form deadlines to see countdowns here and on your dashboard.</p>
                <Button onClick={() => openAdd()}>Add your first event</Button>
              </div>
            ) : (
              <ul className="space-y-1">
                {upcoming.map(ev => {
                  const d = daysUntil(ev.date);
                  const bs = adKeyToBs(ev.date);
                  return (
                    <li key={ev.id}>
                      <button onClick={() => showDate(ev.date)} className="w-full text-left flex items-center gap-3 rounded-lg p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-muted leading-none">
                          <span className="text-[11px] uppercase text-muted-foreground">{isBs && bs ? BS_MONTHS_NP[bs.m] : format(toDate(ev.date), 'MMM')}</span>
                          <span className="text-lg font-bold">{isBs && bs ? npDigits(bs.d) : format(toDate(ev.date), 'd')}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block line-clamp-2 font-medium text-sm leading-snug">{ev.title}</span>
                          <span className="text-xs text-muted-foreground">{EVENT_TYPES[ev.type].label} · {isBs ? format(toDate(ev.date), 'd MMM yyyy') : bs ? formatBs(bs) : ''}</span>
                        </span>
                        <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium', d <= 3 ? 'bg-destructive/15 text-red-700 dark:text-red-300' : EVENT_TYPES[ev.type].badge)}>{countdownLabel(d)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
