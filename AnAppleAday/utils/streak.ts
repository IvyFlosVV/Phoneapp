import type { CheckInsMap } from '../types/habit';

import { getLocalDateKey } from './date';

/**
 * Consecutive days this habit was checked, counting backward from today.
 * If today is not checked yet, streak still counts from yesterday (per SPEC).
 */
export function getStreak(habitId: string, checkIns: CheckInsMap): number {
  let streak = 0;
  let date = new Date();
  const todayKey = getLocalDateKey(date);
  if (!(checkIns[todayKey] ?? []).includes(habitId)) {
    date.setDate(date.getDate() - 1);
  }
  while (true) {
    const key = getLocalDateKey(date);
    if ((checkIns[key] ?? []).includes(habitId)) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
