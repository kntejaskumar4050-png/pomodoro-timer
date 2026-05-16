/**
 * Calendar helpers for streaks and daily stats (local device time).
 */

export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns YYYY-MM-DD for the previous calendar day.
 */
export function previousDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return toDateKey(dt);
}

/**
 * Update streak when a focus session completes on `todayKey`.
 * - Same day: streak unchanged.
 * - Yesterday had activity: increment streak.
 * - Otherwise: reset to 1 (today is a fresh streak day).
 */
export function computeStreakAfterSession({
  todayKey,
  lastStreakDate,
  currentStreak,
  hadSessionTodayBefore,
}) {
  if (hadSessionTodayBefore) {
    return { streak: currentStreak, lastStreakDate };
  }
  if (!lastStreakDate) {
    return { streak: 1, lastStreakDate: todayKey };
  }
  if (lastStreakDate === todayKey) {
    return { streak: currentStreak, lastStreakDate };
  }
  const yesterdayKey = previousDateKey(todayKey);
  if (lastStreakDate === yesterdayKey) {
    return { streak: currentStreak + 1, lastStreakDate: todayKey };
  }
  return { streak: 1, lastStreakDate: todayKey };
}
