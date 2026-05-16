import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { spacing, radius } from '../theme';

/**
 * Secondary rectangular control (e.g. reset).
 */
export default function SecondaryButton({ label, onPress, colors, variant = 'default' }) {
  const danger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: danger ? colors.danger + '18' : colors.surfaceElevated,
          borderColor: danger ? colors.danger : colors.border,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      <Text style={[styles.text, { color: danger ? colors.danger : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    minWidth: 120,
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});
