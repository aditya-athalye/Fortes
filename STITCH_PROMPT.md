# VIRA — Full UI Redesign Prompt for Google Stitch

> **IMPORTANT**: This document is a complete self-contained prompt. Copy-paste the entire thing into Google Stitch as your design brief. All context about the app's features, data, and requirements is included below.

---

## 🎯 OBJECTIVE

Redesign the full UI of **"VIRA"** — a personal Ironman triathlon training mobile app. The app is built with Vanilla HTML/CSS/JS, packaged as an Android app using Capacitor. You are redesigning the **visual layer only**. All existing features, tabs, data structures, and functionality must be preserved exactly as described below.

---

## 🎨 DESIGN DIRECTION — GREEN DARK THEME

### Theme
- **Primary Background**: Deep black / near-black (`#0A0A0A` to `#111111`)
- **Card/Surface Background**: Dark gray (`#1A1A1A` to `#1E1E1E`)
- **Elevated Surfaces**: Slightly lighter dark (`#222222` to `#252525`)
- **Primary Accent**: Neon/lime green (`#AAFF00` to `#CCFF00` range — think electric green-yellow)
- **Secondary Accent**: Muted green (`#4ADE80` or similar)
- **Text Primary**: White (`#F5F5F5`)
- **Text Secondary**: Gray (`#888888` to `#9CA3AF`)
- **Text Muted**: Dark gray (`#555555` to `#6B7280`)
- **Borders**: Very subtle (`rgba(255,255,255,0.06)` to `rgba(255,255,255,0.1)`)
- **Danger/Error**: Red (`#FF4444` or `#EF4444`)
- **Water Color**: Blue (`#0EA5E9`)
- **Sleep Color**: Purple (`#8B5CF6`)

### Visual Language (Inspired by Reference Screenshots)
Take visual style inspiration from the attached fitness app screenshots. Specifically:
- **Dark, immersive backgrounds** with neon green accent elements
- **Glassmorphism/frosted glass** effects on the bottom nav bar and header
- **Large, bold typography** for numbers and stats (condensed sans-serif)
- **Rounded cards** with subtle borders (16px border-radius)
- **Gradient fills** on charts and progress indicators (green gradient)
- **Circular/arc progress indicators** for scores and goals
- **Pill-shaped buttons and tags**
- **Smooth micro-animations** on hover/tap states
- **Monospaced labels** for small metadata text

> ⚠️ **CRITICAL**: Do NOT copy the features or functions shown in the reference screenshots. Only draw visual/aesthetic inspiration from their style, color usage, chart styling, card layouts, and typography. The features listed below are the ONLY features this app has.

---

## 📱 APP STRUCTURE — 8 TABS

The app uses a **fixed bottom navigation bar** with exactly 8 tabs:

| Tab | Label | Icon | View ID |
|-----|-------|------|---------|
| 1 | Home | House icon | `view-dashboard` |
| 2 | Food | Coffee cup icon | `view-nutrition` |
| 3 | Train | Dumbbell/barbell icon | `view-workouts` |
| 4 | Plan | Document icon | `view-plan` |
| 5 | Race | Flag icon | `view-races` |
| 6 | Coach | Book icon | `view-coach` |
| 7 | Sleep | Moon icon | `view-sleep` |
| 8 | Data | Bar chart icon | `view-analytics` |

### Bottom Nav Design
- Fixed to bottom of screen, full width, ~58px height
- Frosted glass / glassmorphism effect (dark semi-transparent with backdrop blur)
- Active tab: green accent color with a small green dot indicator below the icon
- Inactive tabs: muted gray
- Each item: icon (20px) + label (7px monospace uppercase) stacked vertically
- Horizontally scrollable on very narrow screens (hide scrollbar)

### Top Header Bar
- Sticky at top, frosted glass dark background with blur
- Left: App logo SVG (20px) + "VIRA" brand text (monospace, green accent, letter-spacing)
- Right: Theme toggle button (moon/sun icon)
- Below: Current phase display (condensed font, bold, uppercase)

---

## 📋 TAB 1: HOME (Dashboard)

This is the landing screen. Shows today's summary at a glance.

### Section 1: Nutrition Summary Card
- Card with title "Nutrition Summary"
- 4 circular macro indicators in a horizontal row:
  - **Calories** (Kcal) — accent colored border
  - **Protein** (g) — blue/info colored border
  - **Carbs** (g) — green accent border
  - **Fats** (g) — orange border
- Each circle shows: large number value on top, small label below
- Style: circular containers with colored borders, dark fill, centered text

### Section 2: Water Intake Card
- Card title: "Water Intake (250ml glasses)"
- Top-right: trash/reset button (small icon button)
- Date picker row: ◀ [date input] ▶ navigation
- Label showing which date is being edited (if not today, show in water-blue color)
- **Large centered counter**: minus button (–) | BIG number + "(X.XX L)" subtitle | plus button (+)
  - The number is HUGE (48px+, condensed bold, water-blue color)
  - Perfectly centered with flexbox
  - +/- buttons are circular icon buttons

### Section 3: Today's Prescribed Workout Card
- Card title: "Today's Prescribed Workout"
- Shows the workout description for today based on the training plan
- "Mark Completed" primary button at bottom
- Hidden date selector row that appears when marking (for logging a different day)

---

## 📋 TAB 2: FOOD (Nutrition Log)

### Date Picker
- Row with date input and ◀ ▶ navigation buttons
- Label showing "Logging for: [date]" when not today

### Add Food Section (Card)
- Title: "Add Food"
- Search box: text input + "Search" button side by side
- Below search: Recent foods displayed as small pill/chip buttons (rounded, small text, clickable)
- Two action buttons side by side:
  - "+ Create Custom Food" (accent outline)
  - "My Saved Foods" (info/blue outline)
- Search results area: list of result items, each showing food name (bold) + macros summary (mono small text)

### Today's Log Section
- Title: "Today's Log" (changes to show selected date)
- List of logged food items, each row:
  - Left: food name (bold) + serving info (mono small text)
  - Right: calorie count (large condensed number) + edit/delete icon buttons

### Nutrition History Card (Insight-style)
- Title: "Nutrition History"
- **Date strip**: horizontal scrollable 7-day strip with ◀ ▶ nav
  - Each day shows: 3-letter day name + date number
  - Active day: green accent pill highlight
  - Days with data: brighter text
- **Stacked bar chart** (Chart.js canvas): shows protein/carbs/fats breakdown per day
  - Use green gradient for primary, blue for protein, orange for fats
  - Dark chart background, subtle grid lines
- **Day detail panel**: shows selected day's macro breakdown with colored dots
- **Week summary bar**: "Weekly Avg: XXXX kcal/day" in an accent-tinted panel

### Water History Card (Insight-style)
- Same layout pattern as Nutrition History
- Date strip + bar chart (water-blue gradient bars) + detail panel + daily average

---

## 📋 TAB 3: TRAIN (Training Plan)

### Phase Selector
- Card with title "Phase Schedule"
- Dropdown/select for choosing phase:
  - Phase 1: Foundation (4 months)
  - Phase 2: Build (6 months)
  - Phase 3: Develop (8 months)
  - Phase 4: Half Ironman (6 months)
  - Phase 5: Full Ironman (6 months)
- Below: list of daily workouts for the selected phase
  - Each day card shows: day label (monospace, accent) | workout type (bold) | description

### Exercise Tutorials Card
- Title: "Exercise Tutorials"
- Grid of YouTube link items, each is:
  - A clickable row/card with ▶ red circle icon + exercise name
  - Links to YouTube videos (external)
  - 18 exercise tutorials total (squats, deadlifts, swimming, running, cycling, etc.)

---

## 📋 TAB 4: PLAN (Roadmap + Daily Schedule)

### Sub-tabs
Two pill/tab buttons at top: **"Roadmap"** | **"Daily Schedule"**

### Roadmap Sub-tab
**Header**: "5-Phase Overview" tag + "THE 2.5 YEAR ROADMAP" large title

**Alert boxes** (3 total):
- Success alert: "Yes — a full Ironman in 2.5 years is achievable..."
- Default alert: "Coach's Philosophy: You're not training for an Ironman yet..."
- After phase grid: Info alert with plan start date details

**5 Phase Cards** in a responsive grid:

> ⚠️ **IMPORTANT CHANGE**: Phase durations must be shown as **number of months** (NOT calendar date ranges). Format: "X months" instead of "Apr 2026 → Jul 2026". This makes the plan timeless and reusable.

| Phase | Name | Duration | Key Targets |
|-------|------|----------|-------------|
| 1 | Foundation | 4 months | Run 5km Zone 2, Swim 500m, Cycle 30km, Squat/DL form |
| 2 | Build | 6 months | Run 10km, Cycle 60km, Swim 1km OW, Sprint Triathlon, Brick workouts |
| 3 | Develop | 8 months | Half Marathon, Cycle 100km, Swim 1.5km OW, Olympic Triathlon |
| 4 | Half Ironman | 6 months | Complete 70.3, Swim 2km/Bike 120km/Run 21km, 10+ hr weeks |
| 5 | Full Ironman | 6 months | Swim 3.8km, Bike 180km, Run 42.2km, Cross the finish line |

Each phase card:
- Large watermark phase number in background (very dim)
- Phase name in green accent, bold, uppercase
- Duration line in monospace: "X months" format
- Description paragraph
- Target items list with → prefix
- Active phase highlighted with green border + "YOU ARE HERE" badge

### Daily Schedule Sub-tab
- Header: "Time Architecture" + "YOUR OPTIMAL DAILY STRUCTURE"
- Warning alert about dawn training window
- **Timeline** with vertical line and dots:
  - 05:00 AM — Wake Up + Activate
  - 05:10 AM — Pre-Workout Fuel
  - 05:25 AM — Dynamic Warm-Up
  - 05:30 AM — Primary Training Block
  - 07:00 AM — Post-Workout Recovery
  - 07:30 AM — Chores + College Prep
  - 10:00 AM — College + Strategic Snacking
  - 06:30 PM — Secondary Block
  - 08:00 PM — Dinner
  - 10:00 PM — Study + Wind Down
  - Each item: time (green mono), title (bold condensed), description paragraph

---

## 📋 TAB 5: RACE (Race Calendar)

**Header**: "Your Competitive Pathway" + "RACE CALENDAR"

### Target Race Progression (6 race cards in grid)
Each card:
- Phase/month label (monospace, muted)
- Race name (large bold)
- Approximate timing (green accent, mono)
- Distance/description text

Races in order:
1. Sprint Triathlon (Phase 2, ~Month 7-8)
2. 5km/10km Road Race (Phase 2 Late, ~Month 9-10)
3. Olympic Triathlon (Phase 3 Mid, ~Month 14-15)
4. Half Marathon (Phase 3 End, ~Month 17-18)
5. **Ironman 70.3** (Phase 4, ~Month 22-23) — highlighted card
6. **FULL IRONMAN** (Phase 5, ~Month 28-30) — highlighted card with accent border

### India-Based Race Options (4 info cards)
- Ironman 70.3 Goa
- Tata Mumbai Triathlon
- Triathlon Federation of India
- IRONMAN Asia Pacific
Each with icon, title, and description

### Budget alert at bottom

---

## 📋 TAB 6: COACH (Coach Notes)

**Header**: "The 1% Advantages" + "COACH NOTES"

**16 tip cards** in a responsive grid. Each card:
- SVG icon (colored)
- Title (green accent, bold, uppercase)
- Body text (secondary color, small)

Topics: Blood Work, Hydration, Sleep Optimization, Mobility, Data Tracking, Swimming Coaching, Cycling Strategy, Mental Endurance, Keep Lifting, First Race Registration, Sunday Meal Prep, Useful Apps, Training in Indian Heat, Student Budget, Training Partner, Race-Smart Reading

Final success alert at bottom

---

## 📋 TAB 7: SLEEP (Sleep Tracker)

### Log Sleep Card
- Date selector: "Logging for: [date input]"
- Two time inputs side by side: Bedtime (default 23:00) + Wake Time (default 06:00)
- Duration display: large purple text "X hr Y min" (auto-calculated)
- Quality rating: 5 star buttons (★), gold when active
- Notes text input (optional)
- "Log Sleep" primary button

### Log a Nap (Collapsible Card)
- Toggle header with "💤 Log a Nap" + chevron
- Expandable body with: date, start time, end time, duration display
- "Log Nap" button (purple accent)

### Sleep History Chart Card
- Title: "Sleep History (Last 7 Days)"
- Bar chart with purple gradient bars showing hours per night

### Sleep Stats Card
- 2x2 grid + 1 full-width card:
  - Avg Nightly Sleep | Avg Bedtime | Avg Wake Time | Best Night | Avg Daily Nap
  - Values in large purple text, labels in small mono text

### Sleep Log History Card
- Scrollable list of logged entries, each showing:
  - Date (bold) + time range (mono small) + quality stars
  - Delete button (trash icon, small)
  - Empty state: moon emoji + "No sleep logged yet"

---

## 📋 TAB 8: DATA (Lifetime Analytics)

### Your Journey Card
- 3-item stat grid:
  - **Days Since Start** (neutral large number)
  - **Days Logged** (blue/info accent)
  - **Current Streak** (green accent, full-width)

### Streaks & Consistency Card
- Progress bars:
  - Logging Rate: bar + percentage
  - Longest Streak: value in days
  - Workout Rate: bar + percentage (different gradient)

### 🆕 DAILY ACTIVITY TRACKER — GitHub-Style Grid
> This is a **NEW feature** to be added. Design a GitHub-style contribution/activity grid.

**Design specification:**
- Title: "Daily Activity" or "Training Consistency"
- Month navigation: ◀ [Month Year] ▶
- **Grid**: 7 columns (Mon–Sat displayed, **Sundays are exempt/hidden or grayed out**)
- Each cell represents one day, with the following color coding:
  - 🟩 **Green** (`#4ADE80` or lime green) = Fully performed / completed
  - 🟨 **Yellow** (`#FACC15` or amber) = Partially done / half effort
  - 🔴 **Red** (`#EF4444`) = Not done / skipped
  - ⬜ **White/Light gray** (`#E5E5E5` or `rgba(255,255,255,0.15)` on dark) = Rest day (user-marked)
  - ⬛ **Dark/Empty** = Future date or no data yet
- **Sundays are automatically exempt** — they should appear as a distinct muted/striped/dimmed cell that cannot be interacted with (or simply not shown in the grid)
- **Legend** below the grid showing what each color means
- Hovering/tapping a cell could show a tooltip with the date and status
- The grid should show the current month by default with navigation to past months
- Visual style: small rounded squares (like GitHub's contribution graph), slight gap between cells

### Activity Heatmap Card (Existing — keep as-is)
- Month navigation ◀ [Month Year] ▶
- 7-column calendar grid showing:
  - No data (empty), Food only (blue), Workout only (orange), Both (green)
- Legend with colored boxes

### Workout Completion Chart Card
- Bar chart showing completed vs missed days
- Stats below: Completion Rate + Current Streak

### Nutrition Trend Card
- Range selector buttons: 7D | 30D | 90D | All
- Line/area chart for calories over time
- Daily averages row: Avg Kcal, Avg Protein, Avg Carbs, Avg Fats

### Macros Breakdown Card
- Stacked bar chart showing protein/carbs/fats breakdown

### Sleep Overview Card
- 3 stat cards (Avg Duration, Avg Bedtime, Avg Wake Time)
- Sleep bar chart
- "View Full Sleep Data →" link button

### Data Management Card
- Title: "📦 Data Management"
- Two buttons: "Export Data" (primary) + "Import Data" (secondary)
- Hidden file input for JSON import

### CSV Logs Card
- Title: "📊 CSV Logs"
- Description text
- Two buttons: "Export CSV" (primary) + "Import CSV" (secondary)
- Hidden file input for CSV import

---

## 🔲 MODALS

### Add Food Modal
- Dark overlay (40% opacity)
- Centered card (90% width, max 400px, 16px border-radius)
- Food name as title (green accent)
- Macro summary subtitle (mono)
- Servings number input
- Meal type dropdown (Breakfast, Lunch, Snack, Dinner, Pre-Workout, Post-Workout)
- Cancel + "Add to Log" buttons

### Edit Food Log Modal
- Same layout as Add Food but with "Save Changes" button

### Create Custom Food Modal
- Scrollable (max-height 85vh)
- Title: "Create Custom Food"
- Fields: Food Name, Brand, Serving Size, Unit
- **Full Nutrition Facts form** styled like a real nutrition label:
  - Calories, Total Fat (with indented sub-fats), Cholesterol, Sodium, Total Carbs (with indented fiber/sugars), Protein
  - Vitamins: D, Calcium, Iron, Potassium, A, C
  - Each row: label on left, number input on right
  - Bold labels for main nutrients, regular for sub-items
  - Horizontal dividers between sections

### My Custom Foods Modal
- Scrollable list of saved custom foods
- Each item: name + macro summary + action buttons (add to log, delete)

---

## 🍞 TOAST NOTIFICATIONS
- Fixed position: top center (below header)
- Pill shape: dark background, white text, monospace font
- Shadow for depth
- Fade in from top with smooth animation
- Auto-dismiss after 2 seconds

---

## 📐 CHART STYLING (Chart.js)

All charts use Chart.js. Style them consistently:
- **Background**: transparent (sits on dark card backgrounds)
- **Grid lines**: very subtle (`rgba(255,255,255,0.05)`)
- **Tick labels**: gray (`#888`), monospace font, small (9-10px)
- **Axis titles**: gray, small
- **Tooltips**: dark background (`#1A1A1A`), accent-colored title, white body, 12px padding, rounded
- **Legend labels**: gray, small
- **Bar charts**: rounded corners (borderRadius: 6), gradient fills
- **Line/area charts**: smooth tension, gradient fill under the line
- **Color scheme**:
  - Calories: green accent gradient
  - Protein: blue (`#0891B2`) gradient
  - Carbs: green (`#4ADE80`) gradient
  - Fats: orange (`#E97A2B`) gradient
  - Water: sky blue (`#0EA5E9`) gradient
  - Sleep: purple (`#8B5CF6`) gradient
  - Workout completed: green, Missed: dim dark

---

## 🔤 TYPOGRAPHY

| Usage | Font | Weight | Size |
|-------|------|--------|------|
| Big numbers, stat values | Barlow Condensed | 900 | 24-48px |
| Card titles, section headers | Barlow Condensed | 700 | 18-28px |
| Body text | Barlow | 300-400 | 13-15px |
| Labels, tags, metadata | Space Mono | 400-700 | 8-11px |
| Brand "VIRA" | Space Mono | 700 | 10px |

Import from Google Fonts:
```
Barlow Condensed: 300, 400, 600, 700, 900
Barlow: 300, 400, 500
Space Mono: 400, 700
```

---

## 📏 SPACING & LAYOUT

- Page padding: 20px
- Card padding: 20px
- Card margin-bottom: 16px
- Card border-radius: 16px
- Card border: 1px solid rgba(255,255,255,0.06)
- Card shadow: very subtle dark shadow
- Button border-radius: 10px
- Icon button size: 40x40px, circular
- Bottom nav height: 58px
- Body padding-bottom: 70px (to account for fixed nav)
- Content max-width: mobile-first (no max-width needed, it's a mobile app)

---

## 🔄 ANIMATIONS

- **View transitions**: fade in + translate up (0.3s ease)
- **Card hover**: subtle border color change to accent
- **Button press**: slight scale down (0.97)
- **Toggle switches**: smooth slide animation (0.3s)
- **Toast**: fade in + translate down from above
- **Charts**: default Chart.js animations
- **Activity grid cells**: subtle scale on hover/tap

---

## 📝 COMPONENT INVENTORY

For reference, here is every UI component type used in the app:

1. **Cards** (`.card`) — main content containers
2. **Primary buttons** (`.btn-primary`) — green accent, full width
3. **Secondary buttons** (`.btn-secondary`) — outline, full width
4. **Danger buttons** (`.btn-danger`) — red outline, auto width
5. **Icon buttons** (`.btn-icon`) — 40px circular
6. **Form inputs** (`.form-input`) — dark fill, border, rounded
7. **Form selects** (`.form-select`) — same style as inputs
8. **Search box** — input + button side by side
9. **Modals** — overlay + centered card
10. **Toggle switches** — iOS-style, green when active
11. **Star rating** — 5 stars for sleep quality
12. **Date strips** — horizontal 7-day scrollable date selector
13. **Range selector** — row of toggle buttons (7D/30D/90D/All)
14. **Phase tabs** — horizontal pill buttons for sub-navigation
15. **Timeline** — vertical line with dots and content blocks
16. **Food log items** — horizontal row with name, cals, action buttons
17. **Recent food chips** — small rounded pills
18. **Workout day cards** — in grid, showing day/type/description
19. **Toast pills** — notification toasts
20. **Alert boxes** — info/warn/success with left border accent
21. **Heatmap grid** — calendar-style colored cell grid
22. **Activity tracker grid** — NEW: GitHub-style daily status grid
23. **YouTube link items** — clickable rows with play icon
24. **Tip cards** — icon + title + body text cards
25. **Race cards** — phase label + race name + date + distance
26. **Phase cards** — big number watermark + title + targets
27. **Sleep log entries** — date + times + quality + delete button
28. **Stat cards** — big number + small label, often in 2x2 grids
29. **Progress bars** — horizontal fill bars with percentage
30. **Streak rows** — label + bar + value horizontal layout

---

## 🔗 SUMMARY OF CHANGES FROM CURRENT DESIGN

1. **Theme**: Change from light white/gray/blue theme → **dark black/green theme**
2. **Accent color**: Change from blue (`#2563eb`) → **neon/lime green** (`#AAFF00` to `#CCFF00`)
3. **Phase durations**: Change from calendar date ranges ("Apr 2026 → Jul 2026") → **relative month counts** ("4 months")
4. **NEW: Daily Activity Tracker**: GitHub-style grid with green/yellow/red/white cells, Sundays exempt
5. **Visual style**: Inspired by attached fitness app screenshots (dark immersive, neon accents, gradient charts, glassmorphism nav)
6. **Everything else stays the same**: All features, all tabs, all data structures, all interactions

---

*End of prompt. This covers every screen, component, and design decision needed to rebuild the Vira UI.*
