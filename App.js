import React, { useEffect, useMemo } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './context/AppContext';
import AnalyticsScreen from './screens/AnalyticsScreen';
import TimerScreen from './screens/TimerScreen';
import StatisticsScreen from './screens/StatisticsScreen';
import SettingsScreen from './screens/SettingsScreen';
import TasksScreen from './screens/TasksScreen';
import { configureNotificationHandler } from './utils/notifications';

const Tab = createBottomTabNavigator();

function Tabs() {
  const { settings, colors } = useApp();

  const navigationTheme = useMemo(() => {
    const base = settings.darkMode ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surfaceElevated,
        border: colors.border,
        primary: colors.accent,
        text: colors.text,
      },
    };
  }, [settings.darkMode, colors]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={settings.darkMode ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.tabInactive,
          tabBarStyle: {
            backgroundColor: colors.surfaceElevated,
            borderTopColor: colors.border,
            height: 62,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          tabBarIcon: ({ color, size }) => {
            let icon = 'settings-outline';
            if (route.name === 'Timer') icon = 'timer-outline';
            else if (route.name === 'Statistics') icon = 'grid-outline';
            else if (route.name === 'Analytics') icon = 'bar-chart-outline';
            else if (route.name === 'Tasks') icon = 'list-outline';
            return <Ionicons name={icon} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Timer" component={TimerScreen} />
        <Tab.Screen name="Tasks" component={TasksScreen} />
        <Tab.Screen
          name="Statistics"
          component={StatisticsScreen}
          options={{ tabBarLabel: 'Dashboard' }}
        />
        <Tab.Screen name="Analytics" component={AnalyticsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    configureNotificationHandler();
  }, []);

  return (
    <AppProvider>
      <SafeAreaProvider>
        <Tabs />
      </SafeAreaProvider>
    </AppProvider>
  );
}
