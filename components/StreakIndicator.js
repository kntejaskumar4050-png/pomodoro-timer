import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, radius } from '../theme';

/**
 * Visual streak indicator showing consecutive days of focus.
 * Displays fire icons for active streak days with motivational text.
 */
export default function StreakIndicator({ streak, colors }) {
  const maxDisplay = 7;
  const displayStreak = Math.min(streak, maxDisplay);
  const streakArray = Array.from({ length: maxDisplay }, (_, i) => i < displayStreak);

  const getMotivationalText = (streakCount) => {
    if (streakCount === 0) return 'Start your streak today!';
    if (streakCount === 1) return 'Great start!';
    if (streakCount === 2) return 'Building momentum!';
    if (streakCount === 3) return 'On fire!';
    if (streakCount === 4) return 'Unstoppable!';
    if (streakCount === 5) return 'Legendary!';
    if (streakCount >= 6) return 'Productivity master!';
    return 'Keep going!';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.streakCount, { color: colors.text }]}>
          {streak} day{streak !== 1 ? 's' : ''}
        </Text>
        <Text style={[styles.motivation, { color: colors.textSecondary }]}>
          {getMotivationalText(streak)}
        </Text>
      </View>
      <View style={styles.dotsContainer}>
        {streakArray.map((active, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: active ? colors.focus : colors.ringTrack,
                borderColor: active ? colors.focus : colors.border,
              },
            ]}
          >
            {active && (
              <Ionicons name="flame" size={12} color="#FFFFFF" />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  streakCount: {
    fontSize: 18,
    fontWeight: '800',
  },
  motivation: {
    fontSize: 13,
    fontWeight: '600',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
