/**
 * Pomodoro session types used across the app.
 */

export const SESSION = {
  FOCUS: 'focus',
  SHORT: 'short',
  LONG: 'long',
};

/**
 * Human-readable labels for tabs and notifications.
 */
export function sessionLabel(mode) {
  switch (mode) {
    case SESSION.FOCUS:
      return 'Focus';
    case SESSION.SHORT:
      return 'Short break';
    case SESSION.LONG:
      return 'Long break';
    default:
      return 'Timer';
  }
}
