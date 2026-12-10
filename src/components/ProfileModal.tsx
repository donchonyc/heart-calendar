import React from 'react';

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
      className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="서연 프로필 및 스푼 설정"
        className="w-full max-w-sm rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center font-label text-label-lg">
              서연
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                서연님의 에너지 설정
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                일일 스푼 예산을 컨디션에 맞게 조정하세요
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
              하루 권장 스푼 용량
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
            <span>6 (차분한 날)</span>
            <span>10 (기본)</span>
            <span>16 (여유)</span>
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
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors"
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
            className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
          >
            기본 샘플 일정으로 초기화
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
          >
            완료
          </button>
        </div>
      </div>
    </div>
  );
};
