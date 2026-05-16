import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import CircularProgressRing from '../components/CircularProgressRing';
import ModeSelector from '../components/ModeSelector';
import FloatingTimerFAB from '../components/FloatingTimerFAB';
import SecondaryButton from '../components/SecondaryButton';
import ScreenContainer from '../components/ScreenContainer';
import DashboardCard from '../components/DashboardCard';
import StreakIndicator from '../components/StreakIndicator';
import ProductivitySummaryCard from '../components/ProductivitySummaryCard';
import { spacing } from '../theme';
import { formatTime } from '../utils/time';
import { SESSION, sessionLabel } from '../utils/pomodoro';
import { playAlarmSound } from '../utils/sound';
import {
  cancelScheduledTimerNotification,
  ensureAndroidTimerChannel,
  requestNotificationPermission,
  scheduleTimerCompletion,
} from '../utils/notifications';
import { toDateKey } from '../utils/dateHelpers';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function durationSeconds(mode, settings) {
  switch (mode) {
    case SESSION.FOCUS:
      return settings.focusMinutes * 60;
    case SESSION.SHORT:
      return settings.shortBreakMinutes * 60;
    case SESSION.LONG:
      return settings.longBreakMinutes * 60;
    default:
      return settings.focusMinutes * 60;
  }
}

/**
 * Main Pomodoro experience: deadline-synced countdown, ring, cycle tracking, quick stats, and active task integration.
 */
export default function TimerScreen() {
  const { ready, settings, colors, stats, recordCompletedFocusSession, tasks, setActiveTask } = useApp();
  const [mode, setMode] = useState(SESSION.FOCUS);
  const [secondsLeft, setSecondsLeft] = useState(() => durationSeconds(SESSION.FOCUS, settings));
  const [running, setRunning] = useState(false);
  /** Completed focus sessions in the current 4-step cycle (0–3; long break when rolling to 0 after 3). */
  const [cycleIndex, setCycleIndex] = useState(0);

  const activeTask = tasks.find((task) => task.id === stats.activeTaskId);

  const deadlineRef = useRef(null);
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const headerOpacity = useRef(new Animated.Value(1)).current;
  const cardScale = useRef(new Animated.Value(1)).current;
  const celebrationOpacity = useRef(new Animated.Value(0)).current;

  const total = useMemo(() => durationSeconds(mode, settings), [mode, settings]);
  const progress = total > 0 ? 1 - secondsLeft / total : 0;
  const ringColor =
    mode === SESSION.FOCUS
      ? colors.focus
      : mode === SESSION.SHORT
        ? colors.shortBreak
        : colors.longBreak;

  const todayKey = toDateKey();
  const todayStats = stats.daily[todayKey] || { sessions: 0, minutes: 0 };
  const cycleCaption =
    mode === SESSION.LONG
      ? 'Long break — you completed 4 focus sessions.'
      : `${cycleIndex} / 4 sessions toward long break`;
  /** Filled segment indicators in the 4-step Pomodoro cycle. */
  const pomodoroDotsFilled = mode === SESSION.LONG ? 4 : cycleIndex;

  const handleCompleteRef = useRef(() => {});

  const applyMode = useCallback(
    (nextMode) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setMode(nextMode);
      setSecondsLeft(durationSeconds(nextMode, settings));
    },
    [settings]
  );

  /** When a session reaches 0: feedback, stats, auto-switch (short / long / focus). */
  const onSessionComplete = useCallback(async () => {
    await cancelScheduledTimerNotification();

    // Celebration animation
    celebrationOpacity.setValue(0);
    Animated.sequence([
      Animated.timing(celebrationOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(celebrationOpacity, {
        toValue: 0,
        duration: 1500,
        useNativeDriver: true,
      }),
    ]).start();

    if (settings.vibrationEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    if (settings.soundEnabled) {
      playAlarmSound();
    }

    if (mode === SESSION.FOCUS) {
      await recordCompletedFocusSession(settings.focusMinutes);
      const nextCycle = (cycleIndex + 1) % 4;
      const nextBreak = nextCycle === 0 ? SESSION.LONG : SESSION.SHORT;
      setCycleIndex(nextCycle);
      applyMode(nextBreak);
      setRunning(true);
    } else {
      applyMode(SESSION.FOCUS);
      setRunning(true);
    }
  }, [mode, settings, cycleIndex, applyMode, recordCompletedFocusSession, celebrationOpacity]);

  useEffect(() => {
    handleCompleteRef.current = onSessionComplete;
  }, [onSessionComplete]);

  /**
   * Wall-clock aligned countdown: corrects drift if the JS thread stalls.
   */
  useEffect(() => {
    if (!running) return undefined;
    deadlineRef.current = Date.now() + secondsLeftRef.current * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) {
        clearInterval(id);
        setRunning(false);
        setTimeout(() => handleCompleteRef.current(), 0);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    Animated.timing(headerOpacity, {
      toValue: running ? 0.85 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [running, headerOpacity]);

  useEffect(() => {
    Animated.spring(cardScale, {
      toValue: running ? 1.02 : 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [running, cardScale]);

  useEffect(() => {
    (async () => {
      if (!running || secondsLeft <= 0) {
        await cancelScheduledTimerNotification();
        return;
      }
      if (!settings.notificationsEnabled) return;
      await scheduleTimerCompletion({ seconds: secondsLeft, mode });
    })();
  }, [running, mode, settings.notificationsEnabled]);

  useEffect(() => {
    (async () => {
      await ensureAndroidTimerChannel();
      if (settings.notificationsEnabled) {
        await requestNotificationPermission();
      }
    })();
  }, [settings.notificationsEnabled]);

  useEffect(() => {
    if (!ready || running) return;
    setSecondsLeft(durationSeconds(mode, settings));
  }, [
    ready,
    running,
    mode,
    settings.focusMinutes,
    settings.shortBreakMinutes,
    settings.longBreakMinutes,
  ]);

  const onSelectMode = (next) => {
    if (next === mode) return;
    setRunning(false);
    cancelScheduledTimerNotification().catch(() => {});
    applyMode(next);
  };

  const onToggleRun = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setRunning((r) => !r);
  };

  const onReset = () => {
    setRunning(false);
    cancelScheduledTimerNotification().catch(() => {});
    setSecondsLeft(durationSeconds(mode, settings));
  };

  const handleClearActiveTask = async () => {
    await setActiveTask(null);
  };

  return (
    <ScreenContainer>
      <Fragment>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: headerOpacity }}>
            <Text style={[styles.title, { color: colors.text }]}>Focus Timer</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              {running ? 'Stay present — one breath at a time.' : 'Deep work, then recover.'}
            </Text>
          </Animated.View>

          {activeTask && (
            <DashboardCard colors={colors} style={[styles.activeTaskCard, { borderColor: colors.accent }]}>
              <View style={styles.activeTaskHeader}>
                <View style={styles.activeTaskLeft}>
                  <Ionicons name="play-circle" size={20} color={colors.accent} />
                  <Text style={[styles.activeTaskLabel, { color: colors.accent }]}>Active Task</Text>
                </View>
                <TouchableOpacity onPress={handleClearActiveTask} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.activeTaskTitle, { color: colors.text }]}>{activeTask.title}</Text>
              {activeTask.description && (
                <Text style={[styles.activeTaskDescription, { color: colors.textSecondary }]}>
                  {activeTask.description}
                </Text>
              )}
              <View style={styles.activeTaskFooter}>
                <View style={styles.pomodoroProgress}>
                  <Ionicons name="timer-outline" size={14} color={colors.accent} />
                  <Text style={[styles.pomodoroText, { color: colors.textSecondary }]}>
                    {activeTask.completedPomodoros || 0} pomodoro{activeTask.completedPomodoros !== 1 ? 's' : ''} completed
                  </Text>
                </View>
              </View>
            </DashboardCard>
          )}

          <Animated.View style={{ transform: [{ scale: cardScale }] }}>
            <ProductivitySummaryCard
              icon="timer-outline"
              value={todayStats.sessions}
              label="Today's Pomodoros"
              colors={colors}
              iconColor={colors.accent}
              style={styles.summaryCard}
            />
            <ProductivitySummaryCard
              icon="flame-outline"
              value={stats.streak}
              label="Day Streak"
              colors={colors}
              iconColor={colors.focus}
              style={styles.summaryCard}
            />
          </Animated.View>

          <StreakIndicator streak={stats.streak} colors={colors} />

          <Text style={[styles.cycleLabel, { color: colors.textSecondary }]}>{cycleCaption}</Text>
          <View style={styles.dots}>
            {[0, 1, 2, 3].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i < pomodoroDotsFilled ? colors.accent : colors.ringTrack,
                    borderColor: colors.border,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.ringWrap}>
            <Animated.View style={{ opacity: celebrationOpacity, position: 'absolute', zIndex: 10 }}>
              <Text style={[styles.celebrationText, { color: colors.success }]}>🎉 Great Job!</Text>
            </Animated.View>
            <CircularProgressRing
              progress={Math.min(1, Math.max(0, progress))}
              trackColor={colors.ringTrack}
              progressColor={ringColor}
              timeColor={colors.text}
              label={sessionLabel(mode)}
              timeText={formatTime(secondsLeft)}
              isRunning={running}
            />
          </View>

          <ModeSelector activeMode={mode} onSelect={onSelectMode} colors={colors} />

          <View style={styles.actions}>
            <SecondaryButton label="Reset" onPress={onReset} colors={colors} />
            <SecondaryButton
              label={running ? 'Pause' : 'Start'}
              onPress={onToggleRun}
              colors={colors}
            />
          </View>
        </ScrollView>

        <FloatingTimerFAB running={running} onPress={onToggleRun} colors={colors} />
      </Fragment>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sub: {
    marginTop: spacing.sm,
    fontSize: 16,
    lineHeight: 22,
  },
  activeTaskCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderWidth: 2,
  },
  activeTaskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  activeTaskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  activeTaskLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  clearButton: {
    padding: spacing.sm,
  },
  activeTaskTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  activeTaskDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  activeTaskFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pomodoroProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pomodoroText: {
    fontSize: 13,
  },
  summaryCard: {
    marginBottom: spacing.sm,
  },
  cycleLabel: {
    marginTop: spacing.md,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  ringWrap: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  celebrationText: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  actions: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
