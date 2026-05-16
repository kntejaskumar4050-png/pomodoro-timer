import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DashboardCard from './DashboardCard';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';

/**
 * Productivity summary card with icon, value, label, and optional trend indicator.
 * Used in dashboard and statistics screens to display key metrics.
 */
export default function ProductivitySummaryCard({
  icon,
  value,
  label,
  trend,
  colors,
  style,
  iconColor,
}) {
  const trendIcon = trend > 0 ? 'trending-up' : trend < 0 ? 'trending-down' : null;
  const trendColor = trend > 0 ? colors.success : trend < 0 ? colors.danger : colors.textSecondary;

  return (
    <DashboardCard colors={colors} style={[styles.card, cardShadow(colors.text), style]}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: colors.accentMuted }]}>
          <Ionicons name={icon} size={20} color={iconColor || colors.accent} />
        </View>
        {trendIcon && (
          <View style={styles.trendContainer}>
            <Ionicons name={trendIcon} size={14} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    minHeight: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
});
