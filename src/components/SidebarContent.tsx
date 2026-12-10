import React, { useEffect, useMemo, useState } from 'react';
import { LAYER_CONFIGS, TODAY_ISO } from '../data/seedEvents';
import { AppSection, CalendarEvent, EnergyLayer, TaskItem, TaskList } from '../types/calendar';
import {
  formatMonthDayKo,
  formatSpoonCount,
  formatYearMonthKo,
  getMonthGridDates,
  getWeekDates,
  KOREAN_DAYS,
  parseIsoDate,
} from '../utils/calendarUtils';

interface SidebarContentProps {
  activeSection: AppSection;
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  events: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
  visibleLayers: Record<EnergyLayer, boolean>;
  onToggleLayer: (layer: EnergyLayer) => void;
  onCreateEvent: () => void;
  onAddRecoveryTime: () => void;
  focusCountBeforeThu: number;
  walkAdded: boolean;
  tasks: TaskItem[];
  taskLists: TaskList[];
  activeListFilter: 'all' | 'starred' | string;
  onChangeListFilter: (filter: 'all' | 'starred' | string) => void;
  onCreateTask: () => void;
  onSelectTask: (task: TaskItem) => void;
  onCloseDrawer?: () => void;
  isDrawer?: boolean;
}

export const SidebarContent: React.FC<SidebarContentProps> = ({
  activeSection,
  selectedDate,
  onSelectDate,
  events,
  onSelectEvent,
  visibleLayers,
  onToggleLayer,
  onCreateEvent,
  onAddRecoveryTime,
  focusCountBeforeThu,
  walkAdded,
  tasks,
  taskLists,
  activeListFilter,
  onChangeListFilter,
  onCreateTask,
  onSelectTask,
  onCloseDrawer,
  isDrawer = false,
}) => {
  const [miniMonthAnchor, setMiniMonthAnchor] = useState<string>(selectedDate);
  const [sidebarQuery, setSidebarQuery] = useState<string>('');

  const listMap = useMemo(() => {
    const map = new Map<string, TaskList>();
    taskLists.forEach((l) => map.set(l.id, l));
    return map;
  }, [taskLists]);

  const quickResults = useMemo(() => {
    const q = sidebarQuery.trim().toLowerCase();
    if (!q) return { events: [] as CalendarEvent[], tasks: [] as TaskItem[] };

    const matchedEvents = [...events]
      .filter((ev) => {
        const dateLabel = formatMonthDayKo(ev.date).toLowerCase();
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.notes.toLowerCase().includes(q) ||
          dateLabel.includes(q)
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

    const matchedTasks = [...tasks]
      .filter((task) => {
        const listTitle = listMap.get(task.listId)?.title.toLowerCase() ?? '';
        const dueLabel = task.dueDate ? formatMonthDayKo(task.dueDate).toLowerCase() : '';
        const subMatch = task.subtasks.some((st) => st.title.toLowerCase().includes(q));
        return (
          task.title.toLowerCase().includes(q) ||
          task.notes.toLowerCase().includes(q) ||
          listTitle.includes(q) ||
          dueLabel.includes(q) ||
          subMatch
        );
      })
      .sort((a, b) => Number(a.completed) - Number(b.completed) || a.createdAt - b.createdAt);

    return { events: matchedEvents, tasks: matchedTasks };
  }, [events, tasks, listMap, sidebarQuery]);

  const totalQuickCount = quickResults.events.length + quickResults.tasks.length;

  const taskSummary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const starred = tasks.filter((t) => t.starred && !t.completed).length;
    const remainingDrain = tasks
      .filter((t) => !t.completed && t.spoons < 0)
      .reduce((acc, t) => acc + Math.abs(t.spoons), 0);
    return { total, completed, starred, remainingDrain, remainingCount: total - completed };
  }, [tasks]);

  useEffect(() => {
    const sel = parseIsoDate(selectedDate);
    const cur = parseIsoDate(miniMonthAnchor);
    if (sel.getFullYear() !== cur.getFullYear() || sel.getMonth() !== cur.getMonth()) {
      setMiniMonthAnchor(selectedDate);
    }
  }, [selectedDate]);

  const anchorDate = parseIsoDate(miniMonthAnchor);
  const miniYear = anchorDate.getFullYear();
  const miniMonth = anchorDate.getMonth();
  const monthCells = getMonthGridDates(miniYear, miniMonth);
  const activeWeekSet = new Set(getWeekDates(selectedDate));

  const shiftMiniMonth = (delta: number) => {
    const d = new Date(miniYear, miniMonth + delta, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    setMiniMonthAnchor(`${y}-${m}-01`);
  };

  return (
    <div className="flex flex-col gap-gutter-md h-full">
      {isDrawer && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined material-symbols-filled text-[16px]" aria-hidden="true">
                favorite
              </span>
            </div>
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              HeartCal
            </span>
          </div>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="메뉴 닫기"
              className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      )}

      {/* Primary CTA + Inline Search */}
      <div className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            if (activeSection === 'tasks') {
              onCreateTask();
            } else {
              onCreateEvent();
            }
            onCloseDrawer?.();
          }}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-xs min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors duration-state-change font-label text-label-md whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {activeSection === 'tasks' ? 'add_task' : 'add'}
          </span>
          <span>{activeSection === 'tasks' ? '할 일 만들기' : '일정 만들기'}</span>
        </button>

        {/* Inline Task / List / Event Search */}
        <div className="relative">
          <span
            className="material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="내 목록 · 할 일 · 일정 검색"
            aria-label="내 목록, 할 일 및 일정 검색"
            className="w-full pl-8 pr-7 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
          {sidebarQuery && (
            <button
              type="button"
              onClick={() => setSidebarQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Live Sidebar Search Results */}
      {sidebarQuery.trim() ? (
        <section aria-label="검색 결과" className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto">
          <div className="flex items-center justify-between px-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              검색 결과
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {totalQuickCount}건
            </span>
          </div>
          {totalQuickCount === 0 ? (
            <p className="px-2 py-4 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              일치하는 항목이 없어요.
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {(activeSection === 'tasks'
                ? [...quickResults.tasks.map((t) => ({ kind: 'task' as const, item: t })), ...quickResults.events.map((e) => ({ kind: 'event' as const, item: e }))]
                : [...quickResults.events.map((e) => ({ kind: 'event' as const, item: e })), ...quickResults.tasks.map((t) => ({ kind: 'task' as const, item: t }))]
              ).map((entry) => {
                if (entry.kind === 'task') {
                  const task = entry.item;
                  const listTitle = listMap.get(task.listId)?.title ?? '할 일';
                  return (
                    <button
                      key={`task-${task.id}`}
                      type="button"
                      onClick={() => {
                        onSelectTask(task);
                        onCloseDrawer?.();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/70 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors flex flex-col gap-0.5"
                    >
                      <span
                        className={`font-title text-title-sm truncate ${
                          task.completed
                            ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
                        할 일 · {listTitle}
                        {task.dueDate ? ` · ${formatMonthDayKo(task.dueDate)}` : ''}
                      </span>
                    </button>
                  );
                }

                const ev = entry.item;
                return (
                  <button
                    key={`ev-${ev.id}`}
                    type="button"
                    onClick={() => {
                      onSelectEvent(ev);
                      onCloseDrawer?.();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/70 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors flex flex-col gap-0.5"
                  >
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                      {ev.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      일정 · {formatMonthDayKo(ev.date)} · {ev.isAllDay ? '종일' : ev.startTime}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : activeSection === 'tasks' ? (
        <>
          {/* Tasks Scope Navigation */}
          <section aria-label="할 일 보기" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                onChangeListFilter('all');
                onCloseDrawer?.();
              }}
              className={`w-full px-3 py-2 rounded-full flex items-center justify-between text-left transition-colors ${
                activeListFilter === 'all'
                  ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
              }`}
            >
              <span className="flex items-center gap-2.5 font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  checklist
                </span>
                <span>모든 할 일</span>
              </span>
              <span className="font-mono text-mono-sm tabular-nums opacity-85">
                {taskSummary.completed}/{taskSummary.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChangeListFilter('starred');
                onCloseDrawer?.();
              }}
              className={`w-full px-3 py-2 rounded-full flex items-center justify-between text-left transition-colors ${
                activeListFilter === 'starred'
                  ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
              }`}
            >
              <span className="flex items-center gap-2.5 font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  star
                </span>
                <span>중요 표시됨</span>
              </span>
              <span className="font-mono text-mono-sm tabular-nums opacity-85">
                {taskSummary.starred}
              </span>
            </button>
          </section>

          {/* My Lists with Mini Progress Bars */}
          <section aria-label="내 할 일 목록" className="pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col gap-2 min-h-0 overflow-y-auto">
            <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface px-1">
              목록 ({taskLists.length})
            </h2>
            <div className="flex flex-col gap-1.5">
              {taskLists.map((list) => {
                const listTasks = tasks.filter((t) => t.listId === list.id);
                const done = listTasks.filter((t) => t.completed).length;
                const total = listTasks.length;
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                const active = activeListFilter === list.id;

                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => {
                      onChangeListFilter(list.id);
                      onCloseDrawer?.();
                    }}
                    className={`w-full px-2.5 py-2 rounded-md text-left flex flex-col gap-1.5 transition-colors ${
                      active
                        ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                        : 'bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-md font-medium truncate">
                        {list.title}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums opacity-85 shrink-0">
                        {done}/{total}
                      </span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tasks Energy Summary Card */}
          <article className="mt-auto p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <header className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-[20px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                bolt
              </span>
              <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                남은 할 일 에너지
              </h3>
            </header>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {taskSummary.remainingCount === 0
                ? '모든 할 일을 차분히 마쳤어요. 오늘은 충분히 쉬어가도 좋아요.'
                : `미완료 할 일 ${taskSummary.remainingCount}건에 약 -${formatSpoonCount(taskSummary.remainingDrain)} 스푼이 필요해요.`}
            </p>
          </article>
        </>
      ) : (
        <>
          {/* Mini Month Calendar */}
          <section aria-label={`${formatYearMonthKo(miniMonthAnchor)} 미니 캘린더`} className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between px-gutter-xs">
              <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                {formatYearMonthKo(miniMonthAnchor)}
              </h2>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => shiftMiniMonth(-1)}
                  aria-label="이전 달"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => shiftMiniMonth(1)}
                  aria-label="다음 달"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
              {KOREAN_DAYS.map((d) => (
                <span
                  key={d}
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-1"
                >
                  {d}
                </span>
              ))}

              {monthCells.map((cell, idx) => {
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === TODAY_ISO;
                const inActiveWeek = activeWeekSet.has(cell.iso);
                const colIdx = idx % 7;

                let weekBg = '';
                if (inActiveWeek) {
                  weekBg = 'bg-light-surface-container-low dark:bg-dark-surface-container-low';
                  if (colIdx === 0) weekBg += ' rounded-l-full';
                  if (colIdx === 6) weekBg += ' rounded-r-full';
                }

                return (
                  <div key={cell.iso} className={`flex items-center justify-center ${weekBg}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDate(cell.iso);
                        onCloseDrawer?.();
                      }}
                      aria-label={cell.iso}
                      aria-pressed={isSelected}
                      className={`w-7 h-7 rounded-full font-mono text-mono-sm tabular-nums flex items-center justify-center transition-colors duration-state-change ${
                        isSelected
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                          : isToday
                            ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary font-semibold'
                            : cell.inMonth
                              ? 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                              : 'text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/50 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                      }`}
                    >
                      {cell.dayNum}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Energy & Calendar Layers */}
          <section aria-label="에너지 레이어" className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface px-gutter-xs">
              에너지 레이어
            </h2>
            <div className="flex flex-col gap-gutter-xs">
              {LAYER_CONFIGS.map((layer) => {
                const checked = visibleLayers[layer.id];
                const accentClass =
                  layer.id === 'focus'
                    ? 'accent-light-primary dark:accent-dark-primary text-light-primary dark:text-dark-primary'
                    : layer.id === 'collab'
                      ? 'accent-light-secondary dark:accent-dark-secondary text-light-secondary dark:text-dark-secondary'
                      : 'accent-light-tertiary dark:accent-dark-tertiary text-light-tertiary dark:text-dark-tertiary';
                const rateColor =
                  layer.id === 'recovery'
                    ? 'text-light-tertiary dark:text-dark-tertiary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

                return (
                  <label
                    key={layer.id}
                    className="flex items-center justify-between px-gutter-xs py-1.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors"
                  >
                    <span className="flex items-center gap-gutter-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleLayer(layer.id)}
                        className={`w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline ${accentClass}`}
                      />
                      <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                        {layer.label}
                      </span>
                    </span>
                    <span className={`font-mono text-mono-sm tabular-nums ${rateColor}`}>{layer.rateLabel}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Gentle Pacing Card */}
          <article className="mt-auto p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <header className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-[20px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                self_improvement
              </span>
              <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                부드러운 속도 조절
              </h3>
            </header>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {focusCountBeforeThu >= 3
                ? `목요일 전까지 깊은 몰입 일정이 ${focusCountBeforeThu}번 있어요. 오후에는 작은 쉼표를 남겨두세요.`
                : '이번 주 몰입과 협업 리듬이 부드럽게 이어지고 있어요. 중간중간 짧은 숨 고르기를 챙겨보세요.'}
            </p>
            <footer className="pt-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  onAddRecoveryTime();
                  onCloseDrawer?.();
                }}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-[36px] rounded-full bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-on-tertiary-soft dark:text-dark-on-tertiary-soft border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-tertiary dark:hover:bg-dark-tertiary hover:text-light-on-tertiary dark:hover:text-dark-on-tertiary transition-colors duration-state-change font-label text-label-md whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  spa
                </span>
                <span>{walkAdded ? '회복 시간 추가하기' : '회복 시간 넣기'}</span>
              </button>
            </footer>
          </article>
        </>
      )}
    </div>
  );
};
