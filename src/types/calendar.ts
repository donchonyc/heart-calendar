export type EnergyLayer = 'focus' | 'collab' | 'recovery';

export type ViewMode = 'day' | 'week' | 'month';

export interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  /** Start time in HH:MM (24h), omitted when isAllDay is true */
  startTime: string;
  /** End time in HH:MM (24h), omitted when isAllDay is true */
  endTime: string;
  layer: EnergyLayer;
  /** Negative for energy drain (e.g. -3), positive for recovery (e.g. +1.5) */
  spoons: number;
  icon: string;
  notes: string;
  isAllDay?: boolean;
}

export interface LayerConfig {
  id: EnergyLayer;
  label: string;
  rateLabel: string;
  defaultRatePerHour: number;
  icon: string;
}

export interface DaySpoonSummary {
  date: string;
  drain: number;
  recovery: number;
  netLoad: number;
  /** Percentage of daily budget (0..100+) */
  percent: number;
  isRestOnly: boolean;
}

export type AppSection = 'calendar' | 'tasks';

export interface TaskSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  listId: string;
  title: string;
  notes: string;
  dueDate?: string;
  layer: EnergyLayer;
  spoons: number;
  completed: boolean;
  starred: boolean;
  subtasks: TaskSubtask[];
  createdAt: number;
}

export interface TaskList {
  id: string;
  title: string;
  color: 'primary' | 'secondary' | 'tertiary';
}

