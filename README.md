<p align="center">
  <img src="public/logo.png" width="120" height="120" alt="Fortes Logo" style="border-radius: 24px;" />
</p>

<h1 align="center">Fortes</h1>

<p align="center">
  <em>A premium Android training companion — built for Ironman triathletes.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Android-3ddc84?style=flat-square&logo=android" />
  <img src="https://img.shields.io/badge/Stack-Vanilla_JS_%2B_Capacitor-c5f23d?style=flat-square" />
  <img src="https://img.shields.io/badge/Storage-IndexedDB_(Dexie)-6ea8ff?style=flat-square" />
  <img src="https://img.shields.io/badge/Charts-Chart.js-ff6384?style=flat-square" />
  <img src="https://img.shields.io/badge/Version-5.1-f0a050?style=flat-square" />
</p>

---

## What is Fortes?

**Fortes** (formerly *Vira*) is a fully offline, privacy-first Android app for tracking every aspect of Ironman triathlon training. It covers nutrition logging, water intake, sleep tracking, workout scheduling, and long-term analytics — all in a single, beautifully designed dark-mode interface.

Built entirely with **Vanilla HTML/CSS/JS** (zero frameworks), packaged as a native Android APK via **Capacitor v8**, and using **IndexedDB** (via Dexie.js) for persistent offline storage.

> 🏊‍♂️ Swim. 🚴 Bike. 🏃 Run. — Track everything, own your data.

---

## Features

### 🍽️ Nutrition Tracking
- Search from a 400+ food database or create custom foods with 19 macro/micronutrient fields
- Log meals by date with serving adjustments and meal type tagging
- Edit/delete any food log entry
- Samsung-style 7-day nutrition history with stacked bar charts
- "My Foods" library for quick re-logging
- Recent foods chip bar for fast access

### 💧 Water Tracker
- Track glasses (250ml) with live liter conversion
- Navigate and log water for any past date
- 7-day water history chart with daily averages
- One-tap reset for the current day

### 😴 Sleep Tracker
- Log bedtime/wake time with auto-calculated duration
- 5-star quality rating system
- Nap logging with collapsible UI
- 7-day sleep history bar chart (purple gradient)
- Stats dashboard: avg duration, avg bedtime, avg wake, best night

### 🏋️ Training Plan
- **Custom Roadmap**: Create, edit, and reorder training phases with attached workouts
- **Daily Schedule**: Build per-phase or per-date time-blocked routines
- **Default Routines**: Set and load default daily schedules
- Seeded with a complete 5-phase, 2.5-year Ironman progression plan
- Exercise tutorial links to curated YouTube videos

### 📊 Lifetime Analytics
- Days since start, days logged, current/longest streak
- Logging rate and workout rate progress bars
- Activity heatmap with per-phase filtering
- Workout completion chart
- Nutrition trends (7D/30D/90D/All)
- Macro breakdown averages
- Sleep overview with mini chart
- Full data export/import (JSON + CSV)

### 🎨 Design
- Pure black OLED-friendly dark theme
- Signature lime green accent (`#c5f23d`)
- Instrument Serif + JetBrains Mono typography
- Frosted glass navigation bar
- Smooth micro-animations and transitions
- Adaptive Android icons optimized for OnePlus UI

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Vanilla HTML5, CSS3, JavaScript (ES Modules) |
| **Storage** | IndexedDB via [Dexie.js](https://dexie.org/) v4 |
| **Charts** | [Chart.js](https://www.chartjs.org/) v4 |
| **Build** | [Vite](https://vitejs.dev/) v8 |
| **Native** | [Capacitor](https://capacitorjs.com/) v8 (Android) |
| **Sanitization** | [DOMPurify](https://github.com/cure53/DOMPurify) |
| **Icons** | [Sharp](https://sharp.pixelplumbing.com/) (build-time icon generation) |

---

## Project Structure

```
code/
├── index.html          # Single-page app shell (all 5 tabs)
├── style.css           # Complete design system (~1000 lines)
├── main.js             # All application logic (~2200 lines)
├── db.js               # IndexedDB schema & helpers (Dexie)
├── data/
│   ├── food_db.json    # 400+ food nutrition database
│   └── phases_db.json  # Default 5-phase training plan
├── public/
│   ├── logo.png        # App icon (black & white wing)
│   ├── favicon.png     # Browser favicon
│   └── logo.svg        # Vector logo
├── android/            # Capacitor Android project
│   └── app/src/main/res/  # Icons, splash screens, config
├── generate_icons.js   # Builds all Android icon sizes
├── capacitor.config.json
├── package.json
├── vite.config.js
└── versions/           # Historical version snapshots
    ├── v4/             # v4.0 — Gold theme + sleep tracker
    ├── v4.1/           # v4.1 — Notifications + data export
    ├── v4.1.1/         # v4.1.1 — Light theme + CSV
    ├── v4.2/           # v4.2 — Dark mode toggle
    ├── v4.2.1/         # v4.2.1 — Cleanup + icon fix
    ├── v4.2.2/         # v4.2.2 — Final icon fix
    ├── v4.3/           # v4.3 — Nap logging
    └── v5.0/           # v5.0 — Custom roadmap + schedules
```

---

## Version History

This app evolved through **15+ versions** over ~2 months of active development. Each version is preserved with its APK and changelog.

| Version | Name | Date | Key Changes |
|---------|------|------|-------------|
| v1.0 | `ironman-tracker` | Mar 2026 | Initial HTML plan viewer, static training schedule |
| v1.1 | `ironman-tracker` | Mar 2026 | Basic food logging, calorie counter |
| v2.0 | `operation-ironman` | Mar 2026 | Capacitor Android packaging, 8-tab navigation |
| v2.1 | `vira-initial` | Apr 2026 | Rebrand to "Vira", neon green theme, water tracker |
| v3.0 | `vira-samsung-charts` | Apr 2026 | Samsung-style chart history, macro analytics |
| v3.1 | `vira-backup-water` | Apr 2026 | Filesystem backup, water history widget |
| v3.2 | `vira-clean-logo` | Apr 2026 | Logo cleanup, icon refinement |
| v3.3 | `vira-runner-logo` | Apr 2026 | Runner-themed logo iteration |
| v4.0 | `vira-elegant-black` | Apr 13 | Gold theme, sleep tracker, 19-field nutrition, notifications |
| v4.1 | `vira-refinement` | Apr 14 | Data export/import, custom date logging, pull-to-refresh |
| v4.1.1 | — | Apr 14 | Light theme overhaul, CSV export, Android icon fix |
| v4.2 | — | Apr 14 | Dark mode toggle, IRONMAN watermark, Outfit font |
| v4.2.1 | — | Apr 14 | Notifications removed, darker theme, icon updated |
| v4.2.2 | — | Apr 14 | Final icon fix (gold V on black) |
| v4.3 | — | Apr 15 | Nap logging, water editing improvements |
| v5.0 | — | May 5 | Custom roadmap, daily schedule builder, phase monitor |
| v5.1 | **Fortes** | May 13 | Rebrand to "Fortes", new wing logo, UI polish |

---

## Building

### Prerequisites
- Node.js 18+
- JDK 21 (Temurin recommended)
- Android SDK (API 36)

### Development
```bash
cd code
npm install
npm run dev          # Vite dev server
```

### Production Build
```bash
npm run build        # Builds to dist/
npx cap sync android # Syncs to Android
```

### Android APK
```bash
cd android
# Set JAVA_HOME to JDK 21
./gradlew assembleDebug
# APK at: app/build/outputs/apk/debug/app-debug.apk
```

### Regenerate Icons
```bash
# Place your logo at public/logo.png (square, ≥512px)
node generate_icons.js
```

---

## Architecture

```
┌─────────────────────────────────────────┐
│              index.html                  │
│         (Single Page App Shell)          │
│   ┌──────┬──────┬──────┬──────┬──────┐  │
│   │State │ Fuel │Train │Sleep │ Data │  │
│   │ Tab  │ Tab  │ Tab  │ Tab  │ Tab  │  │
│   └──────┴──────┴──────┴──────┴──────┘  │
├─────────────────────────────────────────┤
│              main.js (ES Module)         │
│  ┌──────────────────────────────────┐   │
│  │ Dashboard │ Nutrition │ Training │   │
│  │ Water     │ Sleep     │ Analytics│   │
│  └──────────────────────────────────┘   │
├─────────────────────────────────────────┤
│              db.js (Dexie)               │
│  ┌──────────────────────────────────┐   │
│  │ foodLogs │ waterLogs │ sleepLogs │   │
│  │ workoutLogs │ customFoods        │   │
│  │ recentFoods │ customRoadmap      │   │
│  │ customTrainingPlans              │   │
│  │ customSchedules │ settings       │   │
│  └──────────────────────────────────┘   │
├─────────────────────────────────────────┤
│        Capacitor (Native Bridge)         │
│  ┌──────────┐  ┌───────────────────┐    │
│  │Filesystem│  │LocalNotifications │    │
│  └──────────┘  └───────────────────┘    │
├─────────────────────────────────────────┤
│           Android WebView                │
│       (Packaged as APK via Gradle)       │
└─────────────────────────────────────────┘
```

---

## The Journey

This project started as a simple static HTML page planning an Ironman triathlon journey, and evolved over 2 months into a fully-featured native Android app with 2200+ lines of JavaScript logic, a custom design system, and 28+ features.

Every version is preserved in this repository — from the first `ironman-plan.html` to the final `Fortes` rebrand — as a testament to iterative development and continuous improvement.

**Built with AI pair programming** (Antigravity by Google DeepMind) — every feature, bug fix, and design iteration was a collaborative human-AI development session.

---

## License

This project is for personal use. All rights reserved.

---

<p align="center">
  <strong>FORTES</strong> — <em>Strength through discipline.</em>
</p>
