'use client';

import { format, getDaysInMonth } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  BS_MAX_YEAR, BS_MIN_YEAR, BS_MONTHS_EN, BS_MONTHS_NP, adKeyToBs, adToBs, bsMonthLength, bsToAd, npDigits,
} from '@/lib/bs-calendar';

export type PickerCalendar = 'ad' | 'bs';

interface Props {
  calendar: PickerCalendar;
  /** Selected date as an A.D. "yyyy-MM-dd" key, whichever calendar is shown. */
  value: string;
  onChange: (adKey: string) => void;
}

const AD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface Parts { y: number; m: number; d: number } // m is 0-based in both calendars

function adParts(key: string): Parts | null {
  const [y, m, d] = key.split('-').map(Number);
  return y && m && d ? { y, m: m - 1, d } : null;
}

/**
 * Year / Month / Day dropdowns. One layout for both calendars so A.D. and B.S. look and
 * behave identically; only the labels and month lengths differ.
 */
export function DatePicker({ calendar, value, onChange }: Props) {
  const isBs = calendar === 'bs';
  const today = new Date();
  const parts = isBs ? adKeyToBs(value) ?? adToBs(today) : adParts(value) ?? adParts(format(today, 'yyyy-MM-dd'));
  if (!parts) return null;

  const nowYear = isBs ? adToBs(today)?.y ?? parts.y : today.getFullYear();
  const minYear = isBs ? BS_MIN_YEAR : 1950;
  const maxYear = isBs ? BS_MAX_YEAR : 2090;
  const first = Math.max(minYear, Math.min(nowYear - 1, parts.y));
  const last = Math.min(maxYear, Math.max(nowYear + 8, parts.y));
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  const monthLength = (y: number, m: number) => (isBs ? bsMonthLength(y, m) : getDaysInMonth(new Date(y, m, 1)));
  const days = Array.from({ length: monthLength(parts.y, parts.m) }, (_, i) => i + 1);

  const emit = (y: number, m: number, d: number) => {
    // Radix Select reports '' when its options change under it; +'' is 0, which Date maps to 1900.
    if (![y, m, d].every(Number.isFinite) || y < minYear || y > maxYear) return;
    const day = Math.min(d, monthLength(y, m)); // e.g. 31 Jan → 28/29 Feb, 30 Magh → 29 Magh
    onChange(format(isBs ? bsToAd({ y, m, d: day }) : new Date(y, m, day), 'yyyy-MM-dd'));
  };

  const yearLabel = (y: number) => (isBs ? npDigits(y) : String(y));
  const dayLabel = (d: number) => (isBs ? npDigits(d) : String(d));
  const kind = isBs ? 'B.S.' : 'A.D.';

  return (
    <div className="grid grid-cols-[1fr_1.6fr_0.9fr] gap-2">
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Year</Label>
        <Select value={String(parts.y)} onValueChange={v => v && emit(+v, parts.m, parts.d)}>
          <SelectTrigger aria-label={`${kind} year`}><SelectValue /></SelectTrigger>
          <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{yearLabel(y)}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Month</Label>
        <Select value={String(parts.m)} onValueChange={v => v && emit(parts.y, +v, parts.d)}>
          <SelectTrigger aria-label={`${kind} month`}><SelectValue /></SelectTrigger>
          <SelectContent>
            {(isBs ? BS_MONTHS_NP : AD_MONTHS).map((name, i) => (
              <SelectItem key={i} value={String(i)}>
                {name}{isBs && <span className="text-muted-foreground"> ({BS_MONTHS_EN[i]})</span>}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">Day</Label>
        <Select value={String(parts.d)} onValueChange={v => v && emit(parts.y, parts.m, +v)}>
          <SelectTrigger aria-label={`${kind} day`}><SelectValue /></SelectTrigger>
          <SelectContent>{days.map(d => <SelectItem key={d} value={String(d)}>{dayLabel(d)}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </div>
  );
}
