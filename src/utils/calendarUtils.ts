import { CalendarEvent, DaySpoonSummary } from '../types/calendar';

export const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, delta: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + delta);
  return formatIsoDate(d);
}

export function addMonths(iso: string, delta: number): string {
  const d = parseIsoDate(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + delta);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, maxDay));
  return formatIsoDate(d);
}

/** Returns Sunday..Saturday ISO dates for the week containing `anchorIso` */
export function getWeekDates(anchorIso: string): string[] {
  const d = parseIsoDate(anchorIso);
  const dayOfWeek = d.getDay(); // 0 = Sun
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - dayOfWeek);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(sunday);
    cur.setDate(sunday.getDate() + i);
    return formatIsoDate(cur);
  });
}

/** Returns 35 or 42 calendar cells for a month view / mini-calendar */
export function getMonthGridDates(year: number, monthIndex0: number): { iso: string; inMonth: boolean; dayNum: number }[] {
  const firstDay = new Date(year, monthIndex0, 1);
  const startOffset = firstDay.getDay();
  const lastDay = new Date(year, monthIndex0 + 1, 0).getDate();
  const totalCells = startOffset + lastDay <= 35 ? 35 : 42;

  const gridStart = new Date(year, monthIndex0, 1 - startOffset);
  return Array.from({ length: totalCells }, (_, i) => {
    const cur = new Date(gridStart);
    cur.setDate(gridStart.getDate() + i);
    return {
      iso: formatIsoDate(cur),
      inMonth: cur.getMonth() === monthIndex0,
      dayNum: cur.getDate(),
    };
  });
}

export function formatYearMonthKo(iso: string): string {
  const d = parseIsoDate(iso);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
}

export function formatMonthDayKo(iso: string): string {
  const d = parseIsoDate(iso);
  const dow = KOREAN_DAYS[d.getDay()];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${dow})`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 55, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatSpoonCount(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded.toFixed(1)}`;
}

export function formatSignedSpoons(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  if (rounded > 0) return `+${rounded}`;
  return `${rounded}`;
}

export function calculateDaySpoons(
  events: CalendarEvent[],
  dateIso: string,
  dailyCapacity: number
): DaySpoonSummary {
  const dayEvents = events.filter((ev) => ev.date === dateIso && !ev.isAllDay);
  let drain = 0;
  let recovery = 0;

  for (const ev of dayEvents) {
    if (ev.spoons < 0) {
      drain += Math.abs(ev.spoons);
    } else if (ev.spoons > 0) {
      recovery += ev.spoons;
    }
  }

  const isRestOnly = drain === 0 && recovery > 0;
  const netLoad = isRestOnly
    ? Math.round(recovery * 10) / 10
    : Math.max(0, Math.round((drain - recovery) * 10) / 10);

  const percent = Math.min(100, Math.round((netLoad / Math.max(1, dailyCapacity)) * 100));

  return {
    date: dateIso,
    drain: Math.round(drain * 10) / 10,
    recovery: Math.round(recovery * 10) / 10,
    netLoad,
    percent,
    isRestOnly,
  };
}

export function calculateWeekSpoons(
  events: CalendarEvent[],
  weekDates: string[],
  dailyCapacity: number
): { totalLoad: number; weeklyCapacity: number; statusText: string } {
  let totalLoad = 0;
  for (const d of weekDates) {
    const summary = calculateDaySpoons(events, d, dailyCapacity);
    totalLoad += summary.netLoad;
  }
  totalLoad = Math.round(totalLoad * 10) / 10;
  const weeklyCapacity = dailyCapacity * 5; // 50 spoons default (matching 30.5 / 50 스푼)
  const ratio = totalLoad / Math.max(1, weeklyCapacity);

  let statusText = '안정적인 한 주';
  if (ratio > 0.9) {
    statusText = '회복 여백이 필요해요';
  } else if (ratio > 0.72) {
    statusText = '집중도가 높은 한 주';
  } else if (ratio < 0.35) {
    statusText = '여유로운 한 주';
  }

  return { totalLoad, weeklyCapacity, statusText };
}

export type SpoonZone = 'encouraging' | 'balanced' | 'caution' | 'overload';

export interface SpoonMeterTone {
  zone: SpoonZone;
  label: string;
  barGradientClass: string;
  textClass: string;
  badgeClass: string;
}

export function getSpoonMeterTone(summary: DaySpoonSummary, dailyCapacity: number): SpoonMeterTone {
  if (summary.isRestOnly || summary.netLoad === 0) {
    return {
      zone: 'encouraging',
      label: summary.recovery > 0 ? '충전 & 회복' : '여유로운 날',
      barGradientClass: 'bg-gradient-to-r from-[#7FB68D] to-[#345238] dark:from-[#8CC499] dark:to-[#ADCFAF]',
      textClass: 'text-[#345238] dark:text-[#ADCFAF]',
      badgeClass: 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft',
    };
  }

  const ratio = summary.netLoad / Math.max(1, dailyCapacity);

  if (ratio < 0.35) {
    return {
      zone: 'encouraging',
      label: '여유로운 날',
      barGradientClass: 'bg-gradient-to-r from-[#7FB68D] to-[#3B7A6E] dark:from-[#8CC499] dark:to-[#7CC2B5]',
      textClass: 'text-[#2D685E] dark:text-[#8EC9BD]',
      badgeClass: 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft',
    };
  }

  if (ratio <= 0.75) {
    return {
      zone: 'balanced',
      label: '이상적 균형',
      barGradientClass: 'bg-gradient-to-r from-[#4B8A78] via-[#276B6B] to-[#195353] dark:from-[#72B8A6] dark:via-[#84C7C7] dark:to-[#9AD0D0]',
      textClass: 'text-light-primary dark:text-dark-primary',
      badgeClass: 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft',
    };
  }

  if (ratio < 0.95) {
    return {
      zone: 'caution',
      label: '거의 찼어요',
      barGradientClass: 'bg-gradient-to-r from-[#356B6B] via-[#C98A54] to-[#B85738] dark:from-[#7BB3B3] dark:via-[#E3A977] dark:to-[#E28566]',
      textClass: 'text-[#A24E32] dark:text-[#EFBBA5]',
      badgeClass: 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft',
    };
  }

  return {
    zone: 'overload',
    label: '휴식 필요',
    barGradientClass: 'bg-gradient-to-r from-[#C98A54] via-[#C2452D] to-[#BA1A1A] dark:from-[#E3A977] dark:via-[#EE7D68] dark:to-[#FFB4AB]',
    textClass: 'text-light-error dark:text-dark-error',
    badgeClass: 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container',
  };
}

