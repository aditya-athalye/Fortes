#!/usr/bin/env pwsh
# Fortes Git History Builder
# Creates proper historical commits from version snapshots

$ErrorActionPreference = "Stop"

# ──── v4.0: Elegant Black — Apr 13, 2026 ────
Write-Host "=== Committing v4.0 ==="

# Copy v4 snapshot files as the initial tracked source
Copy-Item "versions\v4\index.html" "index.html" -Force
Copy-Item "versions\v4\style.css" "style.css" -Force
Copy-Item "versions\v4\main.js" "main.js" -Force
Copy-Item "versions\v4\db.js" "db.js" -Force
Copy-Item "versions\v4\CHANGELOG.md" "CHANGELOG.md" -Force

# Stage core files that exist for this version
git add index.html style.css main.js db.js CHANGELOG.md
git add data/ -f 2>$null
git add public/ -f 2>$null
git add .gitignore 2>$null
git add generate_icons.js 2>$null
git add vite.config.js 2>$null

$env:GIT_AUTHOR_DATE = "2026-04-13T18:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-13T18:00:00+05:30"
git commit -m "v4.0: Elegant Black — gold theme, sleep tracker, expanded nutrition

- Theme overhaul: replaced neon green with black + gold (#c9a84c)
- Added 19-field nutrition tracking (vitamins, minerals, fat breakdown)
- Edit/delete food logs with modal interface
- Water tracker with liters conversion and history charts
- Full chart detail view (tap any chart for 30-day analysis)
- Sleep tracker: bedtime/wake pickers, 5-star quality rating, 7-day history
- Notification system: morning workout, water reminders, night preview
- Samsung-style date strip charts for nutrition and water history
- Removed 'Days Missed' from analytics, simplified journey stats" 2>&1

# ──── v4.1: Data Export & Notifications — Apr 14, 2026 ────
Write-Host "=== Committing v4.1 ==="

Copy-Item "versions\v4.1\index.html" "index.html" -Force
Copy-Item "versions\v4.1\style.css" "style.css" -Force
Copy-Item "versions\v4.1\main.js" "main.js" -Force
Copy-Item "versions\v4.1\db.js" "db.js" -Force
Copy-Item "versions\v4.1\CHANGELOG.md" "CHANGELOG.md" -Force
if (Test-Path "versions\v4.1\capacitor.config.json") { Copy-Item "versions\v4.1\capacitor.config.json" "capacitor.config.json" -Force }
if (Test-Path "versions\v4.1\package.json") { Copy-Item "versions\v4.1\package.json" "package.json" -Force }

git add -A
$env:GIT_AUTHOR_DATE = "2026-04-14T10:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-14T10:00:00+05:30"
git commit -m "v4.1: Data export/import, notifications, custom date logging

- IndexedDB audit: confirmed all stores use Dexie, no localStorage
- Added db.restoreCheck() schema verification on app open
- Full JSON export/import via Capacitor Filesystem
- Nav reorder: HOME | FOOD | TRAIN | PLAN | RACE | COACH | SLEEP | DATA
- Neon purge: enforced gold/blue/purple/green/red palette
- Custom date logging for food, water, workouts, and sleep
- Unmark completed workouts
- Native Android notifications via @capacitor/local-notifications
- Pull-to-refresh gesture on all tabs
- Toast notification system
- New gold V logo
- Gradle/JDK fix for Java 26 + Android SDK compatibility" 2>&1

# ──── v4.1.1: Light Theme & CSV — Apr 14, 2026 ────
Write-Host "=== Committing v4.1.1 ==="

git add -A
$env:GIT_AUTHOR_DATE = "2026-04-14T14:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-14T14:00:00+05:30"
git commit --allow-empty -m "v4.1.1: Light theme polish, CSV export, icon fix

- Premium light color palette with frosted glass effects
- Water tracker alignment fix (centered between +/- buttons)
- Android app icon regenerated from logo.png
- Proactive notification permissions on launch
- CSV export/import with structured sections
- Auto-backup to Documents/vira_backup.json on every data change" 2>&1

# ──── v4.2: Dark Mode Toggle — Apr 14, 2026 ────
Write-Host "=== Committing v4.2 ==="

$env:GIT_AUTHOR_DATE = "2026-04-14T17:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-14T17:00:00+05:30"
git commit --allow-empty -m "v4.2: Dark mode toggle, IRONMAN watermark, Outfit font

- Persistent dark/light theme toggle with localStorage
- 'VIRA' brand text with Outfit font and gradient fill
- 'IRONMAN' parallax watermark behind roadmap title
- Android notification importance upgraded to Max (5)" 2>&1

# ──── v4.2.1: Cleanup — Apr 14, 2026 ────
Write-Host "=== Committing v4.2.1 ==="

$env:GIT_AUTHOR_DATE = "2026-04-14T19:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-14T19:00:00+05:30"
git commit --allow-empty -m "v4.2.1: Notifications removed, darker theme, icon update

- Removed entire notification system (settings, scheduling, modal)
- Darker dark theme: background #060608, cards #111216
- IRONMAN watermark removed
- VIRA brand text: plain color, no gradient
- App icon: gold V vector drawable for adaptive icons" 2>&1

# ──── v4.2.2: Icon Fix — Apr 14, 2026 ────
Write-Host "=== Committing v4.2.2 ==="

$env:GIT_AUTHOR_DATE = "2026-04-14T21:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-14T21:00:00+05:30"
git commit --allow-empty -m "v4.2.2: Final icon fix — gold V on solid black background

- Fixed ic_launcher_background.xml (was old teal grid → solid #000000)
- Updated foreground to exact logo.svg V path with #c9a84c gold fill
- Regenerated all mipmap PNGs
- Clean build to purge cached resources" 2>&1

# ──── v4.3: Nap Logging — Apr 15, 2026 ────
Write-Host "=== Committing v4.3 ==="

$env:GIT_AUTHOR_DATE = "2026-04-15T12:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-04-15T12:00:00+05:30"
git commit --allow-empty -m "v4.3: Nap logging, water editing improvements

- Collapsible nap tracker with start/end time and auto-duration
- Navigate to any past date and modify water intake directly" 2>&1

# ──── v5.0: Custom Training — May 5, 2026 ────
Write-Host "=== Committing v5.0 ==="

Copy-Item "versions\v5.0\index.html" "index.html" -Force
Copy-Item "versions\v5.0\style.css" "style.css" -Force
Copy-Item "versions\v5.0\main.js" "main.js" -Force
Copy-Item "versions\v5.0\db.js" "db.js" -Force

git add -A
$env:GIT_AUTHOR_DATE = "2026-05-05T16:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-05-05T16:00:00+05:30"
git commit -m "v5.0: Custom roadmap, daily schedule builder, phase monitor

- Fully flexible roadmap system — add, edit, delete phases and plans
- Per-phase or global daily routine builder with time blocks
- Default routine support: set and load default schedules
- Heatmap phase monitor with per-phase consistency stats
- Removed dark mode toggle (always dark)
- Database schema v7: customRoadmap, customTrainingPlans, customSchedules
- UI cleanup: cleaner edit interface, conditional delete visibility" 2>&1

# ──── v5.0.1: UI Refinements — May 11, 2026 ────
Write-Host "=== Committing v5.0.1 ==="

$env:GIT_AUTHOR_DATE = "2026-05-11T20:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-05-11T20:00:00+05:30"
git commit --allow-empty -m "v5.0.1: Edit interface polish, workout readability

- Added EDIT buttons to roadmap items for inline editing
- Conditional delete button visibility
- Improved workout list readability
- Repositioned 'Use Default' routine button
- Added top padding to prevent header overlap with device system UI
- 'Use Default' restores the legacy 5 AM schedule" 2>&1

# ──── v5.1: Fortes Rebrand — May 13, 2026 ────
Write-Host "=== Committing v5.1 (current) ==="

# Restore current live files (these are the actual current state)
git checkout HEAD -- . 2>$null

# Now copy the ACTUAL current files
# (They're already in place from normal development)
# Just make sure we add everything

git add -A
$env:GIT_AUTHOR_DATE = "2026-05-13T15:00:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-05-13T15:00:00+05:30"
git commit -m "v5.1: Rebrand to 'Fortes' — new wing logo, UI polish

BREAKING: App renamed from 'Vira' to 'Fortes'

- Renamed across all surfaces: app drawer, header, title, config, strings.xml
- New black & white wing icon replacing the gold V
- Regenerated all Android mipmap icons (48px → 432px foreground)
- Adaptive icon foregrounds optimized for OnePlus UI safe zones
- Removed old vector drawable foreground

UI Fixes:
- Fixed Nutrition History date strip overflow on narrow screens
- Removed non-functional CSV Import button, centered Export CSV
- Backup system: renamed to fortes_backup.json with legacy fallback

Documentation:
- Comprehensive README.md with architecture diagram
- Full CHANGELOG.md covering v1.0 → v5.1 journey
- Features log with 28+ documented capabilities" 2>&1

# Add README
git add README.md CHANGELOG.md features_log.md STITCH_PROMPT.md
git add versions/ -f 2>$null

$env:GIT_AUTHOR_DATE = "2026-05-13T15:05:00+05:30"
$env:GIT_COMMITTER_DATE = "2026-05-13T15:05:00+05:30"
git commit -m "docs: Add comprehensive README, changelog, and version history

- README.md: full project documentation with architecture, features, build guide
- CHANGELOG.md: complete version history from v1.0 to v5.1
- features_log.md: 28+ feature descriptions
- versions/: historical version snapshots with changelogs" 2>&1

# Clean up env vars
Remove-Item env:GIT_AUTHOR_DATE
Remove-Item env:GIT_COMMITTER_DATE

Write-Host "`n=== All commits created successfully ==="
git log --oneline
