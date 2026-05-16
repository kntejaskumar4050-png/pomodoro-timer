import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '../theme';
import { cardShadow } from '../theme/shadows';

/**
 * Reusable elevated surface for dashboard sections.
 */
export default function DashboardCard({ children, colors, style, noBorder }) {
  return (
    <View
      style={[
        styles.base,
        !noBorder && { borderWidth: 1, borderColor: colors.border },
        { backgroundColor: colors.surfaceElevated },
        cardShadow(colors.text),
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    padding: spacing.md,
  },
});
