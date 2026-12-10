import React, { useMemo, useState } from 'react';
import { TODAY_ISO } from '../data/seedEvents';
import { TaskItem, TaskList } from '../types/calendar';
import { formatMonthDayKo, formatSignedSpoons, formatSpoonCount } from '../utils/calendarUtils';

interface TasksViewProps {
  taskLists: TaskList[];
  tasks: TaskItem[];
  activeListFilter: 'all' | 'starred' | string;
  onChangeListFilter: (filter: 'all' | 'starred' | string) => void;
  onToggleTask: (taskId: string) => void;
  onToggleStar: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onQuickAddTask: (listId: string, title: string) => void;
  onOpenCreateTask: (listId: string) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (taskId: string) => void;
  onCreateList: (title: string, color: TaskList['color']) => void;
  onDeleteList: (listId: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  taskLists,
  tasks,
  activeListFilter,
  onChangeListFilter,
  onToggleTask,
  onToggleStar,
  onToggleSubtask,
  onQuickAddTask,
  onOpenCreateTask,
  onEditTask,
  onDeleteTask,
  onCreateList,
  onDeleteList,
}) => {
  const [quickInputs, setQuickInputs] = useState<Record<string, string>>({});
  const [quickAddOpen, setQuickAddOpen] = useState<Record<string, boolean>>({});
  const [expandedSubtasks, setExpandedSubtasks] = useState<Record<string, boolean>>({});
  const [completedOpen, setCompletedOpen] = useState<Record<string, boolean>>({});
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);

  const [newListOpen, setNewListOpen] = useState<boolean>(false);
  const [newListTitle, setNewListTitle] = useState<string>('');
  const [newListColor, setNewListColor] = useState<TaskList['color']>('primary');

  // Filter lists shown on board
  const displayedLists = useMemo(() => {
    if (activeListFilter === 'all') {
      return taskLists;
    }
    if (activeListFilter === 'starred') {
      return taskLists.filter((l) => tasks.some((t) => t.listId === l.id && t.starred));
    }
    return taskLists.filter((l) => l.id === activeListFilter);
  }, [taskLists, tasks, activeListFilter]);

  const scopedTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (activeListFilter === 'starred') return t.starred;
      if (activeListFilter !== 'all') return t.listId === activeListFilter;
      return true;
    });
  }, [tasks, activeListFilter]);

  const overallStats = useMemo(() => {
    const total = scopedTasks.length;
    const done = scopedTasks.filter((t) => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    const remainingDrain = scopedTasks
      .filter((t) => !t.completed && t.spoons < 0)
      .reduce((acc, t) => acc + Math.abs(t.spoons), 0);
    return { total, done, percent, remainingDrain };
  }, [scopedTasks]);

  const handleQuickSubmit = (listId: string) => {
    const val = (quickInputs[listId] || '').trim();
    if (!val) return;
    onQuickAddTask(listId, val);
    setQuickInputs((prev) => ({ ...prev, [listId]: '' }));
    setQuickAddOpen((prev) => ({ ...prev, [listId]: false }));
  };

  const handleCreateListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListTitle.trim();
    if (!trimmed) return;
    onCreateList(trimmed, newListColor);
    setNewListTitle('');
    setNewListColor('primary');
    setNewListOpen(false);
  };

  const getProgressBarClass = (color: TaskList['color'], percent: number) => {
    if (percent === 100) {
      return 'bg-gradient-to-r from-[#5EA876] to-[#345238] dark:from-[#8BC79B] dark:to-[#ADCFAF]';
    }
    if (color === 'secondary') {
      return 'bg-gradient-to-r from-[#D49B6A] to-[#7D5543] dark:from-[#E5B08B] dark:to-[#EFBBA5]';
    }
    if (color === 'tertiary') {
      return 'bg-gradient-to-r from-[#7FB68D] to-[#345238] dark:from-[#8CC499] dark:to-[#ADCFAF]';
    }
    return 'bg-gradient-to-r from-[#4B8A78] to-[#195353] dark:from-[#72B8A6] dark:to-[#9AD0D0]';
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-light-surface-bright dark:bg-dark-surface-container-lowest">
      {/* Top Progress Overview Banner */}
      <div className="px-4 md:px-6 py-4 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface flex flex-col gap-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {activeListFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onChangeListFilter('all')}
                aria-label="모든 할 일로 돌아가기"
                title="모든 할 일"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            )}
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap truncate">
              {activeListFilter === 'all'
                ? '모든 할 일'
                : activeListFilter === 'starred'
                  ? '중요 표시됨'
                  : taskLists.find((l) => l.id === activeListFilter)?.title ?? '할 일 목록'}
            </h2>
            <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
              {overallStats.done} / {overallStats.total} 완료 ({overallStats.percent}%)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHideCompleted((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-sm whitespace-nowrap transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {hideCompleted ? 'visibility' : 'visibility_off'}
              </span>
              <span>{hideCompleted ? '완료 항목 표시' : '완료 항목 숨기기'}</span>
            </button>

            <button
              type="button"
              onClick={() => setNewListOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:bg-light-primary-container dark:hover:bg-dark-primary-container whitespace-nowrap transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                playlist_add
              </span>
              <span>새 목록</span>
            </button>
          </div>
        </div>

        {/* Overall Completion Progress Bar */}
        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-valuenow={overallStats.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="전체 할 일 완료 진행률"
            className="flex-1 h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7FB68D] via-[#276B6B] to-[#195353] dark:from-[#8CC499] dark:via-[#84C7C7] dark:to-[#9AD0D0] transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)]"
              style={{ width: `${overallStats.percent}%` }}
            />
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
            남은 작업 에너지 -{formatSpoonCount(overallStats.remainingDrain)} 스푼
          </span>
        </div>
      </div>

      {/* Google Tasks Multi-Column Board */}
      <div className="flex-1 overflow-x-auto overflow-y-auto p-4 md:p-6 pb-20">
        {displayedLists.length === 0 && !newListOpen ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
            <span
              className="material-symbols-outlined text-[36px] text-light-secondary/70 dark:text-dark-secondary/70"
              aria-hidden="true"
            >
              star_outline
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                중요 표시된 할 일이 아직 없어요
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                할 일 오른쪽의 별 아이콘을 눌러 중요한 항목을 모아보세요.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeListFilter('all')}
              className="mt-1 px-4 py-2 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-label text-label-md hover:bg-light-primary dark:hover:bg-dark-primary hover:text-light-on-primary dark:hover:text-dark-on-primary transition-colors"
            >
              모든 할 일 보기
            </button>
          </div>
        ) : (
        <div className="flex flex-col md:flex-row items-stretch md:items-start gap-4 min-h-full">
          {displayedLists.map((list) => {
            const listTasks = tasks
              .filter((t) => t.listId === list.id && (activeListFilter !== 'starred' || t.starred))
              .sort((a, b) => a.createdAt - b.createdAt);

            const activeTasks = listTasks.filter((t) => !t.completed);
            const completedTasks = listTasks.filter((t) => t.completed);
            const totalCount = listTasks.length;
            const doneCount = completedTasks.length;
            const listPercent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
            const isQuickAdding = Boolean(quickAddOpen[list.id]);
            const showCompleted = Boolean(completedOpen[list.id]);

            return (
              <section
                key={list.id}
                aria-label={list.title}
                className="w-full md:w-[330px] lg:w-[352px] shrink-0 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant flex flex-col overflow-hidden"
              >
                {/* List Card Header + Per-List Progress Bar */}
                <div className="px-4 pt-3.5 pb-3 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {list.title}
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {doneCount}/{totalCount} · {listPercent}%
                      </span>
                      {taskLists.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteList(list.id)}
                          aria-label={`${list.title} 목록 삭제`}
                          title="목록 삭제"
                          className="w-6 h-6 rounded-full flex items-center justify-center text-light-on-surface-variant/70 hover:text-light-error dark:hover:text-dark-error hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Per-List Progress Bar */}
                  <div
                    role="progressbar"
                    aria-valuenow={listPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${list.title} 진행률`}
                    className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${getProgressBarClass(
                        list.color,
                        listPercent
                      )}`}
                      style={{ width: `${listPercent}%` }}
                    />
                  </div>
                </div>

                {/* Inline "+ 할 일 추가" Trigger (Google Tasks style) */}
                <div className="px-3 pt-2.5 pb-1">
                  {isQuickAdding ? (
                    <div className="p-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-primary/50 dark:border-dark-primary/50 flex flex-col gap-2">
                      <input
                        type="text"
                        autoFocus
                        value={quickInputs[list.id] || ''}
                        onChange={(e) =>
                          setQuickInputs((prev) => ({ ...prev, [list.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleQuickSubmit(list.id);
                          } else if (e.key === 'Escape') {
                            setQuickAddOpen((prev) => ({ ...prev, [list.id]: false }));
                          }
                        }}
                        placeholder="제목 입력 후 Enter..."
                        className="w-full bg-transparent text-light-on-surface dark:text-dark-on-surface font-body text-body-md placeholder:text-light-on-surface-variant/70 focus:outline-none"
                      />
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickAddOpen((prev) => ({ ...prev, [list.id]: false }));
                            onOpenCreateTask(list.id);
                          }}
                          className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                        >
                          세부 설정 열기
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setQuickAddOpen((prev) => ({ ...prev, [list.id]: false }))}
                            className="px-2.5 py-1 rounded-full font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickSubmit(list.id)}
                            className="px-3 py-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                          >
                            추가
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setQuickAddOpen((prev) => ({ ...prev, [list.id]: true }))}
                        className="flex-1 px-2 py-2 rounded-md text-left flex items-center gap-2 text-light-primary dark:text-dark-primary hover:bg-light-primary-soft/60 dark:hover:bg-dark-primary-soft/50 transition-colors font-label text-label-md"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          add_task
                        </span>
                        <span>할 일 추가</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCreateTask(list.id)}
                        aria-label="세부 정보와 함께 할 일 추가"
                        title="세부 정보로 추가"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          tune
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Active Task Rows */}
                <div className="px-2 py-1 flex flex-col divide-y divide-light-outline-variant/25 dark:divide-dark-outline-variant/25">
                  {activeTasks.length === 0 && completedTasks.length === 0 && (
                    <div className="py-8 px-4 text-center flex flex-col items-center gap-1.5">
                      <span
                        className="material-symbols-outlined text-[28px] text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50"
                        aria-hidden="true"
                      >
                        task_alt
                      </span>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        아직 등록된 할 일이 없어요.
                      </p>
                    </div>
                  )}

                  {activeTasks.length === 0 && completedTasks.length > 0 && (
                    <div className="py-5 px-4 text-center">
                      <p className="font-body text-body-sm text-light-tertiary dark:text-dark-tertiary">
                        모든 할 일을 완료했어요!
                      </p>
                    </div>
                  )}

                  {activeTasks.map((task) => {
                    const subTotal = task.subtasks.length;
                    const subDone = task.subtasks.filter((s) => s.completed).length;
                    const subPercent = subTotal === 0 ? 0 : Math.round((subDone / subTotal) * 100);
                    const isSubOpen = expandedSubtasks[task.id] ?? subTotal > 0;
                    const isTodayDue = task.dueDate === TODAY_ISO;

                    return (
                      <div
                        key={task.id}
                        className="group px-2 py-2.5 rounded-md hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40 transition-colors flex items-start gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={`${task.title} 완료 표시`}
                          className="mt-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors shrink-0"
                        >
                          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            radio_button_unchecked
                          </span>
                        </button>

                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onEditTask(task)}
                              className="text-left font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors text-pretty"
                            >
                              {task.title}
                            </button>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleStar(task.id)}
                                aria-label={task.starred ? '중요 표시 해제' : '중요 표시'}
                                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                                  task.starred
                                    ? 'text-light-secondary dark:text-dark-secondary'
                                    : 'opacity-0 group-hover:opacity-100 text-light-on-surface-variant hover:text-light-on-surface'
                                }`}
                              >
                                <span
                                  className={`material-symbols-outlined text-[16px] ${
                                    task.starred ? 'material-symbols-filled' : ''
                                  }`}
                                  aria-hidden="true"
                                >
                                  star
                                </span>
                              </button>
                            </div>
                          </div>

                          {task.notes && (
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                              {task.notes}
                            </p>
                          )}

                          {/* Clean unboxed metadata row */}
                          <div className="flex items-center flex-wrap gap-1.5 font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {task.dueDate && (
                              <span
                                className={
                                  isTodayDue
                                    ? 'text-light-primary dark:text-dark-primary font-semibold'
                                    : ''
                                }
                              >
                                {isTodayDue ? '오늘' : formatMonthDayKo(task.dueDate)}
                              </span>
                            )}
                            {task.dueDate && <span aria-hidden="true">·</span>}
                            <span
                              className={
                                task.spoons > 0
                                  ? 'text-light-tertiary dark:text-dark-tertiary'
                                  : ''
                              }
                            >
                              {formatSignedSpoons(task.spoons)} 스푼
                            </span>
                            {subTotal > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSubtasks((prev) => ({
                                      ...prev,
                                      [task.id]: !isSubOpen,
                                    }))
                                  }
                                  className="inline-flex items-center gap-0.5 hover:text-light-on-surface dark:hover:text-dark-on-surface"
                                >
                                  <span>
                                    단계 {subDone}/{subTotal}
                                  </span>
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                    {isSubOpen ? 'expand_less' : 'expand_more'}
                                  </span>
                                </button>
                              </>
                            )}
                          </div>

                          {/* Subtask Progress Bar & Steps */}
                          {subTotal > 0 && (
                            <div className="mt-1 flex flex-col gap-1.5">
                              <div className="w-full h-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                                  style={{ width: `${subPercent}%` }}
                                />
                              </div>

                              {isSubOpen && (
                                <div className="pl-1 flex flex-col gap-1">
                                  {task.subtasks.map((st) => (
                                    <label
                                      key={st.id}
                                      className="flex items-center gap-2 cursor-pointer py-0.5"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={st.completed}
                                        onChange={() => onToggleSubtask(task.id, st.id)}
                                        className="w-3.5 h-3.5 rounded-sm border-light-outline text-light-primary"
                                      />
                                      <span
                                        className={`font-body text-body-sm ${
                                          st.completed
                                            ? 'line-through text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70'
                                            : 'text-light-on-surface dark:text-dark-on-surface'
                                        }`}
                                      >
                                        {st.title}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Collapsible Completed Section */}
                {!hideCompleted && completedTasks.length > 0 && (
                  <div className="mt-auto border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 bg-light-surface-container-low/40 dark:bg-dark-surface-container/30">
                    <button
                      type="button"
                      onClick={() =>
                        setCompletedOpen((prev) => ({ ...prev, [list.id]: !showCompleted }))
                      }
                      className="w-full px-4 py-2.5 flex items-center justify-between font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      <span>완료됨 ({completedTasks.length})</span>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {showCompleted ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>

                    {showCompleted && (
                      <div className="px-3 pb-2.5 flex flex-col gap-1">
                        {completedTasks.map((task) => (
                          <div
                            key={task.id}
                            className="group flex items-center justify-between gap-2 px-1 py-1 rounded hover:bg-light-surface-container-high/40 dark:hover:bg-dark-surface-container-high/40"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleTask(task.id)}
                              className="flex items-center gap-2 min-w-0 text-left"
                            >
                              <span
                                className="material-symbols-outlined material-symbols-filled text-[18px] text-light-tertiary dark:text-dark-tertiary shrink-0"
                                aria-hidden="true"
                              >
                                check_circle
                              </span>
                              <span className="font-body text-body-sm line-through text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                {task.title}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label={`${task.title} 삭제`}
                              className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-opacity shrink-0"
                            >
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                close
                              </span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          {/* Create New List Card */}
          {(activeListFilter === 'all' || newListOpen) && (
            <div className="w-full md:w-[280px] shrink-0">
              {newListOpen ? (
                <form
                  onSubmit={handleCreateListSubmit}
                  className="p-4 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
                >
                  <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    새 목록 만들기
                  </h3>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    placeholder="목록 이름 (예: 독서 · 공부)"
                    className="w-full px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <div className="flex items-center gap-2">
                    {(
                      [
                        { id: 'primary', label: '몰입' },
                        { id: 'secondary', label: '협업' },
                        { id: 'tertiary', label: '회복' },
                      ] as { id: TaskList['color']; label: string }[]
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setNewListColor(c.id)}
                        className={`flex-1 py-1 rounded border font-label text-label-sm ${
                          newListColor === c.id
                            ? 'bg-light-primary-soft dark:bg-dark-primary-soft border-light-primary dark:border-dark-primary text-light-on-primary-soft dark:text-dark-on-primary-soft'
                            : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setNewListOpen(false)}
                      className="px-3 py-1 rounded-full font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                    >
                      목록 추가
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setNewListOpen(true)}
                  className="w-full py-4 px-4 rounded-lg border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary dark:hover:border-dark-primary hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-lowest/70 dark:hover:bg-dark-surface-container-low/70 transition-colors flex items-center justify-center gap-2 font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add
                  </span>
                  <span>새 목록 추가</span>
                </button>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
