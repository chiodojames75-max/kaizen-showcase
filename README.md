# Kaizen

An iPhone app for organizing daily habits and goals. Built and published by its founder under Kaizen Grow LLC.

**Status:** in TestFlight, getting ready for the App Store. Website: [kaizengrow.app](https://kaizengrow.app)

<p>
  <img src="docs/screenshots/01_today.png" width="150" alt="Today, with a focus habit on day 34 of 66">
  <img src="docs/screenshots/02_focus_habit.png" width="150" alt="The Focus Habit page">
  <img src="docs/screenshots/03_tree_drop.png" width="150" alt="A tree drop">
  <img src="docs/screenshots/04_growth.png" width="150" alt="Growth, the tree collection">
  <img src="docs/screenshots/05_todos.png" width="150" alt="Plan">
</p>

## What it does

- **Focus Habit:** pick one habit and give it 66 days. It grows from a seed to a full tree. A missed day never shrinks the tree.
- **Water and trees:** every check-off adds water. A full watering can has a 1 in 5 chance of a tree drop, from common to legendary. The real chances are shown in the app, and nothing is for sale.
- **Today:** one list for the whole day: your Focus Habit, habits, goals and to-dos.
- **Growth:** the trees you've grown, your collection and your medals.
- **Quick note:** talk and it writes. Fillers come out, and lists turn into bullet points or numbers, all on the phone.
- **To-dos, goals, habits and quits:** plan the week, drag to reorder, add steps to a goal, and keep a clean streak on what you're quitting.
- **Journal:** a daily question, notes and saved quotes.
- **Friends (optional):** see each other's day count and tree, cheer and nudge. Never what the habit is.
- **Widgets:** Today, to-dos, goals, habits, focus tree, streak, quick note, quote of the day and more.

## Privacy

No ads, no analytics, no tracking. Habits, goals, to-dos, notes and the journal stay on the phone. Friends is the one part that uses a server, and only after you sign in with Apple. It stores your profile, your friends and your daily progress, never the names of your habits. Full details: [Privacy Policy](https://kaizengrow.app/privacy.html).

## How it's built

Kaizen is a native SwiftUI app with a web-based interface inside it.

| Layer | What it does | Where |
|---|---|---|
| SwiftUI app shell | Launches the app, native tab bar, swipe-back navigation | `Kaizen/KaizenApp.swift`, `Kaizen/ContentView.swift` |
| Custom URL scheme (`kaizen://`) | Serves the app's pages from inside the app bundle, so it works offline | `KaizenFiles` in `ContentView.swift` |
| Native bridge | Lets the interface schedule iOS notifications, feeds the widgets and keeps an on-device backup of your data | `KaizenBridge` in `ContentView.swift` |
| Widgets | Home Screen and Lock Screen widgets in SwiftUI | `KaizenWidget/` |
| Dictation | Apple's speech recognition, then an on-device cleanup | `KaizenDictate` and `KaizenPolish` in `ContentView.swift` |
| Friends | Sign in with Apple and a Postgres database on Supabase, with row level security on every table | `Kaizen/Web.bundle/core/` |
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
- Brought the tree back in December 2026 for one habit only, after the app felt like a lot going on. Every tree is a 3D model made for Kaizen in Blender.
- Replaced the round prize wheel with a sliding strip of trees. The trees that pass use the real odds, with no staged near misses.
- Made Quick note save the moment you tap Done, with the cleanup finishing in the background.

## Project structure

```
Kaizen/
  KaizenApp.swift      App entry point
  ContentView.swift    Tabs, navigation, URL scheme, native bridge
  Web.bundle/          Every screen of the app (HTML, CSS, JS)
    core/              Shared styles and scripts
  Assets.xcassets/     App icon and launch screen
KaizenWidget/          Home Screen and Lock Screen widgets
Kaizen.xcodeproj/      Xcode project
site/                  Support website and legal pages
docs/screenshots/      Screenshots used in this README
```

## Running it

Open `Kaizen.xcodeproj` in a recent version of Xcode and run it on an iPhone or the simulator. No API keys are needed. To run it on an iPhone, pick your own team under Signing. Sign in and Friends only work in the published app.

## License

Copyright © 2026 Kaizen Grow LLC. All rights reserved. The code is shared to show how the app is built. It is not licensed for reuse or redistribution. See [LICENSE](LICENSE).
