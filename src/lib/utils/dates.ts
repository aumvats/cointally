import { format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, subMonths, parseISO, isAfter, startOfYear, endOfYear } from 'date-fns';

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), 'MM/dd/yyyy');
}

// String split avoids timezone bugs: parseISO returns midnight local time,
// so getUTCDate() yields the previous day in UTC+ timezones.
export function toCoingeckoDate(isoDate: string): string {
  const [yyyy, mm, dd] = isoDate.split('-');
  return `${dd}-${mm}-${yyyy}`;
}

export function isFutureDate(dateStr: string): boolean {
  const d = parseISO(dateStr);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return isAfter(d, today);
}

export function todayISO(): string {
  const now = new Date();
  return format(now, 'yyyy-MM-dd');
}

export type PeriodInfo = {
  label: string;
  value: string;
  start: Date;
  end: Date;
};

export function getMonthlyPeriods(count: number = 12): PeriodInfo[] {
  const periods: PeriodInfo[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = subMonths(now, i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    periods.push({
      label: format(d, 'MMMM yyyy'),
      value: format(d, 'yyyy-MM'),
      start,
      end,
    });
  }
  return periods;
}

export function getQuarterlyPeriods(count: number = 8): PeriodInfo[] {
  const periods: PeriodInfo[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = subMonths(now, i * 3);
    const start = startOfQuarter(d);
    const end = endOfQuarter(d);
    const q = Math.ceil((d.getMonth() + 1) / 3);
    periods.push({
      label: `Q${q} ${d.getFullYear()}`,
      value: `${d.getFullYear()}-Q${q}`,
      start,
      end,
    });
  }
  // Deduplicate by value
  const seen = new Set<string>();
  return periods.filter((p) => {
    if (seen.has(p.value)) return false;
    seen.add(p.value);
    return true;
  });
}

export function parsePeriod(period: string): { start: Date; end: Date; label: string } | null {
  // Monthly: 2025-12
  const monthMatch = period.match(/^(\d{4})-(\d{2})$/);
  if (monthMatch) {
    const d = new Date(Number(monthMatch[1]), Number(monthMatch[2]) - 1, 1);
    return {
      start: startOfMonth(d),
      end: endOfMonth(d),
      label: format(d, 'MMMM yyyy'),
    };
  }
  // Quarterly: 2025-Q4
  const quarterMatch = period.match(/^(\d{4})-Q(\d)$/);
  if (quarterMatch) {
    const year = Number(quarterMatch[1]);
    const q = Number(quarterMatch[2]);
    const monthStart = (q - 1) * 3;
    const d = new Date(year, monthStart, 1);
    return {
      start: startOfQuarter(d),
      end: endOfQuarter(d),
      label: `Q${q} ${year}`,
    };
  }
  // Annual: 2025
  const yearMatch = period.match(/^(\d{4})$/);
  if (yearMatch) {
    const d = new Date(Number(yearMatch[1]), 0, 1);
    return {
      start: startOfYear(d),
      end: endOfYear(d),
      label: `${yearMatch[1]}`,
    };
  }
  return null;
}

