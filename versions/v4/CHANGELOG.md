# VIRA v4 — Changelog

**Version:** v4  
**Date:** April 13, 2026

---

## Changes

1. **Version Snapshot** — Backed up `main.js`, `style.css`, `db.js`, `index.html` to `versions/v4/` before changes.

2. **Theme Overhaul** — Replaced neon/yellow-green palette with elegant minimal black + gold (#c9a84c) accent. Removed all neon glows (text-shadow, box-shadow). Updated all CSS color variables. Cards now use `border-radius: 16px` with subtle `box-shadow`. Active nav tab shows gold icon + gold underline dot. All progress bars, charts, highlights use gold unless semantically colored (water=blue, sleep=purple, success=green).

3. **Expanded Nutrition Macros** — Added 19 new optional nutrition fields to the food/custom food schema: totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, protein, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct. Updated Create Custom Food form with full nutrition label layout.

4. **Edit Food Logs** — Each food log entry now has a pencil (✏️) edit button. Opens a modal to change servings and meal type, then saves to IndexedDB and re-renders.

5. **Delete Food Logs** — Each food log entry has a trash (🗑) delete button with confirmation prompt. Deletes from IndexedDB and re-renders.

6. **Edit Water Logs** — Water counter +/- buttons work for any date (current or past via date navigation). Editing past dates saves corrected values to IndexedDB.

7. **Delete Water Logs** — Added reset/trash button next to water intake header. Resets that day's count to 0 after confirmation.

8. **Water Intake in Liters** — UI input remains in cups (250ml glasses). All chart Y-axes display liters. Daily goal shows both glasses and liters (e.g., "7 glasses (1.75 L)"). Water history chart Y-axis labeled "Liters". Weekly average displayed in L/day.

9. **Charts — Full Detail View on Tap** — All charts (Nutrition, Water, Workout, Sleep, Macros) are tappable. Opens full-screen detail view with 30-day chart, summary stats (avg, max, min, total), and a back button. Each chart type shows relevant metrics.

10. **Sleep Tracker** — New SLEEP tab (8th tab, moon icon). Features: bedtime/wake time pickers, auto-calculated duration, 1-5 star quality rating, notes field. Sleep history bar chart (last 7 days, purple color). Sleep stats cards: avg duration, avg bedtime, avg wake time, best night. Data stored in new `sleepLogs` IndexedDB store.

11. **Notifications** — Notification Settings accessible from HOME tab. Three types: Morning Workout (5:00 AM default), Water Reminders (every 3 hours, 7 AM–11 PM), Night Workout Preview (9:00 PM). Each has ON/OFF toggle + time/interval pickers. Settings saved to `notificationSettings` IndexedDB store. Scheduling uses `@capacitor/local-notifications` API (gracefully fails in browser).

12. **DATA Tab — Removed Days Missed** — Removed DAYS MISSED card from Your Journey stats. Grid now shows: Days Since Start, Days Logged (top row), Current Streak (full-width bottom).

13. **All Charts Confirmed** — Nutrition History (FOOD tab), Water History (FOOD tab), Workout Completion (DATA tab, new), Sleep Chart (SLEEP tab, new), Macro Breakdown (DATA tab). All are tappable for full-screen detail view.

14. **General UI Polish** — All modals: dark `--bg-elevated` background, 16px border-radius. Form inputs: bg-secondary, 10px border-radius. Smooth `transition: all 0.2s ease` on interactive elements. Section headers: uppercase, letter-spacing 0.08em. Removed all neon box-shadow glows. Updated button styles (primary = gold bg, black text, 10px radius).
