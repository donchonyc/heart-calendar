import React, { useEffect, useMemo, useState } from 'react';
import { BottomCapacityDock } from './components/BottomCapacityDock';
import { EventModal } from './components/EventModal';
import { InspectorDrawer } from './components/InspectorDrawer';
import { MobileDayView } from './components/MobileDayView';
import { MonthView } from './components/MonthView';
import { ProfileModal } from './components/ProfileModal';
import { SearchModal } from './components/SearchModal';
import { SidebarContent } from './components/SidebarContent';
import { TaskModal } from './components/TaskModal';
import { TasksView } from './components/TasksView';
import { TopBar } from './components/TopBar';
import { WeekTimeGrid } from './components/WeekTimeGrid';
import {
  CALENDAR_CATEGORIES,
  DEFAULT_PINNED_MEMO,
  SEED_EVENTS,
  SUGGESTED_WALK_EVENT,
  TODAY_ISO,
} from './data/seedEvents';
import { SEED_TASK_LISTS, SEED_TASKS } from './data/seedTasks';
import {
  AppSection,
  CalendarCategory,
  CalendarEvent,
  EnergyLayer,
  MemberId,
  TaskItem,
  TaskList,
  ViewMode,
} from './types/calendar';
import {
  addDays,
  addMonths,
  calculateDaySpoons,
  calculateWeekSpoons,
  filterCalendarEvents,
  formatTime12h,
  getWeekDates,
  minutesToTime,
  resolveEventCalendarId,
  timeToMinutes,
} from './utils/calendarUtils';

const STORAGE_EVENTS_KEY = 'pentask_events_v6';
const STORAGE_WALK_KEY = 'pentask_walk_added_v5';
const STORAGE_CAPACITY_KEY = 'pentask_daily_capacity_v5';
const STORAGE_THEME_KEY = 'pentask_theme_v5';
const STORAGE_HOLIDAYS_KEY = 'pentask_holidays_v5';
const STORAGE_MEMO_KEY = 'pentask_pinned_memo_v5';
const STORAGE_TASK_LISTS_KEY = 'pentask_task_lists_v5';
const STORAGE_TASKS_KEY = 'pentask_tasks_v6';

const DEFAULT_ACTIVE_CALENDARS: Record<Exclude<CalendarCategory, 'holiday'>, boolean> = {
  personal: true,
  family: true,
  team: true,
  fitness: true,
  travel: true,
  social: true,
};

const DEFAULT_ACTIVE_MEMBERS: Record<MemberId, boolean> = {
  R: true,
  M: true,
  K: true,
  P: true,
  C: true,
};

export default function App() {
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EVENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to seed events
    }
    return SEED_EVENTS;
  });

  const [taskLists, setTaskLists] = useState<TaskList[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TASK_LISTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return SEED_TASK_LISTS;
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TASKS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return SEED_TASKS;
  });

  const [walkAdded, setWalkAdded] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_WALK_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [dailyCapacity, setDailyCapacity] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_CAPACITY_KEY));
      if (saved >= 6 && saved <= 16) return saved;
    } catch {
      // Fallback
    }
    return 10;
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [showHolidays, setShowHolidays] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HOLIDAYS_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [pinnedMemo, setPinnedMemo] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_MEMO_KEY) || DEFAULT_PINNED_MEMO;
    } catch {
      return DEFAULT_PINNED_MEMO;
    }
  });

  const [activeSection, setActiveSection] = useState<AppSection>('calendar');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(true);
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [activeListFilter, setActiveListFilter] = useState<'all' | 'starred' | string>('all');

  const [visibleLayers, setVisibleLayers] = useState<Record<EnergyLayer, boolean>>({
    focus: true,
    collab: true,
    recovery: true,
  });

  const [activeCalendars, setActiveCalendars] =
    useState<Record<Exclude<CalendarCategory, 'holiday'>, boolean>>(DEFAULT_ACTIVE_CALENDARS);

  const [activeMembers, setActiveMembers] =
    useState<Record<MemberId, boolean>>(DEFAULT_ACTIVE_MEMBERS);

  const [eventModalOpen, setEventModalOpen] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<string>(TODAY_ISO);
  const [modalDefaultHour, setModalDefaultHour] = useState<number>(10);
  const [modalDefaultTitle, setModalDefaultTitle] = useState<string>('');

  const [taskModalOpen, setTaskModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [modalDefaultListId, setModalDefaultListId] = useState<string>(SEED_TASK_LISTS[0].id);
  const [modalDefaultTaskTitle, setModalDefaultTaskTitle] = useState<string>('');

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
    } catch {
      // Ignore storage errors
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASK_LISTS_KEY, JSON.stringify(taskLists));
    } catch {
      // Ignore storage errors
    }
  }, [taskLists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WALK_KEY, String(walkAdded));
    } catch {
      // Ignore
    }
  }, [walkAdded]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAPACITY_KEY, String(dailyCapacity));
    } catch {
      // Ignore
    }
  }, [dailyCapacity]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HOLIDAYS_KEY, String(showHolidays));
    } catch {
      // Ignore
    }
  }, [showHolidays]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMO_KEY, pinnedMemo);
    } catch {
      // Ignore
    }
  }, [pinnedMemo]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const filteredEvents = useMemo(
    () =>
      filterCalendarEvents(events, {
        visibleLayers,
        activeCalendars,
        activeMembers,
        showHolidays,
      }),
    [events, visibleLayers, activeCalendars, activeMembers, showHolidays]
  );

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const weeklyStats = useMemo(
    () => calculateWeekSpoons(filteredEvents, weekDates, dailyCapacity),
    [filteredEvents, weekDates, dailyCapacity]
  );

  const selectedDaySummary = useMemo(
    () => calculateDaySpoons(filteredEvents, selectedDate, dailyCapacity),
    [filteredEvents, selectedDate, dailyCapacity]
  );

  const selectedDayEvents = useMemo(
    () => filteredEvents.filter((ev) => ev.date === selectedDate),
    [filteredEvents, selectedDate]
  );

  const focusCountBeforeThu = useMemo(() => {
    const earlyWeekDates = new Set(weekDates.slice(0, 4)); // Sun–Wed
    return filteredEvents.filter(
      (ev) => !ev.isAllDay && ev.layer === 'focus' && earlyWeekDates.has(ev.date)
    ).length;
  }, [filteredEvents, weekDates]);

  const selectedEvent = useMemo(
    () => filteredEvents.find((ev) => ev.id === selectedEventId) ?? null,
    [filteredEvents, selectedEventId]
  );

  const taskCompletedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const taskTotalCount = tasks.length;

  const handleChangeSection = (section: AppSection) => {
    setActiveSection(section);
    if (section === 'tasks') {
      setSelectedEventId(null);
    }
  };

  const handleToggleCalendar = (calId: Exclude<CalendarCategory, 'holiday'>) => {
    setActiveCalendars((prev) => ({ ...prev, [calId]: !prev[calId] }));
  };

  const handleToggleMember = (memberId: MemberId) => {
    setActiveMembers((prev) => ({ ...prev, [memberId]: !prev[memberId] }));
  };

  const handleResetMembers = () => {
    setActiveMembers(DEFAULT_ACTIVE_MEMBERS);
  };

  const handleToday = () => {
    setSelectedDate(TODAY_ISO);
  };

  const handlePrev = () => {
    if (viewMode === 'month') {
      setSelectedDate((d) => addMonths(d, -1));
    } else if (viewMode === 'day') {
      setSelectedDate((d) => addDays(d, -1));
    } else {
      setSelectedDate((d) => addDays(d, -7));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setSelectedDate((d) => addMonths(d, 1));
    } else if (viewMode === 'day') {
      setSelectedDate((d) => addDays(d, 1));
    } else {
      setSelectedDate((d) => addDays(d, 7));
    }
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setDrawerOpen((prev) => !prev);
    }
  };

  const openCreateModal = (dateIso = selectedDate, hour = 10, defaultTitle = '') => {
    setEditingEvent(null);
    setModalDefaultDate(dateIso);
    setModalDefaultHour(hour);
    setModalDefaultTitle(defaultTitle);
    setEventModalOpen(true);
  };

  const openEditModal = (event: CalendarEvent) => {
    setEditingEvent(event);
    setModalDefaultDate(event.date);
    setModalDefaultTitle('');
    setEventModalOpen(true);
  };

  const openCreateTaskModal = (listId?: string, defaultTitle = '') => {
    const resolvedListId =
      listId ||
      (activeListFilter !== 'all' && activeListFilter !== 'starred'
        ? activeListFilter
        : taskLists[0]?.id || 'list-focus');
    setEditingTask(null);
    setModalDefaultListId(resolvedListId);
    setModalDefaultTaskTitle(defaultTitle);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: TaskItem) => {
    setEditingTask(task);
    setModalDefaultListId(task.listId);
    setModalDefaultTaskTitle('');
    setTaskModalOpen(true);
  };

  const handleSelectEventAndFocus = (ev: CalendarEvent | null) => {
    if (!ev) {
      setSelectedEventId(null);
      return;
    }
    setSelectedDate(ev.date);
    setSelectedEventId(ev.id);
    setRightPanelOpen(true);
  };

  const handleSelectSearchResult = (event: CalendarEvent) => {
    setActiveSection('calendar');
    setSelectedDate(event.date);
    if (!visibleLayers[event.layer]) {
      setVisibleLayers((prev) => ({ ...prev, [event.layer]: true }));
    }
    const calId = resolveEventCalendarId(event);
    if (calId === 'holiday') {
      setShowHolidays(true);
    } else if (!activeCalendars[calId]) {
      setActiveCalendars((prev) => ({ ...prev, [calId]: true }));
    }
    setSelectedEventId(event.id);
    setRightPanelOpen(true);
  };

  const handleSelectTaskFromSearch = (task: TaskItem) => {
    setActiveSection('tasks');
    setActiveListFilter(task.listId);
    openEditTaskModal(task);
  };

  const handleSaveEvent = (data: Omit<CalendarEvent, 'id'>, existingId?: string) => {
    if (existingId) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === existingId ? { ...data, id: existingId } : ev))
      );
      setToastMessage('일정이 수정되었습니다.');
    } else {
      const newEvent: CalendarEvent = {
        ...data,
        id: `ev-${Date.now()}`,
      };
      setEvents((prev) => [...prev, newEvent]);
      setSelectedEventId(newEvent.id);
      setSelectedDate(newEvent.date);
      setRightPanelOpen(true);
      setToastMessage('새 일정이 추가되었습니다.');
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }
    setToastMessage('일정이 삭제되었습니다.');
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleToggleStar = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, starred: !t.starred } : t))
    );
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((st) =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          ),
        };
      })
    );
  };

  const handleQuickAddTask = (listId: string, title: string) => {
    const list = taskLists.find((l) => l.id === listId);
    const layer: EnergyLayer =
      list?.color === 'tertiary' ? 'recovery' : list?.color === 'secondary' ? 'collab' : 'focus';
    const spoons = layer === 'recovery' ? -1 : layer === 'collab' ? 1.5 : 1.5;

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      listId,
      title,
      notes: '',
      dueDate: selectedDate,
      layer,
      spoons,
      completed: false,
      starred: activeListFilter === 'starred',
      subtasks: [],
      createdAt: Date.now(),
    };
    setTasks((prev) => [...prev, newTask]);
    setToastMessage('새 할 일이 추가되었습니다.');
  };

  const handleSaveTask = (data: Omit<TaskItem, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId) {
      setTasks((prev) =>
        prev.map((t) => (t.id === existingId ? { ...t, ...data } : t))
      );
      setToastMessage('할 일이 수정되었습니다.');
    } else {
      const newTask: TaskItem = {
        ...data,
        id: `task-${Date.now()}`,
        createdAt: Date.now(),
      };
      setTasks((prev) => [...prev, newTask]);
      setToastMessage('새 할 일이 추가되었습니다.');
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setToastMessage('할 일이 삭제되었습니다.');
  };

  const handleCreateList = (title: string, color: TaskList['color']) => {
    const newList: TaskList = {
      id: `list-${Date.now()}`,
      title,
      color,
    };
    setTaskLists((prev) => [...prev, newList]);
    setToastMessage(`"${title}" 목록이 생성되었습니다.`);
  };

  const handleDeleteList = (listId: string) => {
    if (taskLists.length <= 1) return;
    setTaskLists((prev) => prev.filter((l) => l.id !== listId));
    setTasks((prev) => prev.filter((t) => t.listId !== listId));
    if (activeListFilter === listId) {
      setActiveListFilter('all');
    }
    setToastMessage('목록이 삭제되었습니다.');
  };

  const handleAcceptSuggestedWalk = () => {
    if (walkAdded) return;
    const walkEvent: CalendarEvent = {
      ...SUGGESTED_WALK_EVENT,
      id: 'wed-walk-accepted',
    };
    setEvents((prev) => [...prev, walkEvent]);
    setWalkAdded(true);
    setToastMessage('오후 3:30에 20분 리프레시 산책이 추가되었습니다 (-1.5 스푼).');
  };

  const handleQuickAddRecovery = () => {
    const newRecovery: CalendarEvent = {
      id: `rec-${Date.now()}`,
      title: '20분 리프레시 산책',
      date: selectedDate,
      startTime: '15:30',
      endTime: '15:50',
      layer: 'recovery',
      calendarId: 'fitness',
      colorLabel: 'teal-label',
      members: ['R'],
      spoons: -1.5,
      icon: 'spa',
      notes: '모니터에서 잠시 벗어나 사옥 주변 산책과 깊은 호흡으로 리프레시하기.',
    };
    setEvents((prev) => [...prev, newRecovery]);
    setSelectedEventId(newRecovery.id);
    setRightPanelOpen(true);
    setToastMessage('리프레시 휴식 일정이 추가되었습니다 (-1.5 스푼).');
  };

  const handleSidebarRecovery = () => {
    if (!walkAdded && weekDates.includes(SUGGESTED_WALK_EVENT.date)) {
      handleAcceptSuggestedWalk();
    } else {
      handleQuickAddRecovery();
    }
  };

  const handleAddRestBuffer = (targetEvent: CalendarEvent) => {
    const endMins = timeToMinutes(targetEvent.endTime);
    const bufferStart = minutesToTime(endMins);
    const bufferEnd = minutesToTime(endMins + 15);
    const bufferEvent: CalendarEvent = {
      id: `buf-${Date.now()}`,
      title: '15분 휴식 버퍼',
      date: targetEvent.date,
      startTime: bufferStart,
      endTime: bufferEnd,
      layer: 'recovery',
      calendarId: 'personal',
      colorLabel: 'sage-emerald',
      members: ['R'],
      spoons: -0.5,
      icon: 'spa',
      notes: `"${targetEvent.title}" 후 짧은 수분 섭취와 눈 휴식 시간.`,
    };
    setEvents((prev) => [...prev, bufferEvent]);
    setSelectedEventId(bufferEvent.id);
    setToastMessage(`${formatTime12h(bufferStart)}에 15분 휴식 버퍼가 추가되었습니다 (-0.5 스푼).`);
  };

  const handleResetDemoData = () => {
    setEvents(SEED_EVENTS);
    setTaskLists(SEED_TASK_LISTS);
    setTasks(SEED_TASKS);
    setActiveListFilter('all');
    setActiveCalendars(DEFAULT_ACTIVE_CALENDARS);
    setActiveMembers(DEFAULT_ACTIVE_MEMBERS);
    setShowHolidays(true);
    setPinnedMemo(DEFAULT_PINNED_MEMO);
    setWalkAdded(false);
    setDailyCapacity(10);
    setSelectedDate(TODAY_ISO);
    setSelectedEventId(null);
    setToastMessage('샘플 캘린더 및 할 일 데이터가 복원되었습니다.');
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface overflow-hidden">
      <TopBar
        activeSection={activeSection}
        onChangeSection={handleChangeSection}
        selectedDate={selectedDate}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenMobileDrawer={() => setDrawerOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onToday={handleToday}
        onPrev={handlePrev}
        onNext={handleNext}
        weeklyTotalLoad={weeklyStats.totalLoad}
        weeklyTotalDrain={weeklyStats.totalDrain}
        weeklyTotalRecovery={weeklyStats.totalRecovery}
        weeklyCapacity={weeklyStats.weeklyCapacity}
        weeklyPercent={weeklyStats.percent}
        weeklyIdealMin={weeklyStats.idealMin}
        weeklyIdealMax={weeklyStats.idealMax}
        weeklyStatusText={weeklyStats.statusText}
        dailyCapacity={dailyCapacity}
        taskCompletedCount={taskCompletedCount}
        taskTotalCount={taskTotalCount}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenProfile={() => setProfileOpen(true)}
        activeMembers={activeMembers}
        onToggleMember={handleToggleMember}
        onOpenSchedulePanel={() => setRightPanelOpen(true)}
      />

      {/* Main 3-Panel Calendar & Tasks Body */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Smoothly Collapsible Left Panel (md+): panel toggle icon sits directly below the top menu bar */}
        <aside
          aria-label="캘린더 및 할 일 사이드바"
          className={`hidden md:flex flex-col shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
            desktopSidebarOpen ? 'w-[56px] lg:w-[256px]' : 'w-[56px]'
          }`}
        >
          {/* Top Row directly below TopBar: Panel Collapse/Expand Icon */}
          <div className="px-3 pt-3 pb-1 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label={desktopSidebarOpen ? '사이드바 접기' : '사이드바 펼치기'}
              title={desktopSidebarOpen ? '사이드바 접기' : '사이드바 펼치기'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-high/70 dark:bg-dark-surface-container-high/70 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-[18px] transition-transform duration-200" aria-hidden="true">
                {desktopSidebarOpen ? 'chevron_left' : 'chevron_right'}
              </span>
            </button>
          </div>

          {/* Rail vs Expanded Content Crossfade */}
          <div className="relative flex-1 min-h-0 overflow-hidden">
            {/* Compact Collapsed Rail Icons */}
            <div
              className={`absolute inset-x-0 top-0 bottom-0 flex flex-col items-center gap-2.5 py-2 transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                desktopSidebarOpen
                  ? 'opacity-100 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                  : 'opacity-100 translate-x-0'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  activeSection === 'tasks' ? openCreateTaskModal() : openCreateModal(selectedDate, 10)
                }
                aria-label={activeSection === 'tasks' ? '새 할 일' : '새 일정'}
                title={activeSection === 'tasks' ? '새 할 일' : '새 일정'}
                className="w-10 h-10 rounded-full bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink shadow-xs hover:bg-light-ink-hover dark:hover:bg-dark-ink-hover hover:scale-105 active:scale-95 flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {activeSection === 'tasks' ? 'add_task' : 'add'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="캘린더, 일정 및 할 일 검색"
                title="검색 (⌘K)"
                className="w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface flex items-center justify-center transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  search
                </span>
              </button>

              <div className="w-6 h-px bg-light-outline-variant/50 dark:bg-dark-outline-variant/50 my-0.5" />

              {activeSection === 'tasks' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveListFilter('all')}
                    aria-label="전체 할 일"
                    aria-pressed={activeListFilter === 'all'}
                    title="전체 할 일"
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                      activeListFilter === 'all'
                        ? 'bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      checklist
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveListFilter('starred')}
                    aria-label="중요"
                    aria-pressed={activeListFilter === 'starred'}
                    title="중요"
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                      activeListFilter === 'starred'
                        ? 'bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      star
                    </span>
                  </button>
                </>
              ) : (
                <>
                  {CALENDAR_CATEGORIES.map((cal) => {
                    const active = activeCalendars[cal.id];
                    return (
                      <button
                        key={cal.id}
                        type="button"
                        onClick={() => handleToggleCalendar(cal.id)}
                        aria-label={`${cal.label} 캘린더 ${active ? '숨기기' : '표시'}`}
                        aria-pressed={active}
                        title={cal.label}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-state-change ${
                          active
                            ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                            : 'text-light-on-surface-variant/40 dark:text-dark-on-surface-variant/40 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                        }`}
                      >
                        <span
                          className={`w-3 h-3 rounded-sm ${cal.swatchClass} ${active ? 'opacity-100' : 'opacity-35'}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleSidebarRecovery}
                    aria-label="회복 시간 추가"
                    title="회복 시간 추가"
                    className="mt-auto mb-2 w-10 h-10 rounded-full bg-light-tertiary-soft dark:bg-dark-tertiary-soft text-light-tertiary dark:text-dark-tertiary border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:bg-light-tertiary dark:hover:bg-dark-tertiary hover:text-light-on-tertiary dark:hover:text-dark-on-tertiary flex items-center justify-center transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      spa
                    </span>
                  </button>
                </>
              )}
            </div>

            {/* Full Expanded Sidebar Content (lg+ when open) */}
            <div
              className={`hidden lg:flex w-[256px] h-full px-gutter-md pb-gutter-md pt-2 flex-col overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                desktopSidebarOpen
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-4 pointer-events-none'
              }`}
            >
              <SidebarContent
                activeSection={activeSection}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                events={events}
                onSelectEvent={handleSelectSearchResult}
                activeCalendars={activeCalendars}
                onToggleCalendar={handleToggleCalendar}
                activeMembers={activeMembers}
                onToggleMember={handleToggleMember}
                onResetMembers={handleResetMembers}
                onCreateEvent={() => openCreateModal(selectedDate, 10)}
                onAddRecoveryTime={handleSidebarRecovery}
                focusCountBeforeThu={focusCountBeforeThu}
                walkAdded={walkAdded}
                tasks={tasks}
                taskLists={taskLists}
                activeListFilter={activeListFilter}
                onChangeListFilter={setActiveListFilter}
                onCreateTask={() => openCreateTaskModal()}
                onSelectTask={handleSelectTaskFromSearch}
                showHolidays={showHolidays}
                onToggleHolidays={() => setShowHolidays((prev) => !prev)}
              />
            </div>
          </div>
        </aside>

        {/* Main Calendar or Tasks Canvas */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest relative">
          {activeSection === 'tasks' ? (
            <div key="main-tasks" className="flex-1 flex flex-col min-w-0 min-h-0 animate-view-enter">
              <TasksView
                taskLists={taskLists}
                tasks={tasks}
                activeListFilter={activeListFilter}
                onChangeListFilter={setActiveListFilter}
                onToggleTask={handleToggleTask}
                onToggleStar={handleToggleStar}
                onToggleSubtask={handleToggleSubtask}
                onQuickAddTask={handleQuickAddTask}
                onOpenCreateTask={(listId) => openCreateTaskModal(listId)}
                onEditTask={openEditTaskModal}
                onDeleteTask={handleDeleteTask}
                onCreateList={handleCreateList}
                onDeleteList={handleDeleteList}
              />
            </div>
          ) : (
            <div key="main-calendar" className="flex-1 flex flex-col min-w-0 min-h-0 animate-view-enter">
              {/* Mobile (< md) */}
              <div key={`mobile-${viewMode}`} className="flex-1 flex flex-col min-h-0 md:hidden animate-view-enter">
                {viewMode === 'month' ? (
                  <MonthView
                    selectedDate={selectedDate}
                    onSelectDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                      setRightPanelOpen(true);
                    }}
                    events={filteredEvents}
                    dailyCapacity={dailyCapacity}
                    selectedEventId={selectedEventId}
                    onSelectEvent={handleSelectEventAndFocus}
                    onCreateOnDate={(iso) => openCreateModal(iso, 10)}
                    onOpenScheduleForDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                      setRightPanelOpen(true);
                    }}
                  />
                ) : (
                  <MobileDayView
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    events={filteredEvents}
                    visibleLayers={visibleLayers}
                    dailyCapacity={dailyCapacity}
                    selectedEventId={selectedEventId}
                    onSelectEvent={handleSelectEventAndFocus}
                    onCreateAtSlot={(iso, hr) => openCreateModal(iso, hr)}
                    walkAdded={walkAdded}
                    onAcceptSuggestedWalk={handleAcceptSuggestedWalk}
                  />
                )}
              </div>

              {/* Tablet & Desktop (md+) */}
              <div key={`desktop-${viewMode}`} className="hidden md:flex flex-1 flex-col min-h-0 animate-view-enter">
                {viewMode === 'week' && (
                  <WeekTimeGrid
                    selectedDate={selectedDate}
                    onSelectDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                    }}
                    events={filteredEvents}
                    visibleLayers={visibleLayers}
                    dailyCapacity={dailyCapacity}
                    selectedEventId={selectedEventId}
                    onSelectEvent={handleSelectEventAndFocus}
                    onCreateAtSlot={(iso, hr) => openCreateModal(iso, hr)}
                    walkAdded={walkAdded}
                    onAcceptSuggestedWalk={handleAcceptSuggestedWalk}
                  />
                )}
                {viewMode === 'day' && (
                  <MobileDayView
                    selectedDate={selectedDate}
                    onSelectDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                    }}
                    events={filteredEvents}
                    visibleLayers={visibleLayers}
                    dailyCapacity={dailyCapacity}
                    selectedEventId={selectedEventId}
                    onSelectEvent={handleSelectEventAndFocus}
                    onCreateAtSlot={(iso, hr) => openCreateModal(iso, hr)}
                    walkAdded={walkAdded}
                    onAcceptSuggestedWalk={handleAcceptSuggestedWalk}
                  />
                )}
                {viewMode === 'month' && (
                  <MonthView
                    selectedDate={selectedDate}
                    onSelectDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                    }}
                    events={filteredEvents}
                    dailyCapacity={dailyCapacity}
                    selectedEventId={selectedEventId}
                    onSelectEvent={handleSelectEventAndFocus}
                    onCreateOnDate={(iso) => openCreateModal(iso, 10)}
                    onOpenScheduleForDate={(iso) => {
                      setSelectedDate(iso);
                      setSelectedEventId(null);
                      setRightPanelOpen(true);
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Bottom Capacity Bar (positioned directly against viewport outside animated view container) */}
          {activeSection === 'calendar' && (
            <BottomCapacityDock
              selectedDate={selectedDate}
              summary={selectedDaySummary}
              dailyCapacity={dailyCapacity}
              sidebarOpen={desktopSidebarOpen}
              rightPanelOpen={rightPanelOpen}
              walkAdded={walkAdded}
              onAcceptSuggestedWalk={handleAcceptSuggestedWalk}
              onQuickAddRecovery={handleQuickAddRecovery}
            />
          )}

          {/* Mobile Floating Create FAB */}
          <button
            type="button"
            onClick={() =>
              activeSection === 'tasks' ? openCreateTaskModal() : openCreateModal(selectedDate, 10)
            }
            aria-label={activeSection === 'tasks' ? '새 할 일' : '새 일정'}
            className={`md:hidden fixed right-4 z-20 w-12 h-12 rounded-full bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink shadow-lg hover:bg-light-ink-hover dark:hover:bg-dark-ink-hover hover:scale-105 active:scale-95 transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] flex items-center justify-center ${
              activeSection === 'tasks' ? 'bottom-5' : 'bottom-20'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {activeSection === 'tasks' ? 'add_task' : 'add'}
            </span>
          </button>
        </main>

        {/* Collapsible Right Day Schedule & Details Panel (Calendar mode) */}
        {activeSection === 'calendar' && (
          <InspectorDrawer
            selectedDate={selectedDate}
            dayEvents={selectedDayEvents}
            daySummary={selectedDaySummary}
            dailyCapacity={dailyCapacity}
            event={selectedEvent}
            rightPanelOpen={rightPanelOpen}
            onToggleRightPanel={setRightPanelOpen}
            onSelectEvent={handleSelectEventAndFocus}
            onCreateOnDate={(iso) => openCreateModal(iso, 10)}
            onAddRestBuffer={handleAddRestBuffer}
            onEditEvent={openEditModal}
            onDeleteEvent={handleDeleteEvent}
            pinnedMemo={pinnedMemo}
            onSavePinnedMemo={(memo) => {
              setPinnedMemo(memo);
              setToastMessage('고정 메모가 저장되었습니다.');
            }}
          />
        )}
      </div>

      {/* Mobile & Tablet Slide-over Sidebar Drawer with smooth transition */}
      <div
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
        className={`lg:hidden fixed inset-0 z-40 bg-light-on-surface/40 dark:bg-black/60 flex transition-opacity duration-200 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <aside
          onClick={(e) => e.stopPropagation()}
          aria-label="사이드바 메뉴"
          className={`w-[290px] md:w-[272px] h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <SidebarContent
            activeSection={activeSection}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            events={events}
            onSelectEvent={handleSelectSearchResult}
            activeCalendars={activeCalendars}
            onToggleCalendar={handleToggleCalendar}
            activeMembers={activeMembers}
            onToggleMember={handleToggleMember}
            onResetMembers={handleResetMembers}
            onCreateEvent={() => openCreateModal(selectedDate, 10)}
            onAddRecoveryTime={handleSidebarRecovery}
            focusCountBeforeThu={focusCountBeforeThu}
            walkAdded={walkAdded}
            tasks={tasks}
            taskLists={taskLists}
            activeListFilter={activeListFilter}
            onChangeListFilter={setActiveListFilter}
            onCreateTask={() => openCreateTaskModal()}
            onSelectTask={handleSelectTaskFromSearch}
            showHolidays={showHolidays}
            onToggleHolidays={() => setShowHolidays((prev) => !prev)}
            onCloseDrawer={() => setDrawerOpen(false)}
            isDrawer
          />
        </aside>
      </div>

      {/* Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        activeSection={activeSection}
        events={events}
        tasks={tasks}
        taskLists={taskLists}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSelectSearchResult}
        onSelectTask={handleSelectTaskFromSearch}
        onCreateFromQuery={(q) => {
          setSearchOpen(false);
          setActiveSection('calendar');
          openCreateModal(selectedDate, 10, q);
        }}
        onCreateTaskFromQuery={(q) => {
          setSearchOpen(false);
          setActiveSection('tasks');
          openCreateTaskModal(undefined, q);
        }}
      />

      {/* Create / Edit Event Modal */}
      <EventModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        defaultDate={modalDefaultDate}
        defaultStartHour={modalDefaultHour}
        defaultTitle={modalDefaultTitle}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={taskModalOpen}
        initialTask={editingTask}
        taskLists={taskLists}
        defaultListId={modalDefaultListId}
        defaultDate={selectedDate}
        defaultTitle={modalDefaultTaskTitle}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      {/* Settings & Theme Modal */}
      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        dailyCapacity={dailyCapacity}
        onChangeDailyCapacity={setDailyCapacity}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onResetDemoData={handleResetDemoData}
      />

      {/* Non-blocking Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface font-label text-label-md shadow-lg pointer-events-none whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
