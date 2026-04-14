/*
 * STORAGE: This app uses IndexedDB via the Capacitor WebView's internal storage partition.
 * This is app-internal storage — it does NOT require READ_EXTERNAL_STORAGE or
 * WRITE_EXTERNAL_STORAGE Android permissions because it never touches the SD card or
 * shared storage. Data persists across app restarts and OTA updates as long as the
 * app is not uninstalled or the user doesn't clear app data in device settings.
 * The Export/Import feature uses Capacitor Filesystem (app-scoped directory) for backups.
 *
 * Capacitor WebView persistence note:
 * Capacitor's Android WebView uses the app's private internal storage partition by default.
 * IndexedDB data is stored at: /data/data/<appId>/app_webview/Default/IndexedDB/
 * This location persists across app restarts, code-push updates, and OTA updates.
 * The ONLY scenarios where data is lost:
 *   1. User uninstalls the app
 *   2. User clears app data in Android Settings
 * Neither Capacitor rebuilds nor APK updates wipe this directory.
 */

import Dexie from 'dexie';

export const db = new Dexie('ViraApp');

// DB_SCHEMA_VERSION tracks the current schema for migration checks
export const DB_SCHEMA_VERSION = 7;

db.version(2).stores({
  // Logging user's daily consumed foods
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings',
  
  // Custom user-added foods
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat',
  
  // Water intake logs
  waterLogs: 'date, glasses',
  
  // Workout consistency and logs
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  
  // Daily goals and metrics
  metricsLogs: 'date, weightRecord, sleepHours',

  // App metadata — tracks install date, lifetime stats
  appMeta: 'key, value'
});

db.version(3).stores({
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings',
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat, fiber, sugar, category',
  waterLogs: 'date, glasses',
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  metricsLogs: 'date, weightRecord, sleepHours',
  appMeta: 'key, value',
  recentFoods: '++id, foodKey, name, lastUsed, useCount'
});

// Version 4: expanded macros, sleep logs, notification settings
db.version(4).stores({
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat, fiber, sugar, category, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  waterLogs: 'date, glasses',
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  metricsLogs: 'date, weightRecord, sleepHours',
  appMeta: 'key, value',
  recentFoods: '++id, foodKey, name, lastUsed, useCount',
  sleepLogs: 'date, bedtime, wakeTime, durationMinutes, quality, notes',
  notificationSettings: 'key, enabled, time, interval, startTime, stopTime'
});

// Version 5: V4.1 — no new stores but bump for schema tracking
db.version(5).stores({
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat, fiber, sugar, category, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  waterLogs: 'date, glasses',
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  metricsLogs: 'date, weightRecord, sleepHours',
  appMeta: 'key, value',
  recentFoods: '++id, foodKey, name, lastUsed, useCount',
  sleepLogs: 'date, bedtime, wakeTime, durationMinutes, quality, notes',
  notificationSettings: 'key, enabled, time, interval, startTime, stopTime'
});

// Version 6: V4.3 — sleepLogs gets type+id for nap support
db.version(6).stores({
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat, fiber, sugar, category, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  waterLogs: 'date, glasses',
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  metricsLogs: 'date, weightRecord, sleepHours',
  appMeta: 'key, value',
  recentFoods: '++id, foodKey, name, lastUsed, useCount',
  sleepLogs: '++id, date, type, bedtime, wakeTime, durationMinutes, quality, notes',
  notificationSettings: 'key, enabled, time, interval, startTime, stopTime'
}).upgrade(tx => {
  // Migrate existing sleepLogs: they used date as primary key, now uses auto-increment id
  // Add type:'sleep' to all existing entries
  return tx.table('sleepLogs').toCollection().modify(entry => {
    if (!entry.type) entry.type = 'sleep';
  });
});

// Version 7: V5.0 — custom roadmap, custom daily schedules
db.version(7).stores({
  foodLogs: '++id, date, mealType, foodId, name, calories, protein, carbs, fat, servingSize, servings, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  customFoods: '++id, name, brand, servingSize, servingUnit, calories, protein, carbs, fat, fiber, sugar, category, totalFat, saturatedFat, transFat, polyunsaturatedFat, monounsaturatedFat, cholesterol_mg, sodium_mg, totalCarbohydrates, dietaryFibers, sugars, addedSugars, sugarAlcohols, vitaminD_pct, calcium_pct, iron_pct, potassiumMg, vitaminA_pct, vitaminC_pct',
  waterLogs: 'date, glasses',
  workoutLogs: 'date, phaseId, weekId, dayId, isCompleted, comments, rpe',
  metricsLogs: 'date, weightRecord, sleepHours',
  appMeta: 'key, value',
  recentFoods: '++id, foodKey, name, lastUsed, useCount',
  sleepLogs: '++id, date, type, bedtime, wakeTime, durationMinutes, quality, notes',
  notificationSettings: 'key, enabled, time, interval, startTime, stopTime',
  // Custom roadmap: each entry is a phase or standalone plan
  // { id, order, name, duration, description, type:'phase'|'plan' }
  customRoadmap: '++id, order, name, type',
  // Custom training plans within a roadmap item
  // { id, roadmapId, day, type, desc, order }
  customTrainingPlans: '++id, roadmapId, day, order',
  // Custom daily schedules (routines)
  // { id, roadmapId, name, isDefault, entries: [{time, activity}] }
  // if roadmapId is null, it's a global/standalone routine
  customSchedules: '++id, roadmapId, name, date'
});

// Ensure install date is set on first ever launch
export async function ensureInstallDate() {
  const existing = await db.appMeta.get('installDate');
  if (!existing) {
    const today = new Date();
    await db.appMeta.put({ key: 'installDate', value: today.toISOString().split('T')[0] });
  }
}

export async function getInstallDate() {
  const entry = await db.appMeta.get('installDate');
  return entry ? entry.value : new Date().toISOString().split('T')[0];
}

/**
 * restoreCheck — called on every app open.
 * Verifies DB version, runs migrations, logs record counts.
 * Dexie handles schema migrations automatically (never drops stores).
 */
export async function restoreCheck() {
  try {
    // Force the DB open (triggers any pending upgrades)
    await db.open();

    // Count records across all stores
    const counts = {};
    const storeNames = ['foodLogs', 'customFoods', 'waterLogs', 'workoutLogs', 'metricsLogs', 'appMeta', 'recentFoods', 'sleepLogs', 'notificationSettings', 'customRoadmap', 'customTrainingPlans', 'customSchedules'];
    let total = 0;
    for (const name of storeNames) {
      try {
        const c = await db[name].count();
        counts[name] = c;
        total += c;
      } catch (e) {
        counts[name] = 0;
      }
    }

    console.log(`[DB] Restored successfully. Schema v${DB_SCHEMA_VERSION}. Records: ${total}`, counts);
    return { version: DB_SCHEMA_VERSION, total, counts };
  } catch (e) {
    console.error('[DB] Restore check failed:', e);
    return null;
  }
}

/**
 * Export all IndexedDB stores to a JSON object.
 * Used by the Export Data feature in the DATA tab.
 */
export async function exportAllData() {
  const data = {
    version: DB_SCHEMA_VERSION,
    timestamp: new Date().toISOString(),
    foodLogs: await db.foodLogs.toArray(),
    customFoods: await db.customFoods.toArray(),
    waterLogs: await db.waterLogs.toArray(),
    workoutLogs: await db.workoutLogs.toArray(),
    metricsLogs: await db.metricsLogs.toArray(),
    appMeta: await db.appMeta.toArray(),
    recentFoods: await db.recentFoods.toArray(),
    sleepLogs: await db.sleepLogs.toArray(),
    notificationSettings: await db.notificationSettings.toArray(),
    customRoadmap: await db.customRoadmap.toArray(),
    customTrainingPlans: await db.customTrainingPlans.toArray(),
    customSchedules: await db.customSchedules.toArray(),
  };
  return data;
}

/**
 * Import data from a JSON backup, restoring all stores.
 * Clears existing data first (full restore).
 */
export async function importAllData(backup) {
  if (!backup || typeof backup !== 'object') throw new Error('Invalid backup data');

  // Clear all stores first
  await db.foodLogs.clear();
  await db.customFoods.clear();
  await db.waterLogs.clear();
  await db.workoutLogs.clear();
  await db.metricsLogs.clear();
  await db.appMeta.clear();
  await db.recentFoods.clear();
  await db.sleepLogs.clear();
  await db.notificationSettings.clear();
  await db.customRoadmap.clear();
  await db.customTrainingPlans.clear();
  await db.customSchedules.clear();

  // Restore each store
  if (backup.foodLogs?.length) await db.foodLogs.bulkAdd(backup.foodLogs.map(l => { delete l.id; return l; }));
  if (backup.customFoods?.length) await db.customFoods.bulkAdd(backup.customFoods.map(f => { delete f.id; return f; }));
  if (backup.waterLogs?.length) await db.waterLogs.bulkPut(backup.waterLogs);
  if (backup.workoutLogs?.length) await db.workoutLogs.bulkPut(backup.workoutLogs);
  if (backup.metricsLogs?.length) await db.metricsLogs.bulkPut(backup.metricsLogs);
  if (backup.appMeta?.length) await db.appMeta.bulkPut(backup.appMeta);
  if (backup.recentFoods?.length) await db.recentFoods.bulkAdd(backup.recentFoods.map(r => { delete r.id; return r; }));
  if (backup.sleepLogs?.length) await db.sleepLogs.bulkPut(backup.sleepLogs);
  if (backup.customRoadmap?.length) await db.customRoadmap.bulkAdd(backup.customRoadmap.map(r => { delete r.id; return r; }));
  if (backup.customTrainingPlans?.length) await db.customTrainingPlans.bulkAdd(backup.customTrainingPlans.map(p => { delete p.id; return p; }));
  if (backup.customSchedules?.length) await db.customSchedules.bulkAdd(backup.customSchedules.map(s => { delete s.id; return s; }));
  if (backup.notificationSettings?.length) await db.notificationSettings.bulkPut(backup.notificationSettings);

  const total = await Promise.all([
    db.foodLogs.count(), db.customFoods.count(), db.waterLogs.count(),
    db.workoutLogs.count(), db.sleepLogs.count()
  ]);
  const totalRecords = total.reduce((a, b) => a + b, 0);
  console.log(`[DB] Import complete. ${totalRecords} records restored from backup dated ${backup.timestamp}`);
  return totalRecords;
}
