# Vira v5.0 — Custom Training & Phase Monitor

## Changes

### 1. Heatmap Phase Monitor (Data Tab)
- Added phase filter dropdown to the Activity Heatmap
- Shows per-phase consistency stats: Food Logged %, Workout Done %, Both (Full Day) %
- Filter by any phase (1-5) or view "All Phases" aggregate
- Stats update live when switching phases or navigating months

### 2. Custom Roadmap (Train Tab → Roadmap)
- Fully flexible roadmap system — add, edit, delete phases or standalone training plans
- Each phase/plan can have custom workouts (day, type, description)
- Expand/collapse each roadmap item to view and edit workouts inline
- Default seed from existing 5-phase Ironman plan on first launch
- Full CRUD on all entries with confirmation dialogs

### 3. Custom Daily Schedule (Train Tab → Daily Schedule)
- Per-phase or global (no phase) daily routine builder
- Add time blocks (time + activity) to build a daily timetable
- Date-specific routines: customize for any specific day
- Default routine support: set a default and load it for any day
- "Use Default" button loads the default routine into the editor
- Entries auto-sort by time

### 4. UI Cleanup
- Removed dark mode toggle button (always dark mode)
- Removed "📄 index.html" text that was rendering in the browser title bar
- Fixed missing IDs on Macros Breakdown card (avgCals, avgPro, avgCarbs, avgFats)

### Database
- Schema version bumped to 7
- Added stores: `customRoadmap`, `customTrainingPlans`, `customSchedules`
- Export/Import updated to include all new stores
