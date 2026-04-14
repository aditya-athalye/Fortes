# VIRA v4.2 — Changelog

**Release Date:** April 14, 2026  
**Build:** Debug APK (`assembleDebug`)

---

## New Features

### 🌙 Persistent Dark Theme Toggle
- Sun/moon toggle button added to the top-right of the app header
- Premium dark palette: deep navy/charcoal backgrounds (`#0f1117`, `#1a1d26`), cool silver text (`#e8eaf0`), muted steel blue accent (`#5b9bd5`)
- Overrides for header, bottom nav, modals, toasts, heatmap, search results, toggle switches, and YouTube links
- Theme preference saved to `localStorage` and auto-applied on every launch

### 🏷️ "VIRA" Premium Typography
- Imported Google Font **Outfit** (weights 400–900)
- Applied to the "VIRA" brand text with `font-weight: 800`, `letter-spacing: 3px`
- Gradient fill: accent blue → gold (`#c9a84c`) in light mode; steel blue → warm gold in dark mode

### 🏅 "IRONMAN" Parallax Watermark
- Large bold "IRONMAN" text positioned behind the Phase Roadmap title block
- Outfit 900 weight, responsive sizing (`clamp(48px, 14vw, 120px)`), `opacity: 0.04`
- Inherits `--text-primary` color so it adapts seamlessly between light and dark themes
- Non-interactive (`pointer-events: none`, `user-select: none`)

---

## Fixes & Improvements

### 🔔 Android Heads-Up Notifications
- Notification channel `importance` upgraded from `4` (High) to `5` (Max) in both:
  - The notification settings save handler
  - The boot-time channel creation
- Ensures notifications display as heads-up banners on Android 8+
- `visibility: 1` (public) and `channelId: 'vira-reminders'` already present on all scheduled notifications
- AndroidManifest.xml permissions verified: `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARM`

### 🖼️ Dashboard App Logo
- Logo `<img>` tag sourcing `public/logo.svg` was already in place from v4.1.1 — verified and retained

---

## Files Changed
- `index.html` — Added Outfit font import, theme toggle button, VIRA brand class, IRONMAN watermark div
- `style.css` — Added dark theme variables, theme toggle styles, brand typography, watermark styles
- `main.js` — Notification importance → 5, dark theme toggle logic with localStorage persistence
- `AndroidManifest.xml` — No changes needed (permissions already present)
