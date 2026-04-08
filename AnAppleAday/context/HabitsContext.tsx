import {
  createContext,
  useContext,
  type ReactNode,
} from 'react';

import type { CheckInsMap, Habit } from '../types/habit';

export type HabitsContextValue = {
  habits: Habit[];
  checkIns: CheckInsMap;
  /** Increments only when user completes all habits for today in one toggle. */
  completionCelebrationTick: number;
  onToggleHabit: (habitId: string) => void;
  onAddHabit: (name: string) => void;
  onDeleteHabit: (habitId: string) => void;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({
  value,
  children,
}: {
  value: HabitsContextValue;
  children: ReactNode;
}) {
  return (
    <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>
  );
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (ctx == null) {
    throw new Error('useHabits must be used within HabitsProvider');
  }
  return ctx;
}
