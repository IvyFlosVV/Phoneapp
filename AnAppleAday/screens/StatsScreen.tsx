import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { useHabits } from '../context/HabitsContext';
import { getTodayKey } from '../utils/date';
import { getStreak } from '../utils/streak';

export function StatsScreen() {
  const { habits, checkIns } = useHabits();
  const todayKey = getTodayKey();
  const doneIds = new Set(checkIns[todayKey] ?? []);
  const total = habits.length;
  const completed = habits.filter((h) => doneIds.has(h.id)).length;
  const activeCount = habits.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.inner}>
        <Text style={styles.screenTitle}>My Progress</Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Today: </Text>
            <Text style={styles.summaryValue}>
              {completed}/{total} completed
            </Text>
          </Text>
          <Text style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Active habits: </Text>
            <Text style={styles.summaryValue}>{activeCount}</Text>
          </Text>
        </View>

        <Text style={styles.sectionLabel}>Habit streaks</Text>

        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => {
            const streak = getStreak(item.id, checkIns);
            return (
              <View style={styles.habitCard}>
                <Text style={styles.habitName}>{item.name}</Text>
                <View style={styles.streakBlock}>
                  <Text style={styles.streakLabel}>🔥 Current streak</Text>
                  <View style={styles.streakRow}>
                    <Text style={styles.streakNumber}>{streak}</Text>
                    <Text style={styles.streakUnit}>
                      {streak === 1 ? 'day' : 'days'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>No habits yet — add some on Today.</Text>
          }
        />
      </View>
    </SafeAreaView>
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
    paddingBottom: 8,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 18,
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.08)',
    shadowColor: '#4A3728',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    gap: 8,
  },
  summaryLine: {
    fontSize: 16,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  summaryValue: {
    color: colors.text,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  habitCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.08)',
    shadowColor: '#4A3728',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  habitName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 10,
  },
  streakBlock: {
    gap: 4,
  },
  streakLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  streakNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.accent,
  },
  streakUnit: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  empty: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: 24,
    fontSize: 15,
  },
});
