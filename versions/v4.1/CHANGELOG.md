# VIRA v4.1 — Changelog

**Version:** v4.1  
**Date:** April 14, 2026

---

## Changes

### Critical Fix — Data Persistence

1. **IndexedDB Audit** — Confirmed all data stores use IndexedDB via Dexie.js. No localStorage/sessionStorage dependencies.

2. **`db.restoreCheck()`** — Added schema version verification on every app open. Validates database integrity and logs status.

3. **Export/Import** — Added full data backup/restore in the DATA tab:
   - **Export**: Serializes all IndexedDB stores to JSON → writes to `vira_backup.json` via Capacitor Filesystem (Documents directory).
   - **Import**: Reads backup file → clears existing data → restores all stores → reloads app.

4. **Storage Persistence Comments** — Added detailed documentation in `db.js` explaining how Capacitor WebView storage persists across app updates (only lost on uninstall or explicit data clear).

---

### Navigation & UI

5. **Nav Reorder** — Bottom navigation reordered to: HOME | FOOD | TRAIN | PLAN | RACE | COACH | SLEEP | DATA.

6. **Neon Purge** — Removed all neon/yellow-green accents (`#CCFF00`, `#d4ff00`, etc.). Enforced approved palette:
   - Gold: `#c9a84c` (primary accent)
   - Blue: `#5b9bd5` (info/water)
   - Purple: `#9b7fd4` (sleep)
   - Green: `#4caf7d` (success)
   - Red: `#e05c5c` (danger)

---

### Sleep Tracker Enhancements

7. **Custom Date Logging** — Added date picker to sleep form for back-dating sleep entries.

8. **Sleep Log History** — Full CRUD support: view all past sleep logs with date, times, duration, and quality rating.

9. **Delete Sleep Logs** — Each sleep log entry has a delete button with confirmation.

10. **Sleep Overview (DATA tab)** — Added summary stats (avg duration, avg quality, total logs) and a mini bar chart showing the last 7 nights.

---

### Food & Water Enhancements

11. **Custom Date for Food Logging** — Inline date picker allows logging food for any past date.

12. **Custom Date for Water Logging** — Water intake can be logged for past dates.

---

### Training Enhancements

13. **Custom Date for Workout Completion** — Date picker on workout completion allows marking workouts done on past dates.

14. **Unmark Workouts** — Completed workouts can now be unmarked (uncompleted) with a confirmation prompt.

---

### Notifications

15. **Native Android Notifications** — Integrated `@capacitor/local-notifications` with dedicated `vira-reminders` channel.

16. **Notification Types**:
    - 🏋️ Morning Workout Reminder (default 5:00 AM)
    - 💧 Water Reminders (interval-based, default every 3 hours)
    - 🌙 Night Workout Preview (default 9:00 PM)
    - 😴 Wind-down Reminder (configurable, default 10:00 PM)

17. **Android Permissions** — Added `RECEIVE_BOOT_COMPLETED`, `SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARM`, `POST_NOTIFICATIONS` to AndroidManifest.xml.

---

### Branding

18. **New Logo** — Geometric "V" logo in gold on black, optimized for adaptive icon scaling (`public/logo.svg`).

---

### Pull-to-Refresh

19. **All Major Views** — Implemented pull-to-refresh touch gesture for refreshing data on all tabs.

---

### Toast Notifications

20. **In-App Toasts** — Added pill-style toast notifications for user feedback (save confirmations, errors, etc.).

---

### Build Infrastructure

21. **Gradle/JDK Fix** — Resolved Java 26 + Android SDK jlink incompatibility by configuring Gradle to use Temurin JDK 21 via `org.gradle.java.home`.

22. **APK** — Debug APK built and saved to:
    - `D:\IRONMAN\Vira-v4.1.apk`
    - `D:\IRONMAN\Vira-latest.apk`
    - `versions/v4.1/vira-v4.1.apk`

---

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| Dexie.js | ^4 | IndexedDB wrapper |
| @capacitor/filesystem | ^8.1 | File backup/restore |
| @capacitor/local-notifications | ^8.0 | Native Android notifications |
| Chart.js | ^4 | Analytics & charts |

## Build Environment

| Component | Version |
|-----------|---------|
| Gradle Wrapper | 8.14.3 |
| Android Gradle Plugin | 8.13.0 |
| Gradle JDK | Temurin 21.0.10+7 |
| Compile SDK | 36 |
| Target SDK | 36 |
| Min SDK | 24 |
