import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { useHabits } from '../context/HabitsContext';
import { getTodayKey } from '../utils/date';
import { loadHasSeenTooltip, saveHasSeenTooltip } from '../utils/storage';

const CONFETTI_COLORS = [
  '#C1694F',
  '#6B8F71',
  '#A8C5A0',
  '#FFD700',
  '#FFF8E7',
];

const TITLE_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: undefined,
});

function formatTodayHeading(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function HomeScreen() {
  const {
    habits,
    checkIns,
    completionCelebrationTick,
    onToggleHabit,
    onAddHabit,
    onDeleteHabit,
  } = useHabits();
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const confettiRef = useRef<InstanceType<typeof ConfettiCannon>>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const seen = await loadHasSeenTooltip();
      if (!cancelled && !seen) setTooltipVisible(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (completionCelebrationTick > 0) {
      confettiRef.current?.start();
    }
  }, [completionCelebrationTick]);

  const dismissTooltip = useCallback(async () => {
    setTooltipVisible(false);
    await saveHasSeenTooltip(true);
  }, []);

  const todayKey = getTodayKey();
  const doneIds = new Set(checkIns[todayKey] ?? []);
  const total = habits.length;
  const completed = habits.filter((h) => doneIds.has(h.id)).length;
  const allDone = total > 0 && completed === total;

  const handleAdd = () => {
    const name = draft.trim();
    if (!name) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    onAddHabit(name);
    setDraft('');
    setAddPanelOpen(false);
  };

  const handleCancelAdd = () => {
    setDraft('');
    setAddPanelOpen(false);
  };

  const confirmDelete = (habitName: string, habitId: string) => {
    Alert.alert(
      'Delete habit?',
      `Remove “${habitName}” from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
            onDeleteHabit(habitId);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.inner}>
        <View style={styles.titleBlock}>
          <Text
            style={styles.brandTitle}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.82}
            accessibilityRole="header"
          >
            🍎 An Apple A Day
          </Text>
          <Text style={styles.tagline}>
            Start small, stay consistent. 🌱
          </Text>
        </View>

        <View style={styles.dateRow}>
          <Text style={styles.date} numberOfLines={1}>
            {formatTodayHeading()}
          </Text>
          <Pressable
            onPress={() => setAddPanelOpen((open) => !open)}
            style={({ pressed }) => [
              styles.plusBtnSmall,
              pressed && styles.plusBtnPressed,
            ]}
            accessibilityLabel="Add habit"
          >
            <Text style={styles.plusBtnTextSmall}>+</Text>
          </Pressable>
        </View>

        <Text style={styles.progress}>
          {completed}/{total} completed
        </Text>

        {allDone ? (
          <Text style={styles.celebrate}>All done today! Amazing! 🎉</Text>
        ) : null}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {addPanelOpen ? (
            <View style={styles.addCard}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="New habit name"
                placeholderTextColor={colors.textSecondary}
                style={styles.addInput}
                onSubmitEditing={handleAdd}
                returnKeyType="done"
                autoFocus
              />
              <View style={styles.addActions}>
                <Pressable
                  onPress={handleCancelAdd}
                  style={({ pressed }) => [
                    styles.cancelBtn,
                    pressed && styles.cancelBtnPressed,
                  ]}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleAdd}
                  style={({ pressed }) => [
                    styles.addSubmitBtn,
                    pressed && styles.addSubmitBtnPressed,
                  ]}
                >
                  <Text style={styles.addSubmitBtnText}>Add</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <View style={styles.list}>
            {habits.map((habit) => {
              const checked = doneIds.has(habit.id);
              return (
                <Pressable
                  key={habit.id}
                  onPress={() => onToggleHabit(habit.id)}
                  onLongPress={() => confirmDelete(habit.name, habit.id)}
                  delayLongPress={380}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <View style={styles.toggleWrap}>
                    {checked ? (
                      <View style={styles.checkedCircle}>
                        <Ionicons
                          name="nutrition"
                          size={22}
                          color={colors.white}
                        />
                      </View>
                    ) : (
                      <View style={styles.uncheckedCircle} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.confettiHost} pointerEvents="none">
          <ConfettiCannon
            ref={confettiRef}
            count={80}
            origin={{ x: -10, y: 0 }}
            autoStart={false}
            fadeOut
            colors={CONFETTI_COLORS}
          />
        </View>
      </View>

      {tooltipVisible ? (
        <>
          <Pressable
            style={styles.tooltipOverlay}
            onPress={dismissTooltip}
            accessibilityLabel="Dismiss tooltip"
          />
          <View style={styles.tooltipAnchor} pointerEvents="box-none">
            <View style={styles.tooltipArrowUp} />
            <View style={styles.tooltipBubble}>
              <Text style={styles.tooltipText}>
                Tap here to add a new habit!
              </Text>
            </View>
          </View>
        </>
      ) : null}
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
  },
  titleBlock: {
    marginBottom: 8,
  },
  brandTitle: {
    fontSize: 27,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 1.2,
    fontStyle: 'italic',
    fontFamily: TITLE_FONT,
    lineHeight: 32,
  },
  tagline: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '400',
    color: colors.textSecondary,
    lineHeight: 20,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  plusBtnSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBtnPressed: {
    opacity: 0.9,
  },
  plusBtnTextSmall: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '500',
    lineHeight: 24,
    marginTop: -1,
  },
  date: {
    flex: 1,
    fontSize: 16,
    color: colors.textSecondary,
  },
  progress: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.leaf,
    marginBottom: 8,
  },
  celebrate: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.accent,
    marginBottom: 12,
  },
  scroll: {
    flex: 1,
    marginTop: 4,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  confettiHost: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 220,
    zIndex: 15,
    alignItems: 'center',
  },
  addCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.1)',
    shadowColor: '#4A3728',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  addInput: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.12)',
    marginBottom: 12,
  },
  addActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(139, 125, 107, 0.15)',
  },
  cancelBtnPressed: {
    opacity: 0.88,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  addSubmitBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  addSubmitBtnPressed: {
    opacity: 0.92,
  },
  addSubmitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  list: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.08)',
    shadowColor: '#4A3728',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.92,
  },
  habitName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginRight: 12,
  },
  toggleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  uncheckedCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    backgroundColor: 'transparent',
  },
  checkedCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(74, 55, 40, 0.22)',
    zIndex: 50,
  },
  tooltipAnchor: {
    position: 'absolute',
    top: 132,
    right: 24,
    zIndex: 60,
    alignItems: 'flex-end',
    maxWidth: 260,
  },
  tooltipArrowUp: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.card,
    marginRight: 10,
  },
  tooltipBubble: {
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(74, 55, 40, 0.12)',
    shadowColor: '#4A3728',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  tooltipText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.accent,
    lineHeight: 20,
  },
});
