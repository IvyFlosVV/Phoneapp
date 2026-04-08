import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { useHabits } from '../context/HabitsContext';
import type { CheckInsMap } from '../types/habit';
import { getLocalDateKey, getTodayKey } from '../utils/date';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

const OUTSIDE_MONTH_COLOR = '#D3D0CB';
const DATE_BLACK = '#000000';

type CalendarCell = {
  date: Date;
  dateKey: string;
  inCurrentMonth: boolean;
};

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

function buildCalendarCells(viewYear: number, viewMonth: number): CalendarCell[] {
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = firstOfMonth.getDay();
  const cursor = new Date(viewYear, viewMonth, 1);
  cursor.setDate(cursor.getDate() - startOffset);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(cursor);
    cells.push({
      date: d,
      dateKey: getLocalDateKey(d),
      inCurrentMonth: d.getMonth() === viewMonth,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

function startOfLocalDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function getDotsForDate(
  year: number,
  month: number,
  day: number,
  checkIns: CheckInsMap,
): number {
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const completed = checkIns[dateKey] ?? [];
  return Math.min(completed.length, 5);
}

function formatMonthYear(d: Date): string {
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function CalendarScreen() {
  const { checkIns } = useHabits();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const todayKey = getTodayKey();
  const todayStart = startOfLocalDay(new Date());

  const viewYear = currentMonth.getFullYear();
  const viewMonth = currentMonth.getMonth();

  const cells = useMemo(
    () => buildCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const weeks = useMemo(() => chunk(cells, 7), [cells]);

  const goPrevMonth = () => {
    setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const goNextMonth = () => {
    setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const now = new Date();
  const isViewingCurrentMonth =
    currentMonth.getFullYear() === now.getFullYear() &&
    currentMonth.getMonth() === now.getMonth();

  const goToToday = () => {
    const t = new Date();
    setCurrentMonth(new Date(t.getFullYear(), t.getMonth(), 1));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.inner}>
        <View style={styles.monthRow}>
          <Pressable
            onPress={goPrevMonth}
            style={({ pressed }) => [
              styles.arrowHit,
              pressed && styles.arrowPressed,
            ]}
            accessibilityLabel="Previous month"
          >
            <Text style={styles.arrowText}>&lt;</Text>
          </Pressable>
          <Text style={styles.monthLabel}>{formatMonthYear(currentMonth)}</Text>
          <Pressable
            onPress={goNextMonth}
            style={({ pressed }) => [
              styles.arrowHit,
              pressed && styles.arrowPressed,
            ]}
            accessibilityLabel="Next month"
          >
            <Text style={styles.arrowText}>&gt;</Text>
          </Pressable>
        </View>

        {!isViewingCurrentMonth ? (
          <Pressable
            onPress={goToToday}
            style={({ pressed }) => [
              styles.returnTodayBtn,
              pressed && styles.returnTodayBtnPressed,
            ]}
            accessibilityLabel="Return to today"
            accessibilityRole="button"
          >
            <Text style={styles.returnTodayText}>Return to Today</Text>
          </Pressable>
        ) : null}

        <View style={styles.weekdayRow}>
          {WEEKDAY_LABELS.map((label, i) => (
            <View key={`w-${i}`} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.grid}>
          {weeks.map((row, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.calendarRow}>
              {row.map((cell) => (
                <CalendarDayCell
                  key={cell.dateKey}
                  cell={cell}
                  checkIns={checkIns}
                  todayKey={todayKey}
                  todayStart={todayStart}
                />
              ))}
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

function CalendarDayCell({
  cell,
  checkIns,
  todayKey,
  todayStart,
}: {
  cell: CalendarCell;
  checkIns: CheckInsMap;
  todayKey: string;
  todayStart: Date;
}) {
  const { date, dateKey, inCurrentMonth } = cell;
  const y = date.getFullYear();
  const m = date.getMonth();
  const dayNum = date.getDate();

  const isToday = dateKey === todayKey;
  const dayStart = startOfLocalDay(date);
  const isPast = dayStart.getTime() < todayStart.getTime();

  const showDots = isPast && !isToday;
  const dotCount = showDots
    ? getDotsForDate(y, m, dayNum, checkIns)
    : 0;

  const numberColor = isToday
    ? colors.white
    : !inCurrentMonth
      ? OUTSIDE_MONTH_COLOR
      : DATE_BLACK;

  return (
    <View style={styles.dayCell}>
      <View style={styles.dayInner}>
        <View style={styles.dayNumberSlot}>
          {isToday ? (
            <View style={styles.todayCircle}>
              <Text style={[styles.dayNumber, { color: numberColor }]}>
                {dayNum}
              </Text>
            </View>
          ) : (
            <Text style={[styles.dayNumber, { color: numberColor }]}>
              {dayNum}
            </Text>
          )}
        </View>
        {dotCount > 0 ? (
          <View style={styles.dotsRow}>
            {Array.from({ length: dotCount }).map((_, i) => (
              <View key={i} style={styles.dot} />
            ))}
          </View>
        ) : (
          <View style={styles.dotsPlaceholder} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  returnTodayBtn: {
    alignSelf: 'center',
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.accent,
  },
  returnTodayBtnPressed: {
    opacity: 0.9,
  },
  returnTodayText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  arrowHit: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowPressed: {
    opacity: 0.75,
  },
  arrowText: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.accent,
  },
  monthLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: '#4A3728',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8B7D6B',
  },
  grid: {
    width: '100%',
  },
  calendarRow: {
    flexDirection: 'row',
    minHeight: 56,
  },
  dayCell: {
    flex: 1,
    paddingVertical: 4,
    alignItems: 'stretch',
  },
  dayInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  /** Fixed height so today’s circle lines up with other day numbers. */
  dayNumberSlot: {
    height: 34,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  todayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    gap: 2,
    minHeight: 8,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.accent,
  },
  dotsPlaceholder: {
    minHeight: 8,
    marginTop: 4,
  },
});
