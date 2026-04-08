import 'react-native-gesture-handler';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from './constants/colors';
import { DEFAULT_HABITS } from './constants/defaults';
import { HabitsProvider } from './context/HabitsContext';
import { HomeScreen } from './screens/HomeScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { StatsScreen } from './screens/StatsScreen';
import type { CheckInsMap, Habit } from './types/habit';
import { getTodayKey } from './utils/date';
import {
  loadCheckIns,
  loadHabits,
  saveCheckIns,
  saveHabits,
} from './utils/storage';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.card,
    text: colors.text,
    border: 'rgba(74, 55, 40, 0.12)',
    primary: colors.accent,
  },
};

function removeHabitFromCheckIns(
  map: CheckInsMap,
  habitId: string,
): CheckInsMap {
  const next: CheckInsMap = {};
  for (const [date, ids] of Object.entries(map)) {
    const filtered = ids.filter((id) => id !== habitId);
    if (filtered.length > 0) next[date] = filtered;
  }
  return next;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [checkIns, setCheckIns] = useState<CheckInsMap>({});
  const [completionCelebrationTick, setCompletionCelebrationTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [h, c] = await Promise.all([loadHabits(), loadCheckIns()]);
      if (cancelled) return;
      setHabits(h ?? DEFAULT_HABITS);
      setCheckIns(c ?? {});
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleHabit = useCallback((habitId: string) => {
    const today = getTodayKey();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);

    setCheckIns((prev) => {
      const list = [...(prev[today] ?? [])];
      const idx = list.indexOf(habitId);
      const newList =
        idx >= 0 ? list.filter((_, i) => i !== idx) : [...list, habitId];

      const doneBefore = habits.filter((h) => list.includes(h.id)).length;
      const allBefore = habits.length > 0 && doneBefore === habits.length;

      const doneAfter = habits.filter((h) => newList.includes(h.id)).length;
      const allAfter = habits.length > 0 && doneAfter === habits.length;

      if (allAfter && !allBefore) {
        queueMicrotask(() => {
          setCompletionCelebrationTick((t) => t + 1);
        });
      }

      const next = { ...prev, [today]: newList };
      void saveCheckIns(next);
      return next;
    });
  }, [habits]);

  const handleAddHabit = useCallback((name: string) => {
    setHabits((prev) => {
      const next: Habit[] = [
        ...prev,
        {
          id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          name,
          isDefault: false,
        },
      ];
      void saveHabits(next);
      return next;
    });
  }, []);

  const handleDeleteHabit = useCallback((habitId: string) => {
    setHabits((prev) => {
      const next = prev.filter((h) => h.id !== habitId);
      void saveHabits(next);
      return next;
    });
    setCheckIns((prev) => {
      const next = removeHabitFromCheckIns(prev, habitId);
      void saveCheckIns(next);
      return next;
    });
  }, []);

  const habitsValue = useMemo(
    () => ({
      habits,
      checkIns,
      completionCelebrationTick,
      onToggleHabit: handleToggleHabit,
      onAddHabit: handleAddHabit,
      onDeleteHabit: handleDeleteHabit,
    }),
    [
      habits,
      checkIns,
      completionCelebrationTick,
      handleToggleHabit,
      handleAddHabit,
      handleDeleteHabit,
    ],
  );

  if (!ready) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <HabitsProvider value={habitsValue}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <NavigationContainer theme={navTheme}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: colors.accent,
              tabBarInactiveTintColor: colors.textSecondary,
              tabBarStyle: {
                backgroundColor: colors.card,
                borderTopColor: 'rgba(74, 55, 40, 0.12)',
              },
              tabBarLabelStyle: { fontWeight: '600', fontSize: 12 },
            }}
          >
            <Tab.Screen
              name="Today"
              component={HomeScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Text style={{ fontSize: size, color }}>🍎</Text>
                ),
              }}
            />
            <Tab.Screen
              name="Stats"
              component={StatsScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Text style={{ fontSize: size, color }}>📊</Text>
                ),
              }}
            />
            <Tab.Screen
              name="Calendar"
              component={CalendarScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Text style={{ fontSize: size, color }}>📅</Text>
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </HabitsProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
