import React from 'react';
import { SUGGESTED_WALK_EVENT, TODAY_ISO } from '../data/seedEvents';
import { CalendarEvent, EnergyLayer } from '../types/calendar';
import {
  calculateDaySpoons,
  formatSignedSpoons,
  formatSpoonCount,
  getSpoonMeterTone,
  getWeekDates,
  KOREAN_DAYS,
  parseIsoDate,
  timeToMinutes,
} from '../utils/calendarUtils';

interface WeekTimeGridProps {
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

const START_HOUR = 6;
const END_HOUR = 23;
const HOUR_HEIGHT = 48; // px per hour

export const WeekTimeGrid: React.FC<WeekTimeGridProps> = ({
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
  const weekDates = getWeekDates(selectedDate);
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

  const visibleEvents = events.filter((ev) => visibleLayers[ev.layer]);
  const showSuggestedWalk = !walkAdded && visibleLayers.recovery && weekDates.includes(SUGGESTED_WALK_EVENT.date);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      {/* Day Column Headers */}
      <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] lg:grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface sticky top-14 md:top-16 z-20">
        <div className="py-2 flex items-end justify-center border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50">
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            KST
          </span>
        </div>

        {weekDates.map((iso, idx) => {
          const d = parseIsoDate(iso);
          const dayNum = d.getDate();
          const dayLabel = KOREAN_DAYS[d.getDay()];
          const isToday = iso === TODAY_ISO;
          const isSelected = iso === selectedDate;
          const summary = calculateDaySpoons(events, iso, dailyCapacity);
          const tone = getSpoonMeterTone(summary, dailyCapacity);

          const spoonText = summary.isRestOnly
            ? `+${formatSpoonCount(summary.recovery)}`
            : formatSpoonCount(summary.netLoad);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(iso)}
              title={`${dayNum}일 · ${tone.label} (${spoonText}/${dailyCapacity})`}
              className={`py-2 px-1.5 lg:px-2 flex flex-col items-center gap-1 transition-colors ${
                idx < 6 ? 'border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50' : ''
              } ${
                isToday || isSelected
                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low'
                  : 'hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60'
              }`}
            >
              <div className="flex items-center gap-1 lg:gap-1.5">
                <span
                  className={`font-label text-label-sm ${
                    isToday
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {dayLabel}
                </span>
                <span
                  className={`font-title text-title-sm lg:text-title-md tabular-nums ${
                    isToday
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-2 py-0.5 rounded-full text-title-sm'
                      : isSelected
                        ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary px-2 py-0.5 rounded-full text-title-sm'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {dayNum}
                </span>
              </div>

              <div className="w-full max-w-[68px] lg:max-w-[84px] flex items-center gap-1 lg:gap-1.5">
                <div className="flex-1 h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-surface-enter ${tone.barGradientClass}`}
                    style={{ width: `${summary.percent}%` }}
                  />
                </div>
                <span className={`font-mono text-mono-sm tabular-nums ${tone.textClass}`}>
                  {spoonText}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* All-Day Row */}
      <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] lg:grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface">
        <div className="py-1.5 pr-2 lg:pr-gutter-sm flex items-center justify-end border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50">
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            종일
          </span>
        </div>

        {weekDates.map((iso, idx) => {
          const isWeekend = idx === 0 || idx === 6;
          const allDayEvents = visibleEvents.filter((ev) => ev.date === iso && ev.isAllDay);
          return (
            <div
              key={iso}
              className={`py-1 px-1 min-h-[28px] flex flex-col gap-1 justify-center ${
                idx < 6 ? 'border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50' : ''
              } ${isWeekend ? 'bg-light-surface-bright dark:bg-dark-surface-bright' : ''}`}
            >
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
                    className={`w-full text-left px-1.5 lg:px-2 py-0.5 rounded-sm font-label text-label-sm truncate hover:opacity-90 transition-opacity ${chipClass}`}
                  >
                    {ev.title}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Time Grid (6:00 – 23:30) */}
      <div className="flex-1 overflow-y-auto pb-28">
        <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] lg:grid-cols-[56px_repeat(7,minmax(0,1fr))] relative min-h-[840px]">
          {/* Time Gutter */}
          <div className="border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50 bg-light-surface dark:bg-dark-surface">
            {hours.map((hr, i) => (
              <div
                key={hr}
                className={`${
                  i === hours.length - 1 ? 'h-6' : 'h-12'
                } pr-2 lg:pr-gutter-sm ${i === 0 ? 'pt-1' : ''} flex items-start justify-end`}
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

          {/* 7 Day Columns */}
          {weekDates.map((iso, idx) => {
            const isWeekend = idx === 0 || idx === 6;
            const isToday = iso === TODAY_ISO;
            const dayEvents = visibleEvents.filter((ev) => ev.date === iso && !ev.isAllDay);

            return (
              <div
                key={iso}
                className={`relative ${
                  idx < 6 ? 'border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50' : ''
                } ${isWeekend ? 'bg-light-surface-bright dark:bg-dark-surface-bright' : ''}`}
              >
                {/* Clickable Hour Slots */}
                {hours.map((hr, i) => (
                  <button
                    key={hr}
                    type="button"
                    aria-label={`${iso} ${hr}:00 일정 추가`}
                    onClick={() => onCreateAtSlot(iso, hr)}
                    className={`block w-full text-left ${
                      i === hours.length - 1 ? 'h-6' : 'h-12'
                    } border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40 hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container-low/40 transition-colors`}
                  />
                ))}

                {/* Current Time Indicator (10:45 AM on Today) */}
                {isToday && (
                  <div
                    style={{ top: `${((10 * 60 + 45 - START_HOUR * 60) / 60) * HOUR_HEIGHT}px` }}
                    className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
                  >
                    <div className="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary -ml-1" />
                    <div className="flex-1 h-0.5 bg-light-primary dark:bg-dark-primary" />
                  </div>
                )}

                {/* Scheduled Events */}
                {dayEvents.map((ev) => {
                  const startMins = Math.max(START_HOUR * 60, timeToMinutes(ev.startTime));
                  const endMins = Math.min(23 * 60 + 30, timeToMinutes(ev.endTime));
                  const durationMins = Math.max(25, endMins - startMins);
                  const topPx = ((startMins - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                  const heightPx = Math.max(22, (durationMins / 60) * HOUR_HEIGHT - 2);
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
                      className={`event-card absolute left-1 right-1 ${
                        isCompact ? 'px-2 py-1' : 'px-2 lg:px-2.5 py-1.5'
                      } rounded transition-colors duration-state-change flex flex-col justify-between cursor-pointer overflow-hidden text-left ${palette} ${ringClass}`}
                    >
                      {isCompact ? (
                        <>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-title text-title-sm truncate">{ev.title}</span>
                            <span
                              className={`material-symbols-outlined text-[13px] shrink-0 hidden lg:inline-block ${iconAndSpoonColor}`}
                              aria-hidden="true"
                            >
                              {ev.icon}
                            </span>
                          </div>
                          <span
                            className={`font-mono text-mono-sm tabular-nums leading-none ${
                              ev.layer === 'recovery' ? iconAndSpoonColor : ''
                            }`}
                          >
                            {ev.startTime} · {formatSignedSpoons(ev.spoons)}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-title text-title-sm truncate">{ev.title}</span>
                              <span
                                className={`material-symbols-outlined text-[13px] shrink-0 hidden lg:inline-block ${iconAndSpoonColor}`}
                                aria-hidden="true"
                              >
                                {ev.icon}
                              </span>
                            </div>
                            <span className="font-mono text-mono-sm tabular-nums opacity-90">
                              {ev.startTime} – {ev.endTime}
                            </span>
                          </div>
                          <span className={`font-mono text-mono-sm tabular-nums ${iconAndSpoonColor}`}>
                            {formatSignedSpoons(ev.spoons)} 스푼
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}

                {/* Suggested Recovery Ghost Card on Wed Dec 9 */}
                {showSuggestedWalk && iso === SUGGESTED_WALK_EVENT.date && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAcceptSuggestedWalk();
                    }}
                    style={{
                      top: `${((timeToMinutes(SUGGESTED_WALK_EVENT.startTime) - START_HOUR * 60) / 60) * HOUR_HEIGHT}px`,
                      height: '46px',
                    }}
                    className="absolute left-1 right-1 px-2 py-1 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft border border-dashed border-light-tertiary dark:border-dark-tertiary hover:bg-light-tertiary-soft dark:hover:bg-dark-tertiary-soft transition-colors duration-state-change flex flex-col justify-between text-left overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="font-title text-title-sm text-light-tertiary dark:text-dark-tertiary truncate">
                        추천: 20분 산책
                      </span>
                      <span
                        className="material-symbols-outlined text-[13px] text-light-tertiary dark:text-dark-tertiary shrink-0 hidden lg:inline-block"
                        aria-hidden="true"
                      >
                        add_circle
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm tabular-nums leading-none">
                      15:30 · +1.5
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
