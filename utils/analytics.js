/**
 * Derive productivity metrics and human-friendly insights from local stats.
 */

import { toDateKey } from './dateHelpers';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Last N calendar date keys ending today.
 */
export function rollingDateKeys(n) {
  const keys = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function sumWeek(stats, weekKeys) {
  return weekKeys.reduce(
    (acc, key) => {
      const d = stats.daily[key] || { sessions: 0, minutes: 0 };
      acc.sessions += d.sessions;
      acc.minutes += d.minutes;
      return acc;
    },
    { sessions: 0, minutes: 0 }
  );
}

/**
 * Minutes aggregated by weekday (0 Sun .. 6 Sat) from daily map for recent days.
 */
export function weekdayMinutesBreakdown(stats, lookbackDays = 28) {
  const buckets = [0, 0, 0, 0, 0, 0, 0];
  const keys = rollingDateKeys(lookbackDays);
  keys.forEach((key) => {
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const wd = dt.getDay();
    const day = stats.daily[key];
    if (day?.minutes) buckets[wd] += day.minutes;
  });
  return WEEKDAY_LABELS.map((label, i) => ({ label, minutes: buckets[i], weekdayIndex: i }));
}

export function pickTopWeekday(breakdown) {
  let max = -1;
  let label = null;
  breakdown.forEach((b) => {
    if (b.minutes > max) {
      max = b.minutes;
      label = b.label;
    }
  });
  return max > 0 ? { label, minutes: max } : null;
}

/**
 * Short motivational bullets for the statistics dashboard.
 */
export function buildInsights(stats, todayKey) {
  const lines = [];
  const weekKeys = rollingDateKeys(7);
  const week = sumWeek(stats, weekKeys);
  const today = stats.daily[todayKey] || { sessions: 0, minutes: 0 };

  if (stats.streak >= 2) {
    lines.push(`You're on a ${stats.streak}-day focus streak — outstanding consistency.`);
  } else if (stats.streak === 1 && today.sessions > 0) {
    lines.push('Great start today — one focused day is how streaks begin.');
  }

  if (week.sessions > 0) {
    lines.push(`This week: ${week.sessions} pomodoro${week.sessions === 1 ? '' : 's'} · ${week.minutes} focus minutes.`);
  }

  const breakdown = weekdayMinutesBreakdown(stats, 28);
  const top = pickTopWeekday(breakdown);
  if (top) {
    lines.push(`In the last month, ${top.label} saw your highest focus volume (${top.minutes} min).`);
  }

  if ((stats.totalFocusMinutes || 0) > 0) {
    lines.push(`All-time deep work logged: ${stats.totalFocusMinutes || 0} minutes across ${stats.totalFocusSessions || 0} sessions.`);
  }

  if (lines.length === 0) {
    lines.push('Complete a focus timer to unlock personalized insights.');
  }

  return lines.slice(0, 4);
}

export function recentSessionEntries(stats, limit = 40) {
  const log = stats.sessionLog || [];
  return log.slice(-limit).reverse();
}
