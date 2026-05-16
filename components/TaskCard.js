import React, { useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DashboardCard from './DashboardCard';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/**
 * Animated task card with priority indicator, completion status, and pomodoro progress.
 * Supports swipe-to-delete and tap-to-complete interactions.
 */
export default function TaskCard({
  task,
  colors,
  onPress,
  onLongPress,
  onToggleComplete,
  onDelete,
  isActive,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      tension: 50,
      friction: 7,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 7,
    }).start();
  };

  const handleToggleComplete = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggleComplete();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return colors.danger;
      case 'medium':
        return colors.accent;
      case 'low':
        return colors.success;
      default:
        return colors.accent;
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high':
        return 'High';
      case 'medium':
        return 'Medium';
      case 'low':
        return 'Low';
      default:
        return 'Medium';
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim }}>
      <DashboardCard
        colors={colors}
        style={[
          styles.card,
          cardShadow(colors.text),
          isActive && styles.activeCard,
          task.completed && styles.completedCard,
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            handlePressIn();
            setTimeout(() => {
              handlePressOut();
              onPress();
            }, 50);
          }}
          onLongPress={onLongPress}
          activeOpacity={0.7}
          style={styles.touchable}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity
                onPress={handleToggleComplete}
                style={[
                  styles.checkbox,
                  {
                    borderColor: task.completed ? colors.success : colors.border,
                    backgroundColor: task.completed ? colors.success : 'transparent',
                  },
                ]}
              >
                {task.completed && (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
              <View style={styles.titleContainer}>
                <Text
                  style={[
                    styles.title,
                    { color: task.completed ? colors.textSecondary : colors.text },
                    task.completed && styles.completedText,
                  ]}
                  numberOfLines={2}
                >
                  {task.title}
                </Text>
                {task.description && (
                  <Text
                    style={[styles.description, { color: colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {task.description}
                  </Text>
                )}
              </View>
            </View>
            <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <View style={styles.priorityBadge}>
              <View
                style={[
                  styles.priorityDot,
                  { backgroundColor: getPriorityColor(task.priority) },
                ]}
              />
              <Text style={[styles.priorityText, { color: colors.textSecondary }]}>
                {getPriorityLabel(task.priority)}
              </Text>
            </View>

            {task.completedPomodoros > 0 && (
              <View style={styles.pomodoroBadge}>
                <Ionicons name="timer-outline" size={14} color={colors.accent} />
                <Text style={[styles.pomodoroText, { color: colors.textSecondary }]}>
                  {task.completedPomodoros} pomodoro{task.completedPomodoros !== 1 ? 's' : ''}
                </Text>
              </View>
            )}

            {isActive && (
              <View style={styles.activeBadge}>
                <Ionicons name="play-circle" size={14} color={colors.success} />
                <Text style={[styles.activeText, { color: colors.success }]}>Active</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </DashboardCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  activeCard: {
    borderWidth: 2,
  },
  completedCard: {
    opacity: 0.7,
  },
  touchable: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  completedText: {
    textDecorationLine: 'line-through',
  },
  description: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  deleteButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  pomodoroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pomodoroText: {
    fontSize: 12,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
