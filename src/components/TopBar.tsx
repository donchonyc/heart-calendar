import React, { useEffect, useRef, useState } from 'react';
import { AppSection, ViewMode } from '../types/calendar';
import { formatSpoonCount, formatYearMonthKo } from '../utils/calendarUtils';

interface TopBarProps {
  activeSection: AppSection;
  onChangeSection: (section: AppSection) => void;
  selectedDate: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenMobileDrawer: () => void;
  onOpenSearch: () => void;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  weeklyTotalLoad: number;
  weeklyCapacity: number;
  weeklyStatusText: string;
  taskCompletedCount: number;
  taskTotalCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenProfile: () => void;
}

const VIEW_LABELS: Record<ViewMode, { label: string; shortcut: string }> = {
  day: { label: '일간', shortcut: 'D' },
  week: { label: '주간', shortcut: 'W' },
  month: { label: '월간', shortcut: 'M' },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onChangeSection,
  selectedDate,
  viewMode,
  onViewModeChange,
  onOpenMobileDrawer,
  onOpenSearch,
  onToday,
  onPrev,
  onNext,
  weeklyTotalLoad,
  weeklyCapacity,
  weeklyStatusText,
  taskCompletedCount,
  taskTotalCount,
  isDark,
  onToggleTheme,
  onOpenProfile,
}) => {
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!viewMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (viewMenuRef.current && !viewMenuRef.current.contains(e.target as Node)) {
        setViewMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [viewMenuOpen]);

  const monthLabel = formatYearMonthKo(selectedDate);
  const formattedLoad = formatSpoonCount(weeklyTotalLoad);

  const prevLabel = viewMode === 'month' ? '이전 달' : viewMode === 'day' ? '어제' : '지난주';
  const nextLabel = viewMode === 'month' ? '다음 달' : viewMode === 'day' ? '내일' : '다음주';

  return (
    <header className="h-14 md:h-16 px-3 md:px-gutter-md border-b border-light-outline-variant/50 md:border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-2 md:gap-gutter-md sticky top-0 z-30 shrink-0">
      {/* Left Zone */}
      <div className="flex items-center gap-2 md:gap-gutter-md min-w-0">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          aria-label="메뉴 열기"
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </button>

        {/* Brand Logo */}
        <div className="flex items-center gap-1.5 md:gap-gutter-sm lg:pr-gutter-sm shrink-0">
          <div className="w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined material-symbols-filled text-[16px] md:text-[18px] lg:text-[20px]" aria-hidden="true">
              favorite
            </span>
          </div>
          <span className="hidden lg:inline font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            HeartCal
          </span>
          <h1 className="lg:hidden font-headline text-title-md md:text-headline-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            {activeSection === 'tasks' ? '할 일' : monthLabel}
          </h1>
        </div>

        {/* Date Navigation (when in Calendar mode) */}
        {activeSection === 'calendar' ? (
          <div className="hidden md:flex items-center gap-1 lg:gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onToday}
              className="inline-flex items-center justify-center px-3 lg:px-gutter-md py-gutter-xs min-h-[36px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              오늘
            </button>

            <div className="flex items-center gap-0.5 lg:gap-gutter-xs">
              <button
                type="button"
                onClick={onPrev}
                aria-label={prevLabel}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label={nextLabel}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>

            <h1 className="hidden lg:block font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface pl-gutter-xs whitespace-nowrap">
              {monthLabel}
            </h1>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-2 pl-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              할 일 목록
            </h1>
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
              · {taskCompletedCount} / {taskTotalCount} 완료
            </span>
          </div>
        )}
      </div>

      {/* Right Zone */}
      <div className="flex items-center gap-1.5 md:gap-2 lg:gap-gutter-sm shrink-0">
        {/* Mobile Today button (calendar only) */}
        {activeSection === 'calendar' && (
          <button
            type="button"
            onClick={onToday}
            className="md:hidden inline-flex items-center justify-center px-2.5 min-h-[34px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
          >
            오늘
          </button>
        )}

        {/* Weekly Spoon Counter */}
        <div className="hidden sm:inline-flex items-center gap-1 md:gap-1.5 lg:gap-gutter-xs px-2.5 md:px-3 lg:px-gutter-md py-1 lg:py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant whitespace-nowrap shrink-0">
          <span
            className="material-symbols-outlined material-symbols-filled text-[14px] md:text-[15px] lg:text-[16px] text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            bolt
          </span>
          <span className="font-mono text-mono-sm lg:text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            <span className="lg:hidden">{formattedLoad}/{weeklyCapacity}</span>
            <span className="hidden lg:inline">{formattedLoad} / {weeklyCapacity} 스푼</span>
          </span>
          <span className="hidden xl:inline font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            · {weeklyStatusText}
          </span>
        </div>

        {/* Daily / Weekly / Monthly Dropdown Menu (to the left of Calendar/Tasks toggle) */}
        <div ref={viewMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setViewMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={viewMenuOpen}
            aria-label="캘린더 보기 전환 메뉴"
            className={`inline-flex items-center gap-1 px-2.5 md:px-3.5 min-h-[34px] md:min-h-[36px] rounded-full border font-label text-label-sm md:text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              activeSection === 'calendar'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                : 'bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span>{VIEW_LABELS[viewMode].label}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              expand_more
            </span>
          </button>

          {viewMenuOpen && (
            <div
              role="menu"
              aria-label="보기 방식 선택"
              className="absolute right-0 mt-1.5 w-36 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg py-1 z-50"
            >
              {(['day', 'week', 'month'] as ViewMode[]).map((mode) => {
                const selected = viewMode === mode && activeSection === 'calendar';
                return (
                  <button
                    key={mode}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      onViewModeChange(mode);
                      onChangeSection('calendar');
                      setViewMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between font-label text-label-md transition-colors ${
                      selected
                        ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {selected ? 'check' : mode === 'day' ? 'view_day' : mode === 'week' ? 'calendar_view_week' : 'calendar_view_month'}
                      </span>
                      <span>{VIEW_LABELS[mode].label}</span>
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {VIEW_LABELS[mode].shortcut}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Calendar / Tasks Toggle (Google Calendar style) */}
        <div
          role="group"
          aria-label="캘린더와 할 일 전환"
          className="inline-flex items-center p-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-0.5 shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeSection('calendar')}
            aria-pressed={activeSection === 'calendar'}
            aria-label="캘린더 보기"
            title="캘린더"
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 md:px-3 min-h-[30px] md:min-h-[32px] rounded-full font-label text-label-sm md:text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              activeSection === 'calendar'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              calendar_month
            </span>
            <span className="hidden md:inline">캘린더</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeSection('tasks')}
            aria-pressed={activeSection === 'tasks'}
            aria-label="할 일 보기"
            title="할 일"
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 md:px-3 min-h-[30px] md:min-h-[32px] rounded-full font-label text-label-sm md:text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              activeSection === 'tasks'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              task_alt
            </span>
            <span className="hidden md:inline">할 일</span>
          </button>
        </div>

        {/* Search Button */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="일정 및 할 일 검색"
          title="일정 · 할 일 검색 (⌘K)"
          className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px] md:text-[20px]" aria-hidden="true">
            search
          </span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          className="hidden sm:inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* User Profile */}
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="서연 프로필 및 설정"
          className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center font-label text-label-sm md:text-label-md hover:bg-light-surface-variant dark:hover:bg-dark-surface-variant transition-colors duration-state-change shrink-0"
        >
          서연
        </button>
      </div>
    </header>
  );
};
