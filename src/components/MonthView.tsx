import React from 'react';
import { TODAY_ISO } from '../data/seedEvents';
import { CalendarEvent, EnergyLayer } from '../types/calendar';
import {
  calculateDaySpoons,
  formatSpoonCount,
  getMonthGridDates,
  getSpoonMeterTone,
  KOREAN_DAYS,
  parseIsoDate,
} from '../utils/calendarUtils';

interface MonthViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  events: CalendarEvent[];
  visibleLayers: Record<EnergyLayer, boolean>;
  dailyCapacity: number;
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateOnDate: (iso: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  selectedDate,
  onSelectDate,
  events,
  visibleLayers,
  dailyCapacity,
  onSelectEvent,
  onCreateOnDate,
}) => {
  const anchor = parseIsoDate(selectedDate);
  const cells = getMonthGridDates(anchor.getFullYear(), anchor.getMonth());
  const visibleEvents = events.filter((ev) => visibleLayers[ev.layer]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest pb-24">
      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface">
        {KOREAN_DAYS.map((day) => (
          <div
            key={day}
            className="py-2.5 text-center font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant border-r last:border-r-0 border-light-outline-variant/30 dark:border-dark-outline-variant/40"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Month Cells */}
      <div className="flex-1 grid grid-cols-7 auto-rows-fr">
        {cells.map((cell, idx) => {
          const isToday = cell.iso === TODAY_ISO;
          const isSelected = cell.iso === selectedDate;
          const dayEvents = visibleEvents.filter((ev) => ev.date === cell.iso);
          const summary = calculateDaySpoons(events, cell.iso, dailyCapacity);
          const tone = getSpoonMeterTone(summary, dailyCapacity);
          const hasActivity = summary.drain > 0 || summary.recovery > 0;

          return (
            <div
              key={cell.iso}
              onClick={() => onSelectDate(cell.iso)}
              onDoubleClick={() => onCreateOnDate(cell.iso)}
              className={`min-h-[112px] p-2 border-b border-r border-light-outline-variant/40 dark:border-dark-outline-variant/50 flex flex-col gap-1.5 cursor-pointer transition-colors ${
                (idx + 1) % 7 === 0 ? 'border-r-0' : ''
              } ${
                !cell.inMonth
                  ? 'bg-light-surface-bright/70 dark:bg-dark-surface-bright/60 opacity-70'
                  : isSelected
                    ? 'bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/70'
                    : 'hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container-low/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`font-title text-title-sm tabular-nums w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    isToday
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : isSelected
                        ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {cell.dayNum}
                </span>

                {hasActivity && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="hidden sm:block w-10 h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full ${tone.barGradientClass}`}
                        style={{ width: `${summary.percent}%` }}
                      />
                    </div>
                    <span className={`font-mono text-mono-sm tabular-nums ${tone.textClass}`}>
                      {summary.isRestOnly
                        ? `+${formatSpoonCount(summary.recovery)}`
                        : `${formatSpoonCount(summary.netLoad)}/${dailyCapacity}`}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1 overflow-hidden">
                {dayEvents.slice(0, 3).map((ev) => {
                  const chipColor =
                    ev.layer === 'focus'
                      ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                      : ev.layer === 'collab'
                        ? 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft'
                        : 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft';
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      className={`w-full text-left px-1.5 py-0.5 rounded-sm font-label text-label-sm truncate hover:opacity-85 ${chipColor}`}
                    >
                      {!ev.isAllDay && (
                        <span className="font-mono text-[10px] mr-1 opacity-75">{ev.startTime}</span>
                      )}
                      {ev.title}
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
                    +{dayEvents.length - 3}개 더보기
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
