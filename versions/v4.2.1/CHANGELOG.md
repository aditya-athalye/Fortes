# VIRA v4.2.1 — Changelog

**Release Date:** April 14, 2026  
**Build:** Debug APK (`assembleDebug`)

---

## Changes

### 🔕 Notifications Removed
- Removed entire notification system (initNotificationSettings function, boot-time scheduling, notification modal, dashboard notification link)
- Cleaned up all related HTML, JS, and CSS

### 🌑 Darker Dark Theme
- Background base: `#060608` (near-black), cards: `#111216`, elevated: `#16171c`
- Borders: `#1e2028` — barely visible separation
- Header/nav backgrounds at 95-96% opacity over pure black

### 🚫 IRONMAN Watermark Removed
- Removed the "IRONMAN" text watermark from behind the Phase Roadmap section
- Removed associated CSS

### ✏️ VIRA Brand Text
- Removed gradient fill from "VIRA" header text
- Now uses plain `color: var(--text-primary)` — black in light mode, white in dark mode

### 📱 App Icon Updated
- Replaced default Android robot foreground with the gold "V" logo (`#c9a84c` on `#000000` background)
- Vector drawable foreground for adaptive icons (API 26+)
- Regenerated all mipmap PNGs (mdpi through xxxhdpi) for legacy devices
- Icon now matches the header logo seen in the app

---

## Files Changed
- `main.js` — Removed initNotificationSettings(), boot notification block
- `index.html` — Removed notification link, notification modal, IRONMAN watermark div
- `style.css` — Darker dark theme values, plain VIRA text, removed watermark + notification CSS
- `android/.../drawable-v24/ic_launcher_foreground.xml` — Gold V vector
- `android/.../mipmap-*/ic_launcher.png` — Regenerated
- `android/.../mipmap-*/ic_launcher_round.png` — Regenerated
- `android/.../mipmap-*/ic_launcher_foreground.png` — Regenerated
