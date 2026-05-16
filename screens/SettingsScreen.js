import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import ScreenContainer from '../components/ScreenContainer';
import { spacing, radius } from '../theme';

function clampDuration(value, fallback, min = 1, max = 180) {
  const n = Number.parseInt(String(value).replace(/[^0-9]/g, ''), 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function SettingRow({ label, subtitle, colors, children }) {
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{label}</Text>
        {subtitle ? (
          <Text style={[styles.rowSub, { color: colors.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      <View>{children}</View>
    </View>
  );
}

/**
 * Duration + alert + appearance preferences, persisted locally.
 */
export default function SettingsScreen() {
  const { settings, setSettings, colors } = useApp();

  const [focusInput, setFocusInput] = useState(String(settings.focusMinutes));
  const [shortInput, setShortInput] = useState(String(settings.shortBreakMinutes));
  const [longInput, setLongInput] = useState(String(settings.longBreakMinutes));

  useEffect(() => {
    setFocusInput(String(settings.focusMinutes));
    setShortInput(String(settings.shortBreakMinutes));
    setLongInput(String(settings.longBreakMinutes));
  }, [settings.focusMinutes, settings.shortBreakMinutes, settings.longBreakMinutes]);

  const persistMinutes = async (key, raw, fallback) => {
    const value = clampDuration(raw, fallback);
    await setSettings({ [key]: value });
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            Tune lengths and alerts — changes save automatically on this device.
          </Text>

          <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Timer lengths (minutes)</Text>

            <SettingRow
              label="Focus"
              subtitle="Default 25"
              colors={colors}
            >
              <TextInput
                value={focusInput}
                onChangeText={setFocusInput}
                onBlur={() => persistMinutes('focusMinutes', focusInput, settings.focusMinutes)}
                keyboardType="number-pad"
                style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
              />
            </SettingRow>

            <SettingRow
              label="Short break"
              subtitle="Default 5"
              colors={colors}
            >
              <TextInput
                value={shortInput}
                onChangeText={setShortInput}
                onBlur={() => persistMinutes('shortBreakMinutes', shortInput, settings.shortBreakMinutes)}
                keyboardType="number-pad"
                style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
              />
            </SettingRow>

            <SettingRow
              label="Long break"
              subtitle="Default 15"
              colors={colors}
            >
              <TextInput
                value={longInput}
                onChangeText={setLongInput}
                onBlur={() => persistMinutes('longBreakMinutes', longInput, settings.longBreakMinutes)}
                keyboardType="number-pad"
                style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
              />
            </SettingRow>
          </View>

          <View style={[styles.card, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Experience</Text>

            <SettingRow
              label="Dark mode"
              subtitle="Easy on the eyes at night"
              colors={colors}
            >
              <Switch
                value={settings.darkMode}
                onValueChange={(v) => setSettings({ darkMode: v })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </SettingRow>

            <SettingRow
              label="Sound"
              subtitle="Plays when a session ends"
              colors={colors}
            >
              <Switch
                value={settings.soundEnabled}
                onValueChange={(v) => setSettings({ soundEnabled: v })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </SettingRow>

            <SettingRow
              label="Vibration"
              colors={colors}
            >
              <Switch
                value={settings.vibrationEnabled}
                onValueChange={(v) => setSettings({ vibrationEnabled: v })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </SettingRow>

            <SettingRow label="Local notifications" subtitle="Fires if you leave the app" colors={colors}>
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={(v) => setSettings({ notificationsEnabled: v })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </SettingRow>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
  },
  sub: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
  },
  card: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardTitle: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowSub: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    minWidth: 64,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
});
