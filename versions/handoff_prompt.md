# Vira App — AI Handoff Tasks

**Context:** "Vira" is a Vanilla JS / HTML / CSS app packaged for Android via Capacitor v8. Storage is `IndexedDB` (via Dexie). It's currently on v4.1.1 featuring a Light Theme (CSS vars in `style.css`).

**Task List (Implement directly and concisely):**

1. **Android Heads-Up Notifications**
   - *Main.js:* Ensure `LocalNotifications.createChannel()` uses `importance: 5` (High) and `visibility: 1`. 
   - *Main.js:* Ensure scheduled notifications explicitly include `channelId: 'vira-reminders'`.
   - *AndroidManifest.xml:* Verify permissions: `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, and `USE_EXACT_ALARM`.

2. **Persistent Dark Theme Toggle**
   - *index.html:* Add a sun/moon SVG toggle button at the top-right of `.app-header`.
   - *style.css:* Create a `[data-theme="dark"]` scope overriding light variables (e.g., `--bg-primary`, `--bg-card`, `--text-primary`) with a premium dark palette.
   - *main.js:* Add click listener to toggle the theme seamlessly. Save preference to `localStorage.setItem('theme', ...)` and apply it on load for persistence.

3. **Dashboard App Logo**
   - *index.html:* Replace the text-based "V" logo inside `.header-tag` with an `<img>` tag sourcing `public/logo.svg` (the official gold/black logo).

4. **"VIRA" Typography**
   - *style.css:* Import a premium athletic Google Font (e.g., 'Outfit' or 'Montserrat'). Apply it specifically to the "VIRA" brand text in the top header.

5. **"IRONMAN" Parallax Watermark**
   - *index.html:* Add an absolutely positioned text watermark reading "IRONMAN" behind the "Phase" title block. 
   - *style.css:* Make it bold, extremely low opacity (e.g. `0.04`), `z-index: -1`, with dynamic color inheritance for both themes.

6. **Build & Release**
   - Test locally (`npm run build`).
   - Sync (`npx cap sync android`).
   - Action: `cd android; ./gradlew assembleDebug` (**Must use assembleDebug**, not assembleRelease).
   - Copy to `versions/v4.2/vira-v4.2.apk` and update `CHANGELOG.md`.
