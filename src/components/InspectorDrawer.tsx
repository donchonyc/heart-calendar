import React, { useEffect, useState } from 'react';
import { CalendarEvent } from '../types/calendar';
import { formatMonthDayKo, formatSignedSpoons } from '../utils/calendarUtils';

interface InspectorDrawerProps {
  event: CalendarEvent | null;
  onClose: () => void;
  onAddRestBuffer: (event: CalendarEvent) => void;
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (eventId: string) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  event,
  onClose,
  onAddRestBuffer,
  onEditEvent,
  onDeleteEvent,
}) => {
  const [renderedEvent, setRenderedEvent] = useState<CalendarEvent | null>(event);
  const isOpen = Boolean(event);

  useEffect(() => {
    if (event) {
      setRenderedEvent(event);
    }
  }, [event]);

  const activeEvent = event ?? renderedEvent;
  if (!activeEvent && !isOpen) return null;

  const displayEvent = activeEvent!;
  const layerLabel =
    displayEvent.layer === 'focus'
      ? '깊은 몰입'
      : displayEvent.layer === 'collab'
        ? '함께 협업'
        : '회복과 쉼';

  const pillClasses =
    displayEvent.layer === 'focus'
      ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
      : displayEvent.layer === 'collab'
        ? 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft'
        : 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft';

  const timeString = displayEvent.isAllDay
    ? `${formatMonthDayKo(displayEvent.date)} · 종일`
    : `${formatMonthDayKo(displayEvent.date)} · ${displayEvent.startTime} – ${displayEvent.endTime}`;

  const spoonString =
    displayEvent.spoons === 0
      ? `${layerLabel} · 종일 리마인드`
      : `${layerLabel} · ${formatSignedSpoons(displayEvent.spoons)} 스푼`;

  const body = (
    <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg h-full">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          에너지 인스펙터
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEditEvent(displayEvent)}
            aria-label="일정 수정"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit
            </span>
          </button>
          <button
            type="button"
            onClick={() => onDeleteEvent(displayEvent.id)}
            aria-label="일정 삭제"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              delete
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="인스펙터 닫기"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-gutter-xs lg:gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
          {displayEvent.title}
        </h2>
        <p className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {timeString}
        </p>
      </div>

      <div className="flex flex-wrap gap-gutter-sm">
        <span
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md ${pillClasses}`}
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {displayEvent.icon}
          </span>
          <span>{spoonString}</span>
        </span>
      </div>

      <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
        <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
          인지 에너지 메모
        </h3>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          {displayEvent.notes || '에너지 배분을 기록해두고 컨디션 변화를 살펴보세요.'}
        </p>
      </div>

      {!displayEvent.isAllDay && (
        <div className="mt-auto flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => onAddRestBuffer(displayEvent)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors duration-state-change whitespace-nowrap"
          >
            뒤에 15분 휴식 버퍼 넣기
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Inline Right Drawer (lg+) with smooth width & opacity animation */}
      <aside
        aria-label="일정 에너지 상세"
        aria-hidden={!isOpen}
        className={`hidden lg:flex shrink-0 bg-light-surface dark:bg-dark-surface overflow-hidden transition-[width,opacity,border-color] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
          isOpen
            ? 'w-[320px] opacity-100 border-l border-light-outline-variant dark:border-dark-outline-variant'
            : 'w-0 opacity-0 border-l-0 pointer-events-none'
        }`}
      >
        <div className="w-[320px] shrink-0 p-gutter-lg flex flex-col h-full">{body}</div>
      </aside>

      {/* Tablet Slide-Over Right Drawer (md to lg) */}
      <div
        onClick={onClose}
        aria-hidden={!isOpen}
        className={`hidden md:flex lg:hidden fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 justify-end transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <aside
          onClick={(e) => e.stopPropagation()}
          aria-label="일정 에너지 상세"
          className={`w-[340px] h-full bg-light-surface dark:bg-dark-surface border-l border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {body}
        </aside>
      </div>

      {/* Mobile Bottom Sheet (< md) */}
      <div
        onClick={onClose}
        aria-hidden={!isOpen}
        className={`md:hidden fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-end transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="일정 에너지 상세"
          className={`w-full max-h-[85vh] rounded-t-xl bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
            isOpen ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="w-10 h-1 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant mx-auto shrink-0" />
          {body}
        </div>
      </div>
    </>
  );
};
