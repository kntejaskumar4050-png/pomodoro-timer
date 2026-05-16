import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { darkColors, lightColors } from '../theme/colors';
import {
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  DEFAULT_TASKS,
  loadPersistedState,
  reduceStatsAfterFocusSession,
  savePersistedState,
  createTask,
  updateTask as updateTaskUtil,
  deleteTask as deleteTaskUtil,
  completeTask as completeTaskUtil,
  incrementTaskPomodoros as incrementTaskPomodorosUtil,
} from '../utils/storage';

const AppContext = createContext(null);

/**
 * App-wide settings + statistics + tasks + theme colors.
 * Everything is stored locally via AsyncStorage — no network or accounts.
 */
export function AppProvider({ children }) {
  const [settings, setSettingsState] = useState(DEFAULT_SETTINGS);
  const [stats, setStatsState] = useState(() => ({ ...DEFAULT_STATS, daily: {} }));
  const [tasks, setTasksState] = useState(DEFAULT_TASKS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { settings: s, stats: st, tasks: t } = await loadPersistedState();
      if (!cancelled) {
        setSettingsState(s);
        setStatsState(st);
        setTasksState(t);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (nextSettings, nextStats, nextTasks) => {
    await savePersistedState({ settings: nextSettings, stats: nextStats, tasks: nextTasks });
  }, []);

  const setSettings = useCallback(
    async (partial) => {
      const next = { ...settings, ...partial };
      setSettingsState(next);
      await persist(next, stats, tasks);
    },
    [settings, stats, tasks, persist]
  );

  const setStats = useCallback(
    async (nextStats) => {
      setStatsState(nextStats);
      await persist(settings, nextStats, tasks);
    },
    [settings, tasks, persist]
  );

  const setTasks = useCallback(
    async (nextTasks) => {
      setTasksState(nextTasks);
      await persist(settings, stats, nextTasks);
    },
    [settings, stats, persist]
  );

  const recordCompletedFocusSession = useCallback(
    async (focusMinutes) => {
      const next = reduceStatsAfterFocusSession(stats, focusMinutes);
      setStatsState(next);
      await persist(settings, next, tasks);
      
      // Increment pomodoro count for active task if exists
      if (stats.activeTaskId) {
        const updatedTasks = incrementTaskPomodorosUtil(tasks, stats.activeTaskId);
        setTasksState(updatedTasks);
        await persist(settings, next, updatedTasks);
      }
    },
    [settings, stats, tasks, persist]
  );

  // Task management functions
  const addTask = useCallback(
    async (title, description = '', priority = 'medium') => {
      const newTask = createTask(title, description, priority);
      const updatedTasks = [...tasks, newTask];
      setTasksState(updatedTasks);
      await persist(settings, stats, updatedTasks);
      return newTask;
    },
    [settings, stats, tasks, persist]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      const updatedTasks = updateTaskUtil(tasks, taskId, updates);
      setTasksState(updatedTasks);
      await persist(settings, stats, updatedTasks);
    },
    [settings, stats, tasks, persist]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const updatedTasks = deleteTaskUtil(tasks, taskId);
      setTasksState(updatedTasks);
      
      // Clear active task if deleted task was active
      const updatedStats = stats.activeTaskId === taskId 
        ? { ...stats, activeTaskId: null }
        : stats;
      setStatsState(updatedStats);
      
      await persist(settings, updatedStats, updatedTasks);
    },
    [settings, stats, tasks, persist]
  );

  const completeTask = useCallback(
    async (taskId) => {
      const updatedTasks = completeTaskUtil(tasks, taskId);
      setTasksState(updatedTasks);
      await persist(settings, stats, updatedTasks);
    },
    [settings, stats, tasks, persist]
  );

  const setActiveTask = useCallback(
    async (taskId) => {
      const updatedStats = { ...stats, activeTaskId: taskId };
      setStatsState(updatedStats);
      await persist(settings, updatedStats, tasks);
    },
    [settings, stats, tasks, persist]
  );

  const colors = useMemo(
    () => (settings.darkMode ? darkColors : lightColors),
    [settings.darkMode]
  );

  const value = useMemo(
    () => ({
      ready,
      settings,
      setSettings,
      stats,
      setStats,
      tasks,
      setTasks,
      recordCompletedFocusSession,
      addTask,
      updateTask,
      deleteTask,
      completeTask,
      setActiveTask,
      colors,
    }),
    [
      ready,
      settings,
      setSettings,
      stats,
      setStats,
      tasks,
      setTasks,
      recordCompletedFocusSession,
      addTask,
      updateTask,
      deleteTask,
      completeTask,
      setActiveTask,
      colors,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
