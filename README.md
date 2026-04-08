# 🍎 An Apple A Day

A cozy little habit tracker built with React Native and Expo. The idea is simple: set a few daily habits, check them off, and try to keep your streaks going. It won't change your life overnight, but it might help you remember to eat a fruit or go to bed on time.

## Why this app?

I wanted to build something I'd actually use. I'm not great at sticking to habits, and most habit apps on the App Store feel way too corporate or gamified for my taste. I wanted something that felt warm and low-pressure — like a friendly nudge, not a drill sergeant. The soft yellow background and terracotta accents are intentional; opening the app should feel calm, not stressful.

## What it does

The app comes with three default habits: Exercise, Eat Fruit, and Sleep 8+ hrs, but you can add your own and delete any of them. Each day you tap to check off what you've done. When you finish everything, confetti pops out, which is honestly more satisfying than it should be.

There are three screens:

**Today** — Your daily checklist. Tap the circle next to each habit to mark it done. Hit the + button by the date to add new habits. Long-press a habit to delete it. First time you open the app, a little tooltip points you to the + button.

**Stats** — Shows how many active habits you have, today's completion count, and a streak counter for each habit. The streak counts consecutive days, so if you checked off "Exercise" for 5 days in a row, you'll see 🔥 5 days.

**Calendar** — A monthly view where you can flip through months. Today's date gets a red circle highlight. Past dates show tiny red dots underneath — each dot is one habit you completed that day. It's a nice way to glance back and see how consistent you've been.

## How to run it

Clone the repo and install dependencies:
```
git clone https://github.com/YOUR_USERNAME/AnAppleADay.git
cd AnAppleADay
npm install
```

Start the Expo dev server:
```
npx expo start
```

Then scan the QR code with Expo Go on your phone (iOS or Android). I developed and tested this on an iPhone using Expo Go.

No API keys, no backend, no extra setup needed. Everything runs locally on your device.

## Tech stack

- React Native + Expo (managed workflow)
- React Navigation (bottom tabs)
- AsyncStorage for local data persistence
- react-native-confetti-cannon for the celebration effect

## Something I learned

Before this project I'd never touched React Native. The biggest surprise was how different mobile UI thinking is from web development. There's no hover states, no CSS grid, no `<div>` — everything is `<View>` and `<Text>` and Flexbox with a vertical default. I kept running into the "text must be inside a `<Text>` component" error until it became muscle memory. The keyboard covering input fields was another thing I'd never had to deal with on the web. Small things like that add up and make mobile feel like a genuinely different discipline, even though the code syntax looks almost identical to React for web.

## Prompt log

See `prompt_log.md` for the full record of prompts used during development, including both Cursor prompts for building features and conceptual questions about React Native.
