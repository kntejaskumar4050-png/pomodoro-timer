import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DashboardCard from './DashboardCard';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';

/**
 * Enhanced insight bullets with icons and visual indicators for the statistics dashboard.
 * Provides motivational and analytical insights based on user productivity data.
 */
export default function InsightsPanel({ lines, colors }) {
  const getInsightIcon = (line) => {
    if (line.includes('streak')) return 'flame-outline';
    if (line.includes('week')) return 'calendar-outline';
    if (line.includes('month')) return 'bar-chart-outline';
    if (line.includes('All-time')) return 'trophy-outline';
    return 'bulb';
  };

  const getInsightColor = (line) => {
    if (line.includes('streak')) return colors.focus;
    if (line.includes('week')) return colors.accent;
    if (line.includes('month')) return colors.shortBreak;
    if (line.includes('All-time')) return colors.longBreak;
    return colors.accent;
  };

  return (
    <DashboardCard colors={colors} style={[styles.card, cardShadow(colors.text)]}>
      <View style={styles.header}>
        <Ionicons name="lightbulb-outline" size={20} color={colors.accent} />
        <Text style={[styles.title, { color: colors.text }]}>Productivity Insights</Text>
      </View>
      {lines.map((line, i) => (
        <View key={i} style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: colors.accentMuted }]}>
            <Ionicons name={getInsightIcon(line)} size={16} color={getInsightColor(line)} />
          </View>
          <Text style={[styles.text, { color: colors.textSecondary }]}>{line}</Text>
        </View>
      ))}
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
    paddingTop: 6,
  },
});
