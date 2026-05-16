import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../theme';
import { cardShadow } from '../theme/shadows';

/**
 * Horizontal bars: focus minutes by weekday (last ~28 days).
 */
export default function WeekdayBreakdownCard({ breakdown, colors }) {
  const max = Math.max(...breakdown.map((b) => b.minutes), 1);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        cardShadow(colors.text),
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Focus by weekday</Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        Rolling 28-day distribution
      </Text>
      {breakdown.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{row.label}</Text>
          <View style={[styles.track, { backgroundColor: colors.ringTrack }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.min(100, (row.minutes / max) * 100)}%`,
                  backgroundColor: row.minutes > 0 ? colors.shortBreak : colors.border,
                },
              ]}
            />
          </View>
          <Text style={[styles.min, { color: colors.text }]}>{row.minutes}m</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  sub: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  label: {
    width: 32,
    fontSize: 12,
    fontWeight: '600',
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  min: {
    width: 36,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
