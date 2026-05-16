import AsyncStorage from '@react-native-async-storage/async-storage';
import { computeStreakAfterSession, toDateKey } from './dateHelpers';

const STORAGE_KEY = '@pomodoro_focus_timer/v1';

/** Cap session history so AsyncStorage stays small on long-term use. */
export const MAX_SESSION_LOG = 200;

export const DEFAULT_SETTINGS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  darkMode: false,
  soundEnabled: true,
  notificationsEnabled: true,
  vibrationEnabled: true,
};

export const DEFAULT_STATS = {
  /** Map of YYYY-MM-DD -> { sessions: number, minutes: number } */
  daily: {},
  /** Running streak of days with ≥1 completed focus session */
  streak: 0,
  /** Last calendar day that advanced the streak */
  lastStreakDate: null,
  /** Lifetime completed focus sessions (completed when focus timer hits 0) */
  totalFocusSessions: 0,
  /** Rolling sum of completed focus minutes (all time) */
  totalFocusMinutes: 0,
  /** Last MAX_SESSION_LOG completed focus sessions for history / analytics */
  sessionLog: [],
  /** Currently active task ID for Pomodoro integration */
  activeTaskId: null,
};

/** Default tasks array for task management */
export const DEFAULT_TASKS = [];

function backfillTotalMinutes(daily) {
  return Object.values(daily || {}).reduce((sum, d) => sum + (d?.minutes || 0), 0);
}

/**
 * Load persisted settings, stats, tasks, and merge with defaults.
 */
export async function loadPersistedState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        settings: { ...DEFAULT_SETTINGS },
        stats: { ...DEFAULT_STATS, daily: {} },
        tasks: [...DEFAULT_TASKS],
      };
    }
    const parsed = JSON.parse(raw);
    const daily = { ...(parsed.stats?.daily || {}) };
    const merged = {
      ...DEFAULT_STATS,
      ...(parsed.stats || {}),
      daily,
      sessionLog: Array.isArray(parsed.stats?.sessionLog) ? parsed.stats.sessionLog : [],
      activeTaskId: parsed.stats?.activeTaskId || null,
    };
    if (typeof merged.totalFocusMinutes !== 'number') {
      merged.totalFocusMinutes = backfillTotalMinutes(daily);
    }
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      stats: merged,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [...DEFAULT_TASKS],
    };
  } catch {
    return {
      settings: { ...DEFAULT_SETTINGS },
      stats: { ...DEFAULT_STATS, daily: {} },
      tasks: [...DEFAULT_TASKS],
    };
  }
}

export async function savePersistedState({ settings, stats, tasks }) {
  const payload = JSON.stringify({ settings, stats, tasks });
  await AsyncStorage.setItem(STORAGE_KEY, payload);
}

/**
 * Record a completed focus session: updates daily buckets, streak, totals, and append-only log.
 */
export function reduceStatsAfterFocusSession(stats, focusMinutes) {
  const todayKey = toDateKey();
  const day = stats.daily[todayKey] || { sessions: 0, minutes: 0 };
  const hadSessionTodayBefore = day.sessions > 0;
  const { streak, lastStreakDate } = computeStreakAfterSession({
    todayKey,
    lastStreakDate: stats.lastStreakDate,
    currentStreak: stats.streak,
    hadSessionTodayBefore,
  });
  const nextDay = {
    sessions: day.sessions + 1,
    minutes: day.minutes + focusMinutes,
  };

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    dateKey: todayKey,
    minutes: focusMinutes,
    completedAt: new Date().toISOString(),
  };
  const prevLog = Array.isArray(stats.sessionLog) ? stats.sessionLog : [];
  const sessionLog = [...prevLog, entry].slice(-MAX_SESSION_LOG);

  return {
    ...stats,
    streak,
    lastStreakDate,
    totalFocusSessions: stats.totalFocusSessions + 1,
    totalFocusMinutes: (stats.totalFocusMinutes || 0) + focusMinutes,
    daily: {
      ...stats.daily,
      [todayKey]: nextDay,
    },
    sessionLog,
  };
}

/**
 * Task management utilities
 */

/**
 * Create a new task
 */
export function createTask(title, description = '', priority = 'medium') {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    title,
    description,
    priority: priority.toLowerCase(), // 'high', 'medium', 'low'
    completed: false,
    completedPomodoros: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update an existing task
 */
export function updateTask(tasks, taskId, updates) {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, ...updates, updatedAt: new Date().toISOString() }
      : task
  );
}

/**
 * Delete a task
 */
export function deleteTask(tasks, taskId) {
  return tasks.filter((task) => task.id !== taskId);
}

/**
 * Mark task as completed
 */
export function completeTask(tasks, taskId) {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, completed: true, completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      : task
  );
}

/**
 * Increment pomodoro count for a task
 */
export function incrementTaskPomodoros(tasks, taskId) {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, completedPomodoros: (task.completedPomodoros || 0) + 1, updatedAt: new Date().toISOString() }
      : task
  );
}

/**
 * Filter tasks by status and search query
 */
export function filterTasks(tasks, status = 'all', searchQuery = '') {
  let filtered = [...tasks];

  // Filter by status
  if (status === 'pending') {
    filtered = filtered.filter((task) => !task.completed);
  } else if (status === 'completed') {
    filtered = filtered.filter((task) => task.completed);
  }

  // Filter by search query
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
    );
  }

  // Sort: pending first, then by priority (high > medium > low), then by date
  filtered.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return filtered;
}
