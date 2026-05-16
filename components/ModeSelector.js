import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SESSION, sessionLabel } from '../utils/pomodoro';
import { radius, spacing } from '../theme';

/**
 * Three Pomodoro modes as pill chips. Tapping switches the active session type.
 */
export default function ModeSelector({
  activeMode,
  onSelect,
  colors,
}) {
  const modes = [SESSION.FOCUS, SESSION.SHORT, SESSION.LONG];

  return (
    <View style={styles.row}>
      {modes.map((m) => {
        const active = m === activeMode;
        return (
          <Pressable
            key={m}
            onPress={() => onSelect(m)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active ? colors.accentMuted : colors.surfaceElevated,
                borderColor: active ? colors.accent : colors.border,
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: active ? colors.accent : colors.textSecondary },
              ]}
            >
              {sessionLabel(m)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
