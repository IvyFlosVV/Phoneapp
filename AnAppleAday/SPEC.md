# AnAppleADay — Habit Tracker App

## Overview
A simple, cozy habit-tracking app where users 打卡 (check in) on daily habits. Comes with 3 default habits and lets users add custom ones. Built with React Native + Expo.

## Color Palette & Style
- **Background:** Soft goose-egg yellow `#FFF8E7`
- **Apple/Accent:** Muted terracotta red `#C1694F`
- **Leaf/Secondary:** Dusty sage green `#6B8F71`
- **Text (primary):** Warm dark brown `#4A3728`
- **Text (secondary/muted):** `#8B7D6B`
- **Card/Surface:** `#FFFDF5` (slightly warmer white)
- **Checked/Success:** Soft green `#A8C5A0`
- **Overall vibe:** Warm, soft, hand-drawn feel. Rounded corners, gentle shadows. NOT tech-y or corporate.

## Screens

### Screen 1: Home (Today's Habits)
- Header: "AnAppleADay 🍎" with today's date
- List of habits, each as a card/row with:
  - Habit name (e.g., "Exercise", "Eat Fruit", "Sleep 8+ hrs")
  - A checkbox or tap-to-toggle circle for 打卡
  - When checked, show a filled apple icon or checkmark in the accent color
- At the bottom or top: a small progress summary (e.g., "2/5 done today")
- Optional: a small celebration message or emoji when all habits are checked

### Screen 2: Manage Habits
- List of all habits (default + custom)
- Each habit has a delete button (except maybe the 3 defaults, or allow deleting all)
- A text input + "Add" button at the top to create a new custom habit
- Simple and clean layout

### Navigation
- Bottom tab navigator with 2 tabs:
  - 🍎 "Today" → Home screen
  - ✏️ "Habits" → Manage Habits screen

## Data Model
```json
{
  "habits": [
    {
      "id": "1",
      "name": "Exercise",
      "isDefault": true
    },
    {
      "id": "2",
      "name": "Eat Fruit",
      "isDefault": true
    },
    {
      "id": "3",
      "name": "Sleep 8+ hrs",
      "isDefault": true
    }
  ],
  "checkIns": {
    "2026-04-08": ["1", "3"],
    "2026-04-07": ["1", "2", "3"]
  }
}
```

## Persistence
- Use `AsyncStorage` to save both `habits` and `checkIns`
- Load on app start, save on every change
- Data survives app close/reopen

## Tech Stack
- React Native with Expo (managed workflow)
- `@react-navigation/bottom-tabs` for tab navigation
- `@react-native-async-storage/async-storage` for persistence
- No backend needed

## Scope Boundaries
- NO authentication, NO backend API
- NO calendar/history view (keep it to "today" only)
- Focus on polish: consistent colors, spacing, rounded corners, readable text
