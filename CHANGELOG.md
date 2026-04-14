# Changelog

All notable changes to **Fortes** (formerly Vira, formerly Ironman Tracker) are documented here.

---

## [v5.1] — 2026-05-13 — "Fortes" Rebrand

### Branding
- **Renamed app from "Vira" to "Fortes"** across all surfaces:
  - Android app drawer name
  - In-app header brand text
  - HTML page title
  - Capacitor config
  - Backup file naming (with legacy fallback)
- **New logo**: Black & white wing icon replacing the gold V
  - Regenerated all Android mipmap icons (mdpi → xxxhdpi)
  - Updated adaptive icon foregrounds with proper safe zones for OnePlus UI
  - Removed old vector drawable foreground

### UI Fixes
- **Fixed Nutrition History date strip overflow** — current day was clipping at screen edge on narrow devices. Switched to `flex: 1 1 0` layout for even distribution
- **Removed non-functional CSV Import button** — kept only Export CSV, centered

---

## [v5.0] — 2026-05-05 — Custom Training & Phase Monitor

### New Features
- **Custom Roadmap** (Train Tab → Roadmap)
  - Fully flexible roadmap system — add, edit, delete phases or standalone training plans
  - Each phase/plan can have custom workouts (day, type, description)
  - Expand/collapse each roadmap item to view and edit workouts inline
  - Default seed from existing 5-phase Ironman plan on first launch
  - Full CRUD on all entries with confirmation dialogs
  - Edit mode toggle for managing phases and workout entries
  - "EDIT" buttons on individual entries for inline editing

- **Custom Daily Schedule** (Train Tab → Daily Schedule)
  - Per-phase or global (no phase) daily routine builder
  - Add time blocks (time + activity) to build a daily timetable
  - Date-specific routines: customize for any specific day
  - Default routine support: set a default and load it for any day
  - "Use Default" button loads the legacy 5 AM schedule

- **Heatmap Phase Monitor** (Data Tab)
  - Phase filter dropdown on the Activity Heatmap
  - Per-phase consistency stats: Food Logged %, Workout Done %, Both %
  - Filter by any phase (1-5) or view "All Phases" aggregate

### Improvements
- Removed dark mode toggle button (always dark mode)
- UI cleanup: cleaner edit interface, conditional delete visibility
- Workout list readability improvements
- Top padding fix to prevent header overlap with system UI

### Database
- Schema version bumped to 7
- Added stores: `customRoadmap`, `customTrainingPlans`, `customSchedules`
- Export/Import updated to include all new stores

---

## [v4.3] — 2026-04-15 — Nap Logging & Water Edit

### New Features
- **Nap Logging**: Collapsible nap tracker with start/end time, date picker, and auto-duration calculation
- **Water Log Editing**: Navigate to any past date and modify water intake directly

---

## [v4.2.2] — 2026-04-14 — Final Icon Fix

### Fix
- Replaced `drawable/ic_launcher_background.xml` (old teal grid) with solid `#000000` black
- Updated `drawable-v24/ic_launcher_foreground.xml` to exact logo.svg V path with `#c9a84c` gold fill
- Regenerated all mipmap PNGs from `logo.png` (gold V on black)
- Used `gradlew clean assembleDebug` to purge cached resources

---

## [v4.2.1] — 2026-04-14 — Cleanup & Darker Theme

### Changes
- **Notifications Removed** — entire notification system removed (settings, scheduling, modal, dashboard link)
- **Darker Dark Theme** — background base `#060608`, cards `#111216`
- **IRONMAN Watermark Removed** — removed parallax text behind roadmap
- **VIRA Brand Text** — removed gradient fill, now uses plain `color: var(--text-primary)`
- **App Icon Updated** — gold "V" logo via vector drawable for adaptive icons (API 26+)

---

## [v4.2] — 2026-04-14 — Dark Mode Toggle

### New Features
- **Persistent Dark Theme Toggle** — sun/moon toggle in app header with localStorage persistence
- **"VIRA" Premium Typography** — Outfit font with gradient fill
- **"IRONMAN" Parallax Watermark** — decorative text behind Phase Roadmap title

### Fixes
- **Android Heads-Up Notifications** — importance upgraded from 4 (High) to 5 (Max)

---

## [v4.1.1] — 2026-04-14 — Light Theme & CSV

### Changes
- **Light Theme Overhaul** — refined premium light palette, enhanced card shadows, frosted glass effects
- **Water Tracker Alignment Fix** — centered count between +/- buttons
- **Android App Icon Fix** — regenerated all mipmaps, fixed background color, fixed notification smallIcon
- **Notification Permissions** — proactive permission request on launch, auto-scheduling on boot
- **CSV Export/Import** — structured CSV with sections for all data stores, browser fallback
- **Auto-Backup** — background backup to `Documents/vira_backup.json` on every data change

---

## [v4.1] — 2026-04-14 — Data Export & Notifications

### Critical
- **IndexedDB Audit** — confirmed all stores use IndexedDB, no localStorage dependencies
- **`db.restoreCheck()`** — schema version verification on every app open
- **Export/Import** — full data backup/restore to JSON via Capacitor Filesystem

### Features
- **Nav Reorder** — HOME | FOOD | TRAIN | PLAN | RACE | COACH | SLEEP | DATA
- **Neon Purge** — enforced gold/blue/purple/green/red palette
- **Custom Date Logging** — food, water, workouts, and sleep all support past-date entry
- **Unmark Workouts** — revert completed workouts to pending
- **Native Android Notifications** — `@capacitor/local-notifications` with 4 reminder types
- **Pull-to-Refresh** — swipe gesture on all tabs
- **Toast Notifications** — pill-style in-app feedback
- **New Logo** — geometric "V" in gold on black
- **Gradle/JDK Fix** — resolved Java 26 + Android SDK incompatibility with Temurin JDK 21

---

## [v4.0] — 2026-04-13 — "Elegant Black" Overhaul

### Major Changes
- **Theme Overhaul** — replaced neon green palette with elegant minimal black + gold (#c9a84c)
- **Expanded Nutrition Macros** — 19 new optional fields (fats breakdown, vitamins, minerals)
- **Edit Food Logs** — pencil button opens modal to change servings and meal type
- **Delete Food Logs** — trash button with confirmation
- **Edit/Delete Water Logs** — past-date editing and reset
- **Water in Liters** — charts display liters, UI shows both glasses and liters
- **Full Chart Detail View** — all charts tappable for full-screen 30-day analysis
- **Sleep Tracker** — new tab with bedtime/wake pickers, quality rating, history chart, stats
- **Notifications** — morning workout, water reminders, night preview, wind-down
- **Removed Days Missed** — simplified journey stats

---

## [v3.3] — 2026-04 — Runner Logo

- Runner-themed logo iteration

## [v3.2] — 2026-04 — Clean Logo

- Logo cleanup and icon refinement

## [v3.1] — 2026-04 — Backup & Water Widget

- Filesystem backup system via Capacitor
- Water history widget
- Package size increase (8.4MB) due to new assets

## [v3.0] — 2026-04 — Samsung-Style Charts

- Samsung Health-inspired chart history (7-day strip + bar charts)
- Macro analytics dashboard
- Interactive date strip navigation

---

## [v2.1] — 2026-04 — Initial "Vira" Brand

- Rebranded from "Operation Ironman" to "Vira"
- Neon green dark theme
- Water tracker
- Capacitor Android packaging

## [v2.0] — 2026-03 — "Operation Ironman"

- Capacitor v8 Android wrapping
- 8-tab bottom navigation
- IndexedDB storage via Dexie
- Basic food search and logging

---

## [v1.1] — 2026-03 — Basic Food Logging

- Basic food logging with calorie counter
- Static food database

## [v1.0] — 2026-03 — "Ironman Tracker"

- Initial static HTML training plan viewer
- 5-phase Ironman roadmap display
- Weekly workout schedule tables
- Nutrition guidelines
- Exercise tutorial links
