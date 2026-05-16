import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import ScreenContainer from '../components/ScreenContainer';
import WeeklyBarChart from '../components/WeeklyBarChart';
import WeekdayBreakdownCard from '../components/WeekdayBreakdownCard';
import DashboardCard from '../components/DashboardCard';
import ProductivitySummaryCard from '../components/ProductivitySummaryCard';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';
import {
  rollingDateKeys,
  sumWeek,
  weekdayMinutesBreakdown,
  recentSessionEntries,
} from '../utils/analytics';
import { formatDurationMinutes } from '../utils/time';

function formatHistoryDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

/**
 * Charts, weekday breakdown, and scrollable session history.
 */
export default function AnalyticsScreen() {
  const { stats, colors } = useApp();
  const weekKeys = rollingDateKeys(7);
  const weekTotals = useMemo(() => sumWeek(stats, weekKeys), [stats, weekKeys]);
  const breakdown = useMemo(() => weekdayMinutesBreakdown(stats, 28), [stats]);
  const history = useMemo(() => recentSessionEntries(stats, 50), [stats]);

  return (
    <ScreenContainer>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scroll}
        ListHeaderComponent={
          <>
            <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              Charts and history from completed focus sessions.
            </Text>

            <View style={styles.cardGrid}>
              <ProductivitySummaryCard
                icon="calendar-outline"
                value={weekTotals.sessions}
                label="Week Pomodoros"
                colors={colors}
                iconColor={colors.accent}
                style={[styles.kpi, cardShadow(colors.text)]}
              />
              <ProductivitySummaryCard
                icon="time-outline"
                value={formatDurationMinutes(weekTotals.minutes)}
                label="Week Focus"
                colors={colors}
                iconColor={colors.focus}
                style={[styles.kpi, cardShadow(colors.text)]}
              />
              <ProductivitySummaryCard
                icon="trophy-outline"
                value={formatDurationMinutes(stats.totalFocusMinutes || 0)}
                label="All-time Focus"
                colors={colors}
                iconColor={colors.longBreak}
                style={[styles.kpi, cardShadow(colors.text)]}
              />
              <ProductivitySummaryCard
                icon="list-outline"
                value={stats.totalFocusSessions || 0}
                label="Total Sessions"
                colors={colors}
                iconColor={colors.shortBreak}
                style={[styles.kpi, cardShadow(colors.text)]}
              />
            </View>

            <WeeklyBarChart weekKeys={weekKeys} stats={stats} colors={colors} />
            <WeekdayBreakdownCard breakdown={breakdown} colors={colors} />

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Session history</Text>
            <Text style={[styles.sectionSub, { color: colors.textSecondary }]}>
              Recent completed focus blocks
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.historyRow,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.accent }]} />
            <View style={styles.historyBody}>
              <Text style={[styles.historyTitle, { color: colors.text }]}>
                {item.minutes} min focus
              </Text>
              <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                {item.dateKey} · {formatHistoryDate(item.completedAt)}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No sessions yet — finish a focus timer on the Timer tab.
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  sub: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  kpi: {
    width: '47%',
    minWidth: 140,
    flexGrow: 1,
  },
  sectionTitle: {
    marginTop: spacing.xl,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: spacing.sm,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.md,
  },
  historyBody: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  historyMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  empty: {
    textAlign: 'center',
    padding: spacing.lg,
    fontSize: 15,
  },
});
