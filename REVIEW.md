# Code review: AnAppleAday vs `AnAppleAday/SPEC.md`

Review date: 2026-04-08. Codebase: `AnAppleAday/` (Expo, `App.tsx` entry via `expo/AppEntry.js` per `package.json`).

---

## Acceptance criteria & spec alignment

1. **[FAIL] Bottom tab navigation (SPEC: two tabs — Today → Home, Habits → Manage Habits)**  
   `App.tsx` registers **three** tabs: `Today` (Home), `Stats`, and `Calendar` (lines 171–209). There is **no** “Habits” / Manage Habits tab. Icons are 🍎, 📊, 📅 instead of SPEC’s 🍎 Today and ✏️ Habits (`SPEC.md` lines 33–36).

2. **[FAIL] Screen 2: dedicated “Manage Habits” screen**  
   SPEC (`SPEC.md` lines 26–31) requires a separate screen: full habit list, delete per row, and **text input + Add at the top**. The app implements add/delete on **Home** only (`screens/HomeScreen.tsx`: collapsible add panel via “+”, lines 140–149, 166–198; delete via **long-press** + `Alert`, lines 100–116, 207–208). There is no standalone manage screen matching the spec layout or discoverability (delete is not a visible button per habit).

3. **[FAIL] Scope: no calendar / history view (SPEC lines 77–78)**  
   `CalendarScreen.tsx` implements a full month grid with navigation (lines 69–149). This directly contradicts “NO calendar/history view (keep it to ‘today’ only).”  
   `StatsScreen.tsx` uses multi-day `checkIns` via `getStreak` (`utils/streak.ts`), which is historical usage beyond “today” for display purposes — also at odds with a strict reading of that scope line (see finding 15).

4. **[PASS] Default data model (three default habits, `isDefault`, JSON shape)**  
   `constants/defaults.ts` lines 3–7 match SPEC (`SPEC.md` lines 39–57). Types in `types/habit.ts` align with `habits` and `checkIns` map.

5. **[PASS] Persistence with AsyncStorage; load at startup; save on changes**  
   `utils/storage.ts`: keys `HABITS_KEY` / `CHECKINS_KEY` (lines 5–6), `loadHabits` / `loadCheckIns` with try/catch returning `null` on failure (lines 9–30). `App.tsx` loads in `useEffect` (lines 69–80) and calls `saveHabits` / `saveCheckIns` from handlers (lines 105–106, 121, 129, 134). Tooltip flags (`TOOLTIP_KEY`, lines 7, 37–47) are extra vs SPEC but do not break persistence requirements.

6. **[WARN] Persistence: save paths lack error handling**  
   `saveHabits` and `saveCheckIns` (`utils/storage.ts` lines 19–20, 33–34) do not catch errors. Failures are silent; the UI still updates in memory while disk may not persist. Loads are guarded; saves are not.

7. **[PASS] Tech stack (Expo, bottom tabs, AsyncStorage, no backend)**  
   `package.json` lists `expo`, `@react-navigation/bottom-tabs`, `@react-native-async-storage/async-storage`. No auth/backend. Confirms `SPEC.md` lines 70–74, with **additional** dependencies (`react-native-confetti-cannon`, etc.) beyond the minimal list.

8. **[PASS] Color palette (SPEC lines 7–14)**  
   `constants/colors.ts` lines 2–11 match the listed hex values for background, accent, leaf, text, secondary, card, checked.

9. **[WARN] Home header title vs SPEC wording**  
   SPEC line 19: “AnAppleADay 🍎”. `HomeScreen.tsx` lines 122–129 use “🍎 An Apple A Day” (different spelling, spacing, and emoji position). Functionally a title exists; branding does not match the spec literally.

10. **[PASS] Home: today’s date shown**  
    `HomeScreen.tsx` lines 136–139, `formatTodayHeading()` lines 36–41.

11. **[PASS] Home: habit rows as cards, tap to toggle check-in**  
    `HomeScreen.tsx` lines 201–231: `Pressable` per habit, `onToggleHabit`, circular unchecked state and filled accent circle with icon when checked (lines 216–227).

12. **[WARN] Checked state icon color**  
    SPEC: “filled apple icon or checkmark **in the accent color**.” Implementation uses `Ionicons` `nutrition` with **`color={colors.white}`** on an **accent** background (`screens/HomeScreen.tsx` lines 217–223). Readability is good; literal “icon in accent color” would be accent on neutral fill — minor spec ambiguity.

13. **[PASS] Progress summary (e.g. “2/5 done today”)**  
    `HomeScreen.tsx` lines 152–154: `{completed}/{total} completed` (wording differs slightly from example but meets intent).

14. **[PASS] Optional celebration when all habits checked**  
    `App.tsx` lines 93–103, 67: completion tick + `HomeScreen.tsx` confetti (lines 69–73, 235–243) and copy “All done today! Amazing! 🎉” (lines 156–158).

15. **[WARN] `StatsScreen` / streaks vs SPEC scope**  
    `StatsScreen.tsx` and `utils/streak.ts` aggregate past days. If “today only” is interpreted strictly, streak UI is out of scope; if interpreted as “no dedicated calendar/history **screen** for browsing days,” streak summary might be acceptable. **Conflict** with explicit “NO calendar/history view” remains for `CalendarScreen` (finding 3).

---

## Bugs, logic, and consistency

16. **[WARN] `handleToggleHabit` celebration uses `habits` from outer scope inside `setCheckIns`**  
    `App.tsx` lines 83–108: `setCheckIns` callback reads `habits` for `doneBefore` / `doneAfter`. If habit list updates in the same tick as a toggle, counts could theoretically be inconsistent. Low likelihood in practice; a functional update or deriving counts from `newList` + latest habits would be more robust.

17. **[PASS] Streak logic**  
    `utils/streak.ts`: If today is unchecked, streak starts from yesterday (lines 13–15), then walks backward — reasonable and consistent with the comment. No obvious infinite loop (`break` on missing day).

18. **[WARN] `CalendarScreen` weekday headers**  
    `WEEKDAY_LABELS` (`CalendarScreen.tsx` line 10) uses `'T'` twice for Tuesday and Thursday — ambiguous labels.

19. **[WARN] Calendar day text color**  
    In-month days use `#000000` (`CalendarScreen.tsx` line 12, 181) instead of palette primary `#4A3728` — small visual inconsistency with SPEC’s warm text color.

---

## Code quality & maintainability

20. **[WARN] Orphaned `app/index.tsx`**  
    `app/index.tsx` is a generic “Hello World” page. Entry is `expo/AppEntry.js` → `App.tsx`; there is no `expo-router` dependency. This file appears **unused** and may confuse contributors.

21. **[WARN] Duplication of “today progress” logic**  
    Completed/total counts appear in both `HomeScreen.tsx` (lines 80–84) and `StatsScreen.tsx` (lines 11–15). Could be a shared selector/hook to avoid drift.

22. **[PASS] Context usage**  
    `context/HabitsContext.tsx`: typed context, `useHabits` throws outside provider (lines 33–38) — clear contract.

23. **[WARN] Discoverability: delete habit**  
    Delete is **long-press** only (`HomeScreen.tsx` lines 207–208). SPEC implied visible delete on the manage screen; current UX is easy to miss without onboarding copy (tooltip only mentions adding habits, lines 257–259).

---

## Summary

| Area                         | Verdict                                      |
|-----------------------------|----------------------------------------------|
| Colors & general polish      | Largely aligned                              |
| Home “today” experience      | Largely aligned (title/branding minor gaps) |
| Manage Habits screen + 2-tab nav | **Not implemented per SPEC**            |
| No calendar / today-only scope | **Violated** by `CalendarScreen` + Stats streaks |
| AsyncStorage persistence     | Core behavior **met**; **save** errors unhandled |

**Primary gaps:** navigation and screen structure do not match SPEC (extra Stats/Calendar tabs; no Habits tab or Manage screen). **`CalendarScreen`** is the clearest scope violation relative to `SPEC.md` lines 77–78.
