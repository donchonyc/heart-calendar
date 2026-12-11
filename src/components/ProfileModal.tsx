import React from 'react';
import { COLOR_LABEL_CONFIGS } from '../data/seedEvents';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyCapacity: number;
  onChangeDailyCapacity: (val: number) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  dailyCapacity,
  onChangeDailyCapacity,
  isDark,
  onToggleTheme,
  onResetDemoData,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-center justify-center p-4 animate-backdrop-enter"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="멤버 설정 및 테마 구성"
        className="w-full max-w-md rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto animate-modal-enter"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center font-label text-label-lg">
              서
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                설정 및 테마
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                하루 스푼 목표량과 캘린더 화면 설정을 조정합니다.
              </p>
            </div>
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

        {/* Daily Spoon Capacity Slider */}
        <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              하루 스푼 목표
            </span>
            <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
              {dailyCapacity} 스푼 / 일
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={16}
            step={1}
            value={dailyCapacity}
            onChange={(e) => onChangeDailyCapacity(Number(e.target.value))}
            className="w-full accent-light-primary dark:accent-dark-primary"
          />
          <div className="flex justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>6 (여유)</span>
            <span>10 (기본)</span>
            <span>16 (넉넉)</span>
          </div>
        </div>

        {/* Color Label Palette Reference (.md) */}
        <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
            색상 테마 및 라벨 팔레트
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {COLOR_LABEL_CONFIGS.map((swatch) => (
              <div
                key={swatch.id}
                className={`px-2 py-1.5 rounded-sm ${swatch.chipClass}`}
              >
                <p className="font-label text-label-sm truncate">{swatch.name}</p>
                <p className="font-body text-body-sm opacity-90 truncate">{swatch.category}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Theme Switch */}
        <div className="flex items-center justify-between py-1">
          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
            화면 테마
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
            <span>{isDark ? '다크 모드' : '라이트 모드'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
            className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap shrink-0"
          >
            샘플 데이터 초기화
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-light-ink dark:bg-dark-ink text-light-on-ink dark:text-dark-on-ink font-label text-label-md hover:bg-light-ink-hover dark:hover:bg-dark-ink-hover transition-all duration-200 active:scale-[0.97] whitespace-nowrap shrink-0"
          >
            완료
          </button>
        </div>
      </div>
    </div>
  );
};
