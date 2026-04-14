# VIRA v4.1.1 — Changelog

**Release Date:** April 14, 2026  
**Build:** `app-release-unsigned.apk` (4.2 MB)

---

## 🎨 Light Theme Overhaul
- Refined premium light color palette with deep navy text (`#0f172a`) and Tailwind-inspired grays
- Upgraded primary accent from `#2563eb` → `#3b82f6` (vibrant blue)
- Enhanced card shadows with layered depth (`box-shadow: 0 1px 3px + 0 4px 12px`)
- Frosted glass header & bottom nav with stronger `backdrop-filter: blur(18px)`
- Primary buttons now have subtle blue glow shadow for premium feel
- Modal overlays deepened with improved shadow layering

## 🔧 Water Tracker Alignment Fix
- Fixed water count number not being perfectly centered between +/- buttons
- Added `flex-shrink: 0`, `width: 100%`, and increased `min-width: 90px` on the count container
- Added `margin-top: 12px` to water tracker for breathing room below header

## 📱 Android App Icon Fix
- Regenerated all `mipmap` resources (mdpi through xxxhdpi) from `public/logo.png`
- Regenerated adaptive icon foregrounds with proper 61% safe zone
- Fixed `ic_launcher_background` color from `#FFFFFF` → `#000000` (matches logo)
- Fixed notification `smallIcon` from non-existent `ic_stat_icon_config_sample` → `ic_launcher`
- Updated notification `iconColor` to match new accent `#3b82f6`

## 🔔 Notification Permissions & Scheduling
- Proactive `LocalNotifications.requestPermissions()` on every app launch (Android 13+ compat)
- Automatic notification channel creation (`vira-reminders`) on boot
- Re-schedules all saved notification settings on app launch (survives app restarts)
- Morning workout, water hydration, night preview, and wind-down reminders all functional

## 📊 CSV Export / Import
- Structured CSV export with sections: Food Logs, Water Logs, Sleep Logs, Workout Logs, Custom Foods
- Export saves to Android Documents directory (Capacitor Filesystem) with browser fallback
- Import reads CSV, parses all sections, and bulk-inserts into IndexedDB
- Proper CSV escaping for fields containing commas, quotes, or newlines

## 📦 Data Management
- JSON full export/import for complete data backup and restore
- Automatic background backup to `Documents/vira_backup.json` on every data change
- Restore-from-backup on app launch when DB is empty (seamless reinstall recovery)

---

**Full Changelog from v4.0:**
- v4.0 → v4.1: Sleep tracker, food log editing, notification system, analytics overhaul
- v4.1 → v4.1.1: Theme polish, icon fix, permission hardening, CSV management
