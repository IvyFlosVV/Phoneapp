import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CheckInsMap, Habit } from '../types/habit';

const HABITS_KEY = '@AnAppleADay/habits';
const CHECKINS_KEY = '@AnAppleADay/checkIns';
const TOOLTIP_KEY = '@AnAppleADay/hasSeenTooltip';

export async function loadHabits(): Promise<Habit[] | null> {
  try {
    const raw = await AsyncStorage.getItem(HABITS_KEY);
    if (raw == null) return null;
    return JSON.parse(raw) as Habit[];
  } catch {
    return null;
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export async function loadCheckIns(): Promise<CheckInsMap | null> {
  try {
    const raw = await AsyncStorage.getItem(CHECKINS_KEY);
    if (raw == null) return null;
    return JSON.parse(raw) as CheckInsMap;
  } catch {
    return null;
  }
}

export async function saveCheckIns(checkIns: CheckInsMap): Promise<void> {
  await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(checkIns));
}

export async function loadHasSeenTooltip(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(TOOLTIP_KEY);
    return raw === 'true';
  } catch {
    return false;
  }
}

export async function saveHasSeenTooltip(seen: boolean): Promise<void> {
  await AsyncStorage.setItem(TOOLTIP_KEY, seen ? 'true' : 'false');
}
