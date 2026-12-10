# What the website may and may not claim (verified 2026-10-19)

Source: the Left app repo (`/Users/cristian/Developer/Apps/AppStore/Left-app`, read-only), `ProductionFeatureGate.swift`,
`OwnPaywallSupport.swift`, `FreeItemQuotaManager.swift`, `LeftWidgetsBundle.swift`, `project.pbxproj`.

## Shipped and safe to describe

- Time Left grids: year, month, week, day, hour, minute and your life (lifespan). Free.
- Since: habits, streaks and Aims (Aims are countable goals, additive or reductive).
- Ahead: countdowns to dates.
- Free tier: **2 each** of Ahead dates, habits, streaks and Aims (lifetime creations). Paid tiers are unlimited.
- Widgets (free): Home Screen and Lock Screen widgets, StandBy through system widgets. Say "dozens of widgets"
  or "35+ widgets and Live Activities" (29 widget kinds + 6 Live Activities). The home page's existing "20+" stays.
- Live Activities for habits, countdowns, fasting and focus.
- Left Wallpaper through the Shortcuts app (a lock screen wallpaper that updates itself). Free.
- Boards (December 2026): design your own Lock Screen wallpaper and Home Screen widgets from Left's pieces
  (time left, calendar, events, timeline, reminders, Todoist, habits, streaks, Aims, countdowns, notes) on a
  colour, gradient, pattern or photo. Lock Screen Boards update once a day through Shortcuts with Left's
  **Get Board** action; widget Boards (medium, large, extra large, extra large portrait) update by themselves.
  **Left Premium.** Local to the device, no sync. Positioning (owner, 2026-12-10): lead with "wallpaper" wording;
  people search for wallpapers and don't know what a Board is. Keep Left Wallpaper pages and titles as they are,
  and link Boards from them as the way to put more on the wallpaper.
- Siri, Shortcuts and App Intents for habits, streaks, Aims, Ahead and the wallpaper.
- Paid (Left Premium): Planner (Premium level), fasting, Apple Health automatic tracking, friends and shared
  dates (Joint Ahead, Shared Since), custom lifespan, alternative icons, games.
- Planner can connect Todoist.
- Requires iOS 26 (iPhone).
- Apple Watch app (owner confirmed 2026-11-03; superseded the 2026-10-19 "not ready" note). On 2026-12-02 the owner said
  the watch app is not in a public App Store version yet, but the site may keep saying it exists, including the
  scheduled Watch posts. watchOS 26. Source:
  `LeftWatch/Views/WatchScreens.swift`, `LeftWatch/App/ContentView.swift`, `Complications/`.
  - Screens: Time Left (year, month, week with week number, day), Ahead countdowns, Habits (log from the watch),
    Streaks, Aims, Planner (Premium), Fasting, Focus.
  - Complications in circular, rectangular, inline and corner sizes: Year, Life, Month, Week, Day, Ahead, Habit,
    Streak, Aim, Habits Today, Fasting, Planner List and Planner Timeline (rectangular). Year, Life, Ahead,
    Habit, Streak and Aim are configurable.
  - Don't claim which watch features are free (pricing is under an A/B test).
- Languages: the app ships 41 locales.

## Never claim

- Mood, mood logging, World Mood globe (hidden in production).
- Time Between (hidden in production).
- A Control Center control (not registered).
- An iPad app or a Mac app (iPad and Mac support articles cover widgets only).
- Prices, trial lengths or discounts (remote config; the safe line is "Prices are shown in the app before you buy").
- "Free forever", or that Planner, fasting, friends, Health tracking or games are free.
- Unlimited free countdowns, habits, streaks or Aims.
- Any user count, download count or revenue figure that is not already on the site (existing stats stay untouched).
- New testimonials or reviews of any kind.
- Android availability (Left is iPhone-only; there is a web version at /web).


## Focus

- Focus ships in v2026.11. The owner put every Focus and Pomodoro page live on 2026-10-23, a few days before the
  release. Describe it as a shipped feature, part of Left Premium. Facts: `docs/seo/research/focus-facts.md`.

## Brand and terms

- The product name is always **Left** (never translated, Latin script). Plan name: Left Premium.
- Feature names: Time Left, Ahead, Since, Habits, Streaks, Aims, Planner, Wallpaper, Friends.
- Glossary per locale: `docs/translation.config.json`.
