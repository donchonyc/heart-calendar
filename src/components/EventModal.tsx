import React, { useEffect, useState } from 'react';
import { CALENDAR_CATEGORIES, COLOR_LABEL_CONFIGS, MEMBER_CONFIGS } from '../data/seedEvents';
import {
  CalendarCategory,
  CalendarEvent,
  ColorLabelKey,
  EnergyLayer,
  MemberId,
} from '../types/calendar';
import {
  minutesToTime,
  resolveEventCalendarId,
  resolveEventColorLabel,
  timeToMinutes,
} from '../utils/calendarUtils';

interface EventModalProps {
  isOpen: boolean;
  initialEvent: CalendarEvent | null;
  defaultDate: string;
  defaultStartHour?: number;
  defaultTitle?: string;
  onClose: () => void;
  onSave: (eventData: Omit<CalendarEvent, 'id'>, existingId?: string) => void;
}

function estimateSpoons(layer: EnergyLayer, start: string, end: string, isAllDay: boolean): number {
  if (isAllDay) return 0;
  const mins = Math.max(15, timeToMinutes(end) - timeToMinutes(start));
  const hrs = mins / 60;
  const rate = layer === 'focus' ? 2.5 : layer === 'collab' ? 2 : -1.5;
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
  const [calendarId, setCalendarId] = useState<Exclude<CalendarCategory, 'holiday'>>('personal');
  const [layer, setLayer] = useState<EnergyLayer>('focus');
  const [colorLabel, setColorLabel] = useState<ColorLabelKey>('sage-emerald');
  const [members, setMembers] = useState<MemberId[]>(['R']);
  const [spoons, setSpoons] = useState<number>(2.5);
  const [icon, setIcon] = useState('person');
  const [notes, setNotes] = useState('');
  const [spoonsManuallyEdited, setSpoonsManuallyEdited] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialEvent) {
      const resolvedCal = resolveEventCalendarId(initialEvent);
      setTitle(initialEvent.title);
      setDate(initialEvent.date);
      setStartTime(initialEvent.startTime);
      setEndTime(initialEvent.endTime);
      setIsAllDay(Boolean(initialEvent.isAllDay));
      setCalendarId(resolvedCal === 'holiday' ? 'family' : resolvedCal);
      setLayer(initialEvent.layer);
      setColorLabel(resolveEventColorLabel(initialEvent));
      const initialMembers = (initialEvent.members ?? ['R']).filter(
        (m): m is MemberId => m !== 'ALL'
      );
      setMembers(initialMembers.length > 0 ? initialMembers : ['R']);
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
      setCalendarId('personal');
      setLayer('focus');
      setColorLabel('sage-emerald');
      setMembers(['R']);
      setSpoons(2.5);
      setIcon('person');
      setNotes('');
      setSpoonsManuallyEdited(false);
    }
  }, [isOpen, initialEvent, defaultDate, defaultStartHour, defaultTitle]);

  if (!isOpen) return null;

  const handleSelectCalendar = (nextCalId: Exclude<CalendarCategory, 'holiday'>) => {
    const cfg = CALENDAR_CATEGORIES.find((c) => c.id === nextCalId);
    if (!cfg) return;
    setCalendarId(nextCalId);
    setLayer(cfg.layer);
    setIcon(cfg.icon);
    setColorLabel(cfg.colorLabel);
    if (!spoonsManuallyEdited) {
      setSpoons(estimateSpoons(cfg.layer, startTime, endTime, isAllDay));
    }
  };

  const handleToggleMember = (memberId: MemberId) => {
    setMembers((prev) => {
      if (prev.includes(memberId)) {
        return prev.length > 1 ? prev.filter((m) => m !== memberId) : prev;
      }
      return [...prev, memberId];
    });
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
        calendarId,
        colorLabel,
        members,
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
      className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-center justify-center p-4 animate-backdrop-enter"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={initialEvent ? '일정 수정' : '새 일정'}
        className="w-full max-w-lg rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto animate-modal-enter"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {initialEvent ? '일정 수정' : '새 일정'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              공유 캘린더에 일정을 추가하거나 수정합니다.
            </p>
          </div>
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
              일정 제목
            </label>
            <input
              id="event-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 프로덕트 싱크, 1:1 커피챗"
              className="w-full px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* 6 Calendar Category Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              캘린더
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {CALENDAR_CATEGORIES.map((cfg) => {
                const active = calendarId === cfg.id;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => handleSelectCalendar(cfg.id)}
                    className={`px-2.5 py-2 rounded border text-left font-label text-label-sm flex items-center gap-2 transition-colors ${
                      active
                        ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-ink dark:border-dark-ink text-light-on-surface dark:text-dark-on-surface'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${cfg.swatchClass}`} aria-hidden="true" />
                    <span className="truncate">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Members Multi-Select */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              멤버
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MEMBER_CONFIGS.map((member) => {
                const selected = members.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleToggleMember(member.id)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink border-light-ink dark:border-dark-ink'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] ${member.badgeClass}`}>
                      {member.avatarText ?? (
                        <span className="material-symbols-outlined text-[11px]" aria-hidden="true">
                          {member.icon}
                        </span>
                      )}
                    </span>
                    <span>{member.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Label Picker (from .md palette) */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              색상 라벨
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {COLOR_LABEL_CONFIGS.map((item) => {
                const selected = colorLabel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setColorLabel(item.id)}
                    className={`px-2 py-1.5 rounded-sm text-left flex items-center gap-1.5 transition-all ${item.chipClass} ${
                      selected
                        ? 'ring-2 ring-light-ink dark:ring-dark-ink'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span className="font-label text-label-sm truncate">{item.name}</span>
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
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                종일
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
                  스푼 ({layer === 'recovery' ? '-' : '+'})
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

          {/* Memo */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-notes" className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              메모
            </label>
            <textarea
              id="event-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="장소, 체크리스트 또는 회복 메모를 입력하세요."
              className="w-full px-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-all duration-200 active:scale-[0.97] whitespace-nowrap shrink-0"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink font-label text-label-md hover:bg-light-ink-hover dark:hover:bg-dark-ink-hover transition-all duration-200 active:scale-[0.97] whitespace-nowrap shrink-0"
            >
              {initialEvent ? '저장' : '일정 추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
