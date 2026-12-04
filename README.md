# Kaizen

An iPhone app for organizing daily habits and goals. Built and published by its founder under Kaizen Grow LLC.

**Status:** in development. Preparing for TestFlight and the App Store.

<p>
  <img src="docs/screenshots/01_today_1320x2868.png" width="150" alt="Today screen">
  <img src="docs/screenshots/02_plan_1320x2868.png" width="150" alt="Plan screen">
  <img src="docs/screenshots/03_progress_1320x2868.png" width="150" alt="Progress screen">
  <img src="docs/screenshots/04_goals_1320x2868.png" width="150" alt="My goals screen">
  <img src="docs/screenshots/05_me_1320x2868.png" width="150" alt="Me screen">
</p>

## What it does

- **Today:** one list for the whole day: your Kaizen 66 habit, habits (with a live streak flame), goals, and to-dos. Add anything from the orange + in the header.
- **Kaizen 66:** pick one habit and give it 66 days. Each check-off climbs a mountain, and checkpoints earn shields that protect the run.
- **Plan:** a week of day tiles, tasks grouped by part of the day, "Plan tomorrow" in one tap, drag to reorder.
- **My goals:** Goals, Habits, and Quit in one place, with a roadmap of steps on every goal and a calendar on each habit that shows done days in green and missed days in red.
- **Progress:** this week's habits at a glance and how far each goal has come.
- **Me:** a bio for who you want to be in a year, an activity chart from one week to all time, achievements as a roadmap, and settings.
- **Journal:** a daily question, notes, and saved quotes. Type or dictate.
- **Reminders:** they list only what's left and stop once you're done for the day.

## Privacy

No account, no ads, no tracking. Everything stays on the phone. There is no server that stores your data.

## How it's built

Kaizen is a native SwiftUI app with a web-based interface inside it.

| Layer | What it does | Where |
|---|---|---|
| SwiftUI app shell | Launches the app, native tab bar, swipe-back navigation | `Kaizen/KaizenApp.swift`, `Kaizen/ContentView.swift` |
| Custom URL scheme (`kaizen://`) | Serves the app's pages from inside the app bundle, so it works offline | `KaizenFiles` in `ContentView.swift` |
| Native bridge | Lets the interface schedule iOS notifications and keeps an on-device backup of your data | `KaizenBridge` in `ContentView.swift` |
| Interface | Every screen, written in HTML, CSS, and JavaScript | `Kaizen/Web.bundle/` |
| Support site | Privacy policy, terms, and support pages | `site/` |

Each tab keeps its own web view in memory, so switching tabs is instant and doesn't reload.

## How I built it

I build with AI. I designed the app, wrote the feature specs, and directed the build in [Claude Code](https://claude.com/claude-code), which wrote most of the code. My job was deciding what the app should do, testing every change on my phone, catching what the AI got wrong, and sending it back until it worked.

A few things that came out of testing:
- Reworked keyboard handling several times so typing never shifts the screen.
- Cut page size from about 900 KB to under 200 KB by moving shared code into one set of files, so screens load faster.
- Replaced streak resets with shields after deciding a single missed day shouldn't erase weeks of progress.
- Simplified the whole app in November 2026 after using it daily: one list on Today, one accent color, and only Kaizen 66 kept as a game.
- Rebuilt drag-to-reorder on iPhone so holding a row never fights the page's scrolling.
- Redesigned every main screen in December 2026 from side-by-side mockups, one flat dark look with a single orange accent, and fixed reminders that could cancel each other.

## Project structure

```
Kaizen/
  KaizenApp.swift      App entry point
  ContentView.swift    Tabs, navigation, URL scheme, native bridge
  Web.bundle/          Every screen of the app (HTML, CSS, JS)
    core/              Shared styles and scripts
  Assets.xcassets/     App icon and launch screen
Kaizen.xcodeproj/      Xcode project
site/                  Support website and legal pages
docs/screenshots/      Screenshots used in this README
```

## Running it

Open `Kaizen.xcodeproj` in a recent version of Xcode and run it on an iPhone or the simulator. No setup or API keys are needed.

## License

Copyright © 2026 Kaizen Grow LLC. All rights reserved. The code is shared to show how the app is built. It is not licensed for reuse or redistribution. See [LICENSE](LICENSE).
