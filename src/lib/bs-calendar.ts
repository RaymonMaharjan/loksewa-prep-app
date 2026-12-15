import NepaliDate, { dateConfigMap } from 'nepali-date-converter';

/** A Bikram Sambat (B.S.) date. `m` is 0-based (0 = Baisakh … 11 = Chaitra). */
export interface BsDate { y: number; m: number; d: number }

export const BS_MIN_YEAR = 2000;
export const BS_MAX_YEAR = 2090;

export const BS_MONTHS_EN = ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Aswin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
export const BS_MONTHS_NP = ['बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पौष', 'माघ', 'फागुन', 'चैत्र'];
export const BS_WEEKDAYS_NP_SHORT = ['आइत', 'सोम', 'मंगल', 'बुध', 'बिहि', 'शुक्र', 'शनि'];
export const BS_WEEKDAYS_NP = ['आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];

const DEVANAGARI = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
/** 2083 → "२०८३" */
export const npDigits = (n: number | string) => String(n).replace(/\d/g, d => DEVANAGARI[+d]);

/** Convert an A.D. date to B.S. Returns null outside the supported range (2000–2090 B.S.). */
export function adToBs(date: Date): BsDate | null {
  try {
    const n = new NepaliDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
    return { y: n.getYear(), m: n.getMonth(), d: n.getDate() };
  } catch {
    return null;
  }
}

export function bsToAd({ y, m, d }: BsDate): Date {
  return new NepaliDate(y, m, d).toJsDate();
}

export function bsMonthLength(y: number, m: number): number {
  const row = dateConfigMap[String(y)];
  return row ? row[BS_MONTHS_EN[m] as keyof typeof row] : 30;
}

/** Move a B.S. month view by `delta` months; null if it would leave the supported range. */
export function shiftBsMonth(v: { y: number; m: number }, delta: number): { y: number; m: number } | null {
  const idx = v.y * 12 + v.m + delta;
  const y = Math.floor(idx / 12);
  if (y < BS_MIN_YEAR || y > BS_MAX_YEAR) return null;
  return { y, m: idx - y * 12 };
}

/** "yyyy-MM-dd" (A.D.) → B.S., or null. */
export function adKeyToBs(key: string): BsDate | null {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return null;
  return adToBs(new Date(y, m - 1, d));
}

/** "29 Mangsir 2083" (English) or "२९ मंसिर २०८३" (Nepali). */
export function formatBs(b: BsDate, lang: 'en' | 'np' = 'en'): string {
  return lang === 'np'
    ? `${npDigits(b.d)} ${BS_MONTHS_NP[b.m]} ${npDigits(b.y)}`
    : `${b.d} ${BS_MONTHS_EN[b.m]} ${b.y}`;
}
