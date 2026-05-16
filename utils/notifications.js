import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { sessionLabel } from './pomodoro';

/** Stable id so we can cancel/reschedule the same timer notification. */
export const TIMER_NOTIFICATION_ID = 'pomodoro-timer-complete';

/**
 * Configure how notifications behave while the app is foregrounded.
 */
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/**
 * Android requires a channel for heads-up notifications.
 */
export async function ensureAndroidTimerChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('timer', {
    name: 'Timer alerts',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 220, 110, 220],
    sound: 'default',
  });
}

export async function requestNotificationPermission() {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted || existing.status === 'granted') {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted === true || requested.status === 'granted';
}

/**
 * Schedule a local notification to fire when the timer completes.
 * Cancels any previous scheduled timer notification first.
 */
export async function scheduleTimerCompletion({ seconds, mode }) {
  await Notifications.cancelScheduledNotificationAsync(TIMER_NOTIFICATION_ID).catch(() => {});
  const safeSeconds = Math.max(1, Math.ceil(seconds));

  const trigger = {
    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
    seconds: safeSeconds,
    ...(Platform.OS === 'android' ? { channelId: 'timer' } : {}),
  };

  await Notifications.scheduleNotificationAsync({
    identifier: TIMER_NOTIFICATION_ID,
    content: {
      title: `${sessionLabel(mode)} finished`,
      body: 'Nice work — ready for the next step.',
      sound: true,
    },
    trigger,
  });
}

export async function cancelScheduledTimerNotification() {
  await Notifications.cancelScheduledNotificationAsync(TIMER_NOTIFICATION_ID).catch(() => {});
}
