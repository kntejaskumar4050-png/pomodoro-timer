import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import { radius, spacing } from '../theme';
import { cardShadow } from '../theme/shadows';

const CHART_HEIGHT = 120;
const CHART_PAD = 8;

/**
 * Seven-day bar chart of focus minutes (react-native-svg).
 */
export default function WeeklyBarChart({ weekKeys, stats, colors }) {
  const values = weekKeys.map((k) => stats.daily[k]?.minutes || 0);
  const max = Math.max(...values, 1);

  const barW = 28;
  const gap = 8;
  const innerW = weekKeys.length * barW + (weekKeys.length - 1) * gap;
  const chartW = innerW + CHART_PAD * 2;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        cardShadow(colors.text),
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Focus minutes · 7 days</Text>
      <View style={styles.chartRow}>
        <Svg width={chartW} height={CHART_HEIGHT + 2}>
          <Line
            x1={0}
            y1={CHART_HEIGHT}
            x2={chartW}
            y2={CHART_HEIGHT}
            stroke={colors.border}
            strokeWidth={1}
          />
          {values.map((v, i) => {
            const h = Math.max(4, (v / max) * (CHART_HEIGHT - 16));
            const x = CHART_PAD + i * (barW + gap);
            const y = CHART_HEIGHT - h;
            return (
              <Rect
                key={weekKeys[i]}
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={6}
                fill={v > 0 ? colors.accent : colors.ringTrack}
              />
            );
          })}
        </Svg>
      </View>
      <View style={styles.labels}>
        {weekKeys.map((key) => {
          const [, , d] = key.split('-');
          return (
            <Text key={key} style={[styles.dow, { color: colors.textSecondary }]}>
              {d}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  chartRow: {
    alignItems: 'center',
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  dow: {
    fontSize: 12,
    fontWeight: '600',
    width: 32,
    textAlign: 'center',
  },
});
