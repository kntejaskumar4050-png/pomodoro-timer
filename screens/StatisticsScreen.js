import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import ScreenContainer from '../components/ScreenContainer';
import DashboardCard from '../components/DashboardCard';
import WeeklyBarChart from '../components/WeeklyBarChart';
import InsightsPanel from '../components/InsightsPanel';
import ProductivitySummaryCard from '../components/ProductivitySummaryCard';
import StreakIndicator from '../components/StreakIndicator';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';
import { toDateKey } from '../utils/dateHelpers';
import { rollingDateKeys, sumWeek, buildInsights } from '../utils/analytics';
import { formatDurationMinutes } from '../utils/time';

function formatDayShort(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

/**
 * Productivity dashboard: KPI cards, 7-day chart, insights, recent daily list.
 */
export default function StatisticsScreen() {
  const { stats, colors } = useApp();
  const todayKey = toDateKey();
  const today = stats.daily[todayKey] || { sessions: 0, minutes: 0 };
  const weekKeys = rollingDateKeys(7);
  const week = sumWeek(stats, weekKeys);
  const insightLines = buildInsights(stats, todayKey);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Your rhythm, locally — calm metrics, no accounts.
        </Text>

        <View style={styles.cardGrid}>
          <ProductivitySummaryCard
            icon="flame-outline"
            value={stats.streak}
            label="Day Streak"
            colors={colors}
            iconColor={colors.focus}
            style={[styles.kpi, cardShadow(colors.text)]}
          />
          <ProductivitySummaryCard
            icon="calendar-outline"
            value={week.sessions}
            label="Week Pomodoros"
            colors={colors}
            iconColor={colors.accent}
            style={[styles.kpi, cardShadow(colors.text)]}
          />
          <ProductivitySummaryCard
            icon="timer-outline"
            value={today.sessions}
            label="Today Sessions"
            colors={colors}
            iconColor={colors.shortBreak}
            style={[styles.kpi, cardShadow(colors.text)]}
          />
          <ProductivitySummaryCard
            icon="time-outline"
            value={formatDurationMinutes(today.minutes)}
            label="Today Focus"
            colors={colors}
            iconColor={colors.longBreak}
            style={[styles.kpi, cardShadow(colors.text)]}
          />
        </View>

        <StreakIndicator streak={stats.streak} colors={colors} />

        <DashboardCard colors={colors} style={[styles.wideCard, cardShadow(colors.text)]}>
          <Text style={[styles.wideTitle, { color: colors.textSecondary }]}>All-time focus</Text>
          <View style={styles.wideRow}>
            <View>
              <Text style={[styles.wideVal, { color: colors.text }]}>{stats.totalFocusSessions}</Text>
              <Text style={[styles.wideSub, { color: colors.textSecondary }]}>Pomodoros</Text>
            </View>
            <View style={styles.spacer} />
            <View>
              <Text style={[styles.wideVal, { color: colors.text }]}>
                {formatDurationMinutes(stats.totalFocusMinutes || 0)}
              </Text>
              <Text style={[styles.wideSub, { color: colors.textSecondary }]}>Deep work</Text>
            </View>
          </View>
        </DashboardCard>

        <WeeklyBarChart weekKeys={weekKeys} stats={stats} colors={colors} />

        <InsightsPanel lines={insightLines} colors={colors} />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Last 7 days</Text>
        <View
          style={[
            styles.list,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            cardShadow(colors.text),
          ]}
        >
          {weekKeys.map((key) => {
            const row = stats.daily[key] || { sessions: 0, minutes: 0 };
            const isToday = key === todayKey;
            return (
              <View
                key={key}
                style={[
                  styles.row,
                  { borderBottomColor: colors.border },
                  isToday && { backgroundColor: colors.accentMuted },
                ]}
              >
                <Text style={[styles.rowDay, { color: colors.text }]}>
                  {formatDayShort(key)}
                  {isToday ? ' · Today' : ''}
                </Text>
                <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                  {row.sessions} pomos · {row.minutes} min
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
  kpiVal: {
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  kpiLbl: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
  },
  wideCard: {
    marginTop: spacing.md,
  },
  wideTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
  },
  wideRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wideVal: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  wideSub: {
    fontSize: 12,
    marginTop: 4,
  },
  spacer: {
    width: spacing.xl,
  },
  sectionTitle: {
    marginTop: spacing.xl,
    fontSize: 18,
    fontWeight: '700',
  },
  list: {
    marginTop: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowDay: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowMeta: {
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
});
