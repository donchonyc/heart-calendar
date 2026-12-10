import React, { useEffect, useState } from 'react';
import { LAYER_CONFIGS } from '../data/seedEvents';
import { CalendarEvent, EnergyLayer } from '../types/calendar';
import { minutesToTime, timeToMinutes } from '../utils/calendarUtils';

interface EventModalProps {
  isOpen: boolean;
  initialEvent: CalendarEvent | null;
  defaultDate: string;
  defaultStartHour?: number;
  defaultTitle?: string;
  onClose: () => void;
  onSave: (eventData: Omit<CalendarEvent, 'id'>, existingId?: string) => void;
}

const LAYER_ICONS: Record<EnergyLayer, { icon: string; label: string }[]> = {
  focus: [
    { icon: 'psychology', label: '집중' },
    { icon: 'mail', label: '정리' },
    { icon: 'event', label: '스프린트' },
  ],
  collab: [
    { icon: 'groups', label: '미팅' },
    { icon: 'campaign', label: '리뷰' },
    { icon: 'local_cafe', label: '커피챗' },
  ],
  recovery: [
    { icon: 'spa', label: '휴식' },
    { icon: 'directions_walk', label: '산책' },
    { icon: 'local_cafe', label: '티타임' },
    { icon: 'local_florist', label: '여유' },
  ],
};

function estimateSpoons(layer: EnergyLayer, start: string, end: string, isAllDay: boolean): number {
  if (isAllDay) return 0;
  const mins = Math.max(15, timeToMinutes(end) - timeToMinutes(start));
  const hrs = mins / 60;
  const rate = layer === 'focus' ? -2.5 : layer === 'collab' ? -2 : 1.5;
  return Math.round(rate * hrs * 2) / 2;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  initialEvent,
  defaultDate,
  defaultStartHour,
  defaultTitle = '',
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [isAllDay, setIsAllDay] = useState(false);
  const [layer, setLayer] = useState<EnergyLayer>('focus');
  const [spoons, setSpoons] = useState<number>(-2.5);
  const [icon, setIcon] = useState('psychology');
  const [notes, setNotes] = useState('');
  const [spoonsManuallyEdited, setSpoonsManuallyEdited] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialEvent) {
      setTitle(initialEvent.title);
      setDate(initialEvent.date);
      setStartTime(initialEvent.startTime);
      setEndTime(initialEvent.endTime);
      setIsAllDay(Boolean(initialEvent.isAllDay));
      setLayer(initialEvent.layer);
      setSpoons(initialEvent.spoons);
      setIcon(initialEvent.icon);
      setNotes(initialEvent.notes);
      setSpoonsManuallyEdited(true);
    } else {
      const startHr = defaultStartHour ?? 10;
      const startStr = `${String(startHr).padStart(2, '0')}:00`;
      const endStr = minutesToTime(startHr * 60 + 60);
      setTitle(defaultTitle);
      setDate(defaultDate);
      setStartTime(startStr);
      setEndTime(endStr);
      setIsAllDay(false);
      setLayer('focus');
      setSpoons(-2.5);
      setIcon('psychology');
      setNotes('');
      setSpoonsManuallyEdited(false);
    }
  }, [isOpen, initialEvent, defaultDate, defaultStartHour, defaultTitle]);

  if (!isOpen) return null;

  const handleLayerChange = (nextLayer: EnergyLayer) => {
    setLayer(nextLayer);
    setIcon(LAYER_ICONS[nextLayer][0].icon);
    if (!spoonsManuallyEdited) {
      setSpoons(estimateSpoons(nextLayer, startTime, endTime, isAllDay));
    }
  };

  const handleTimeChange = (nextStart: string, nextEnd: string) => {
    setStartTime(nextStart);
    setEndTime(nextEnd);
    if (!spoonsManuallyEdited) {
      setSpoons(estimateSpoons(layer, nextStart, nextEnd, isAllDay));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave(
      {
        title: trimmed,
        date,
        startTime: isAllDay ? '00:00' : startTime,
        endTime: isAllDay ? '23:59' : endTime,
        isAllDay,
        layer,
        spoons: isAllDay ? 0 : Number(spoons),
        icon,
        notes: notes.trim(),
      },
      initialEvent?.id
    );
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={initialEvent ? '일정 수정' : '새 일정 만들기'}
        className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {initialEvent ? '일정 수정하기' : '새 일정 만들기'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-title" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              일정 이름
            </label>
            <input
              id="event-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 디자인 시안 스케치, 산책과 호흡"
              className="w-full px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* Energy Layer Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              에너지 레이어
            </span>
            <div className="grid grid-cols-3 gap-2">
              {LAYER_CONFIGS.map((cfg) => {
                const active = layer === cfg.id;
                const activeCls =
                  cfg.id === 'focus'
                    ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft border-light-primary dark:border-dark-primary'
                    : cfg.id === 'collab'
                      ? 'bg-light-secondary-soft dark:bg-dark-secondary-soft text-light-on-secondary-soft dark:text-dark-on-secondary-soft border-light-secondary dark:border-dark-secondary'
                      : 'bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft border-light-tertiary dark:border-dark-tertiary';
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => handleLayerChange(cfg.id)}
                    className={`px-2 py-2 rounded border text-center font-label text-label-md flex flex-col items-center gap-1 transition-colors ${
                      active
                        ? activeCls
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {cfg.icon}
                    </span>
                    <span className="whitespace-nowrap">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & All-day */}
          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="event-date" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                날짜
              </label>
              <input
                id="event-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <label className="flex items-center gap-2 pb-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isAllDay}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIsAllDay(checked);
                  if (checked) {
                    setSpoons(0);
                  } else if (!spoonsManuallyEdited) {
                    setSpoons(estimateSpoons(layer, startTime, endTime, false));
                  }
                }}
                className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                종일 일정
              </span>
            </label>
          </div>

          {!isAllDay && (
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="event-start" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  시작
                </label>
                <input
                  id="event-start"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => handleTimeChange(e.target.value, endTime)}
                  className="w-full px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="event-end" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  종료
                </label>
                <input
                  id="event-end"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => handleTimeChange(startTime, e.target.value)}
                  className="w-full px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="event-spoons" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  스푼 ({layer === 'recovery' ? '+' : '-'})
                </label>
                <input
                  id="event-spoons"
                  type="number"
                  step="0.5"
                  min="-10"
                  max="10"
                  value={spoons}
                  onChange={(e) => {
                    setSpoonsManuallyEdited(true);
                    setSpoons(parseFloat(e.target.value) || 0);
                  }}
                  className="w-full px-2.5 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md tabular-nums"
                />
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-notes" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              인지 에너지 메모
            </label>
            <textarea
              id="event-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="일정 전후로 챙길 컨디션이나 회복 루틴을 적어두세요."
              className="w-full px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors"
            >
              {initialEvent ? '변경 저장' : '일정 추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
