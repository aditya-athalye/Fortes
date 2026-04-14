# VIRA v4.2.2 — Changelog

**Release Date:** April 14, 2026

---

## Fix: App Icon

- Replaced `drawable/ic_launcher_background.xml` (was old teal grid) with solid `#000000` black
- Updated `drawable-v24/ic_launcher_foreground.xml` to use the exact logo.svg V path (`viewBox 512`) with `#c9a84c` gold fill
- Updated adaptive icon XMLs to reference `@drawable/ic_launcher_background` for the solid black background
- Regenerated all mipmap PNGs from `logo.png` (gold V on black)
- Used `gradlew clean assembleDebug` to ensure no cached resources
- App icon should now show the gold V on black background in home screen and app drawer
