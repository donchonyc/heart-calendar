import React, { useEffect, useRef } from 'react';
import { SUGGESTED_WALK_EVENT, TODAY_ISO } from '../data/seedEvents';
import { CalendarEvent, EnergyLayer } from '../types/calendar';
import {
  calculateDaySpoons,
  formatSignedSpoons,
  getSpoonMeterTone,
  getWeekDates,
  KOREAN_DAYS,
  parseIsoDate,
  timeToMinutes,
} from '../utils/calendarUtils';

interface MobileDayViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  events: CalendarEvent[];
  visibleLayers: Record<EnergyLayer, boolean>;
  dailyCapacity: number;
  selectedEventId: string | null;
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateAtSlot: (dateIso: string, hour: number) => void;
  walkAdded: boolean;
  onAcceptSuggestedWalk: () => void;
}

const HOUR_HEIGHT = 48;

export const MobileDayView: React.FC<MobileDayViewProps> = ({
  selectedDate,
  onSelectDate,
  events,
  visibleLayers,
  dailyCapacity,
  selectedEventId,
  onSelectEvent,
  onCreateAtSlot,
  walkAdded,
  onAcceptSuggestedWalk,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const weekDates = getWeekDates(selectedDate);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  useEffect(() => {
    if (scrollRef.current) {
      // Scroll to ~07:00 on initial mount just like the mobile Stitch design (scrollTop = 336)
      scrollRef.current.scrollTop = 336;
    }
  }, []);

  const visibleEvents = events.filter((ev) => visibleLayers[ev.layer]);
  const allDayEvents = visibleEvents.filter((ev) => ev.date === selectedDate && ev.isAllDay);
  const dayEvents = visibleEvents.filter((ev) => ev.date === selectedDate && !ev.isAllDay);
  const showSuggestedWalk = !walkAdded && visibleLayers.recovery && selectedDate === SUGGESTED_WALK_EVENT.date;
  const isToday = selectedDate === TODAY_ISO;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest relative">
      {/* 7-Day Interactive Week Strip */}
      <div className="border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface px-2 py-2 shrink-0 z-20">
        <div className="grid grid-cols-7 gap-1 max-w-4xl mx-auto">
          {weekDates.map((iso) => {
            const d = parseIsoDate(iso);
            const isActive = iso === selectedDate;
            const isDayToday = iso === TODAY_ISO;
            const summary = calculateDaySpoons(events, iso, dailyCapacity);
            const tone = getSpoonMeterTone(summary, dailyCapacity);

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectDate(iso)}
                aria-current={isActive ? 'date' : undefined}
                title={`${d.getDate()}일 · ${tone.label}`}
                className={`py-1.5 px-1 rounded-md flex flex-col items-center gap-1 transition-colors ${
                  isActive
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low'
                    : 'hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container-low/70'
                }`}
              >
                <span
                  className={`font-label text-label-sm ${
                    isActive || isDayToday
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {KOREAN_DAYS[d.getDay()]}
                </span>
                <span
                  className={`font-title text-title-sm tabular-nums w-7 h-7 rounded-full flex items-center justify-center ${
                    isActive
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : isDayToday
                        ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {d.getDate()}
                </span>
                <div className="w-7 h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ${tone.barGradientClass}`}
                    style={{ width: `${summary.percent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* All-day strip if any all-day events exist */}
      {allDayEvents.length > 0 && (
        <div className="border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface px-3 py-1.5 flex items-center gap-2 shrink-0">
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
            종일
          </span>
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {allDayEvents.map((ev) => {
              const chipClass =
                ev.layer === 'focus'
                  ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                  : ev.layer === 'collab'
                    ? 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft'
                    : 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft';
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className={`px-2 py-0.5 rounded-sm font-label text-label-sm truncate ${chipClass}`}
                >
                  {ev.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 24-Hour Scrollable Day Grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto pb-28">
        <div className="grid grid-cols-[48px_1fr] md:grid-cols-[56px_1fr] relative min-h-[1152px]">
          {/* Time Gutter (24h) */}
          <div className="border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50 bg-light-surface dark:bg-dark-surface">
            {hours.map((hr, i) => (
              <div
                key={hr}
                className={`h-12 pr-2 ${i === 0 ? 'pt-1' : ''} flex items-start justify-end`}
              >
                <span
                  className={`font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums ${
                    i > 0 ? '-translate-y-2' : ''
                  }`}
                >
                  {hr}:00
                </span>
              </div>
            ))}
          </div>

          {/* Active Day Event Column */}
          <div className="relative">
            {hours.map((hr) => (
              <button
                key={hr}
                type="button"
                aria-label={`${selectedDate} ${hr}:00 일정 추가`}
                onClick={() => onCreateAtSlot(selectedDate, hr)}
                className="block w-full h-12 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40 hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container-low/40 transition-colors"
              />
            ))}

            {/* Current Time Indicator (10:45 AM on Today) */}
            {isToday && (
              <div
                style={{ top: `${((10 * 60 + 45) / 60) * HOUR_HEIGHT}px` }}
                className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-light-primary dark:bg-dark-primary -ml-1.5" />
                <div className="flex-1 h-0.5 bg-light-primary dark:bg-dark-primary" />
              </div>
            )}

            {/* Day Events */}
            {dayEvents.map((ev) => {
              const startMins = timeToMinutes(ev.startTime);
              const endMins = timeToMinutes(ev.endTime);
              const durationMins = Math.max(30, endMins - startMins);
              const topPx = (startMins / 60) * HOUR_HEIGHT;
              const heightPx = Math.max(32, (durationMins / 60) * HOUR_HEIGHT - 2);
              const isCompact = heightPx < 56;
              const isSelected = ev.id === selectedEventId;

              const palette =
                ev.layer === 'focus'
                  ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant'
                  : ev.layer === 'collab'
                    ? 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    : 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high';

              const iconAndSpoonColor =
                ev.layer === 'focus'
                  ? 'text-light-primary dark:text-dark-primary'
                  : ev.layer === 'collab'
                    ? 'text-light-secondary dark:text-dark-secondary'
                    : 'text-light-tertiary dark:text-dark-tertiary';

              const ringClass = isSelected
                ? 'ring-2 ring-light-primary dark:ring-dark-primary border-transparent'
                : 'border border-light-outline-variant/60 dark:border-dark-outline-variant/60';

              return (
                <div
                  key={ev.id}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectEvent(ev);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectEvent(ev);
                    }
                  }}
                  style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                  className={`event-card absolute left-2 right-2 px-3 ${
                    isCompact ? 'py-1.5 flex-row items-center' : 'py-2 flex-col'
                  } rounded transition-colors duration-state-change flex justify-between gap-2 cursor-pointer overflow-hidden ${palette} ${ringClass}`}
                >
                  {isCompact ? (
                    <>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`material-symbols-outlined text-[15px] shrink-0 ${iconAndSpoonColor}`} aria-hidden="true">
                          {ev.icon}
                        </span>
                        <span className="font-title text-title-sm truncate">{ev.title}</span>
                      </div>
                      <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${ev.layer === 'recovery' ? iconAndSpoonColor : ''}`}>
                        {ev.startTime} · {formatSignedSpoons(ev.spoons)} 스푼
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-sm truncate">{ev.title}</span>
                        <span className={`material-symbols-outlined text-[16px] shrink-0 ${iconAndSpoonColor}`} aria-hidden="true">
                          {ev.icon}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm tabular-nums opacity-90">
                          {ev.startTime} – {ev.endTime}
                        </span>
                        <span className={`font-mono text-mono-sm tabular-nums ${iconAndSpoonColor}`}>
                          {formatSignedSpoons(ev.spoons)} 스푼
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* Suggested Recovery Ghost Card */}
            {showSuggestedWalk && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAcceptSuggestedWalk();
                }}
                style={{
                  top: `${(timeToMinutes(SUGGESTED_WALK_EVENT.startTime) / 60) * HOUR_HEIGHT}px`,
                  height: '48px',
                }}
                className="absolute left-2 right-2 px-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft border border-dashed border-light-tertiary dark:border-dark-tertiary hover:bg-light-tertiary-soft dark:hover:bg-dark-tertiary-soft transition-colors flex items-center justify-between gap-2 text-left overflow-hidden"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-light-tertiary dark:text-dark-tertiary shrink-0" aria-hidden="true">
                    add_circle
                  </span>
                  <span className="font-title text-title-sm text-light-tertiary dark:text-dark-tertiary truncate">
                    추천: 20분 산책
                  </span>
                </div>
                <span className="font-mono text-mono-sm tabular-nums shrink-0">
                  15:30 · +1.5 스푼
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
