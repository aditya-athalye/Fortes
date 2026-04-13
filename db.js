import Dexie from 'dexie';

export const db = new Dexie('ViraApp');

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
