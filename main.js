import { db, ensureInstallDate, getInstallDate, restoreCheck, exportAllData, importAllData } from './db.js';
import DOMPurify from 'dompurify';
import Chart from 'chart.js/auto';
import FoodDb from './data/food_db.json';
import PhasesDb from './data/phases_db.json';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

// ─── Toast System ───
function showToast(message, duration = 2000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast-pill';
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ─── External Backup System ───
const BACKUP_FILE = 'fortes_backup.json';
const LEGACY_BACKUP_FILE = 'vira_backup.json';

async function backupAllData() {
    try {
        const data = await exportAllData();
        await Filesystem.writeFile({
            path: BACKUP_FILE,
            data: JSON.stringify(data),
            directory: Directory.Documents,
            encoding: Encoding.UTF8
        });
        console.log('[Fortes] Backup saved to Documents/' + BACKUP_FILE);
    } catch (e) {
        console.warn('[Fortes] Backup failed:', e.message);
    }
}

async function restoreFromBackup() {
    try {
        const existingLogs = await db.foodLogs.count();
        const existingWater = await db.waterLogs.count();
        if (existingLogs > 0 || existingWater > 0) {
            console.log('[Fortes] DB has data, skipping restore');
            return false;
        }

        let result;
        try {
            result = await Filesystem.readFile({
                path: BACKUP_FILE,
                directory: Directory.Documents,
                encoding: Encoding.UTF8
            });
        } catch (_) {
            result = await Filesystem.readFile({
                path: LEGACY_BACKUP_FILE,
                directory: Directory.Documents,
                encoding: Encoding.UTF8
            });
        }

        const backup = JSON.parse(result.data);
        console.log('[Fortes] Restoring backup from', backup.timestamp);
        await importAllData(backup);
        console.log('[Fortes] Restore complete!');
        return true;
    } catch (e) {
        console.log('[Fortes] No backup found or restore failed:', e.message);
        return false;
    }
}

// ─── Helpers ───
const getToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const daysBetween = (a, b) => Math.floor((new Date(b) - new Date(a)) / 86400000);

const getAllDatesBetween = (start, end) => {
    const dates = [];
    const cur = new Date(start);
    const last = new Date(end);
    while (cur <= last) {
        dates.push(fmtDate(cur));
        cur.setDate(cur.getDate() + 1);
    }
    return dates;
};

const fmtDatePretty = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

// ─── Auto Phase Detection ───
const PHASE_SCHEDULE = [
    { name: 'Phase 1: Foundation', months: [0, 1, 2, 3] },
    { name: 'Phase 2: Build', months: [4, 5, 6, 7, 8, 9] },
    { name: 'Phase 3: Develop', months: [10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Phase 4: Half Ironman', months: [18, 19, 20, 21, 22, 23] },
    { name: 'Phase 5: Full Ironman', months: [24, 25, 26, 27, 28, 29] },
];

async function updatePhaseDisplay() {
    const installDate = await getInstallDate();
    const today = getToday();
    const monthsSinceInstall = Math.floor(daysBetween(installDate, today) / 30);
    
    let currentPhase = PHASE_SCHEDULE[0].name;
    for (const phase of PHASE_SCHEDULE) {
        if (phase.months.includes(monthsSinceInstall)) {
            currentPhase = phase.name;
            break;
        }
    }
    if (monthsSinceInstall > 29) currentPhase = 'Phase 5: Full Ironman';
    
    document.getElementById('headerPhaseDisplay').textContent = currentPhase;
}

// ─── Dashboard ───
async function initDashboard() {
    const today = getToday();
    document.getElementById('dateDisplay').textContent = new Date().toDateString();

    const logs = await db.foodLogs.where('date').equals(today).toArray();
    let totalCals = 0, totalPro = 0, totalCarbs = 0, totalFat = 0;
    logs.forEach(log => {
        totalCals += (log.calories * log.servings);
        totalPro += (log.protein * log.servings);
        totalCarbs += (log.carbs * log.servings);
        totalFat += (log.fat * log.servings);
    });

    document.getElementById('macroCals').textContent = Math.round(totalCals);
    document.getElementById('macroPro').textContent = Math.round(totalPro) + 'g';
    document.getElementById('macroCarbs').textContent = Math.round(totalCarbs) + 'g';
    document.getElementById('macroFats').textContent = Math.round(totalFat) + 'g';

    const waterEntry = await db.waterLogs.get(today);
    const glasses = waterEntry ? waterEntry.glasses : 0;
    document.getElementById('waterCount').textContent = glasses;
    document.getElementById('waterLiters').textContent = `(${(glasses * 0.25).toFixed(2)} L)`;

    const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date());
    const phase1Workouts = PhasesDb[0].workouts;
    const todayWorkout = phase1Workouts.find(w => w.day === dayName);
    if (todayWorkout) {
        document.getElementById('todayWorkoutCard').innerHTML = `<strong>${DOMPurify.sanitize(todayWorkout.type)}:</strong> ${DOMPurify.sanitize(todayWorkout.desc)}`;
    } else {
        document.getElementById('todayWorkoutCard').innerHTML = `<div class="empty-state-inline">Rest day — no workout scheduled.</div>`;
    }

    // Update workout complete button state
    await updateWorkoutButton();
    
    // Check notification badge for TRAIN tab
    checkWorkoutBadge();
}

// ─── Workout Badge ───
async function checkWorkoutBadge() {
    // badge removed
}

// ─── Workout Complete Button (with unmark + custom date) ───
async function updateWorkoutButton() {
    const today = getToday();
    const existing = await db.workoutLogs.get(today);
    const btn = document.getElementById('btnCompleteWorkout');
    const dateRow = document.getElementById('workoutDateRow');
    
    if (existing && existing.isCompleted) {
        btn.textContent = '✓ Completed — Tap to Unmark';
        btn.style.background = 'var(--success)';
        btn.style.color = '#000';
        dateRow.style.display = 'none';
    } else {
        btn.textContent = 'Mark Completed';
        btn.style.background = '';
        btn.style.color = '';
        dateRow.style.display = 'block';
        document.getElementById('workoutLogDate').value = today;
    }
}

// ─── Water ───
let currentWaterDate = getToday();

async function loadWaterForDate(dateStr) {
    const entry = await db.waterLogs.get(dateStr);
    const glasses = entry ? entry.glasses : 0;
    document.getElementById('waterCount').textContent = glasses;
    document.getElementById('waterLiters').textContent = `(${(glasses * 0.25).toFixed(2)} L)`;
    const isToday = dateStr === getToday();
    const label = document.getElementById('waterEditingLabel');
    if (isToday) {
        label.textContent = '';
        label.style.display = 'none';
    } else {
        label.textContent = `Editing: ${fmtDatePretty(dateStr)}`;
        label.style.display = 'block';
    }
}

async function initWaterHandlers() {
    const today = getToday();
    currentWaterDate = today;
    const datePicker = document.getElementById('waterDatePicker');
    datePicker.value = today;
    datePicker.max = today;

    const updateWater = async (inc) => {
        let entry = await db.waterLogs.get(currentWaterDate);
        let n = (entry ? entry.glasses : 0) + inc;
        if (n < 0) n = 0;
        await db.waterLogs.put({ date: currentWaterDate, glasses: n });
        document.getElementById('waterCount').textContent = n;
        document.getElementById('waterLiters').textContent = `(${(n * 0.25).toFixed(2)} L)`;
        showToast('Water updated');
        loadWaterHistory();
        backupAllData();
    };
    document.getElementById('btnAddWater').addEventListener('click', () => updateWater(1));
    document.getElementById('btnRemoveWater').addEventListener('click', () => updateWater(-1));

    datePicker.addEventListener('change', (e) => {
        currentWaterDate = e.target.value;
        loadWaterForDate(currentWaterDate);
    });

    document.getElementById('btnWaterDatePrev').addEventListener('click', () => {
        const d = new Date(currentWaterDate);
        d.setDate(d.getDate() - 1);
        currentWaterDate = fmtDate(d);
        datePicker.value = currentWaterDate;
        loadWaterForDate(currentWaterDate);
    });

    document.getElementById('btnWaterDateNext').addEventListener('click', () => {
        const d = new Date(currentWaterDate);
        d.setDate(d.getDate() + 1);
        if (fmtDate(d) > getToday()) return;
        currentWaterDate = fmtDate(d);
        datePicker.value = currentWaterDate;
        loadWaterForDate(currentWaterDate);
    });

    // Water reset button
    document.getElementById('btnResetWater').addEventListener('click', async () => {
        const label = currentWaterDate === getToday() ? 'today' : fmtDatePretty(currentWaterDate);
        if (confirm(`Reset water intake for ${label} to 0?`)) {
            await db.waterLogs.put({ date: currentWaterDate, glasses: 0 });
            document.getElementById('waterCount').textContent = 0;
            document.getElementById('waterLiters').textContent = '(0.00 L)';
            showToast('Water reset');
            loadWaterHistory();
            backupAllData();
        }
    });
}

// ─── Water History (insight-Style) ───
let waterChartInstance = null;
let waterWeekOffset = 0;

async function loadWaterHistory() {
    const allWater = await db.waterLogs.toArray();
    const today = getToday();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - (waterWeekOffset * 7));
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);
    const dayNames = ['S','M','T','W','T','F','S'];
    const dates = [];
    const labels = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        dates.push(fmtDate(d));
        labels.push(dayNames[d.getDay()]);
    }
    const waterByDate = {};
    allWater.forEach(w => { waterByDate[w.date] = w.glasses; });
    const waterDataLiters = dates.map(d => (waterByDate[d] || 0) * 0.25);
    const stripContainer = document.getElementById('waterStripDates');
    stripContainer.innerHTML = '';
    let weekTotalLiters = 0, weekDays = 0;
    dates.forEach((dateStr, idx) => {
        const d = new Date(dateStr);
        const glasses = waterByDate[dateStr] || 0;
        const liters = glasses * 0.25;
        if (glasses > 0) { weekTotalLiters += liters; weekDays++; }
        const item = document.createElement('div');
        item.className = `strip-date-item${dateStr === today ? ' active' : ''}${glasses > 0 ? ' has-data' : ''}`;
        item.innerHTML = `<span class="strip-day">${dayNames[d.getDay()]}</span><span class="strip-num">${d.getDate()}</span>`;
        item.addEventListener('click', () => {
            document.getElementById('waterDetailDate').textContent = dateStr === today ? 'Today' : d.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' });
            document.getElementById('waterDetailGlasses').textContent = glasses > 0 ? `${glasses} glasses (${liters.toFixed(2)} L)` : '—';
            stripContainer.querySelectorAll('.strip-date-item').forEach(s => s.classList.remove('active'));
            item.classList.add('active');
        });
        stripContainer.appendChild(item);
    });
    const todayGlasses = waterByDate[today] || 0;
    document.getElementById('waterDetailDate').textContent = 'Today';
    document.getElementById('waterDetailGlasses').textContent = todayGlasses > 0 ? `${todayGlasses} glasses (${(todayGlasses * 0.25).toFixed(2)} L)` : '—';
    document.getElementById('waterWeekAvg').textContent = weekDays > 0 ? (weekTotalLiters / weekDays).toFixed(2) : '0.00';
    if (waterChartInstance) waterChartInstance.destroy();
    waterChartInstance = new Chart(document.getElementById('waterHistoryChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Liters',
                data: waterDataLiters,
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                    gradient.addColorStop(0, 'rgba(59,130,246,0.8)');
                    gradient.addColorStop(1, 'rgba(59,130,246,0.15)');
                    return gradient;
                },
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: 0.55,
                categoryPercentage: 0.8
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: true, labels: { color: '#888888', font: { size: 10 } } }, tooltip: { backgroundColor: '#1c1c1e', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleColor: '#3b82f6', bodyColor: '#fff', padding: 12 } },
            scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Liters', color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } } },
                x: { grid: { display: false }, ticks: { color: '#888888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
            }
        }
    });
}

function initWaterHistoryNav() {
    document.getElementById('waterStripPrev').addEventListener('click', () => { waterWeekOffset++; loadWaterHistory(); });
    document.getElementById('waterStripNext').addEventListener('click', () => { if (waterWeekOffset > 0) { waterWeekOffset--; loadWaterHistory(); } });
}

// ─── Recent Foods ───
async function trackRecentFood(food) {
    const foodKey = food.id ? `custom_${food.id}` : `db_${food.name}`;
    const existing = await db.recentFoods.where('foodKey').equals(foodKey).first();
    if (existing) {
        await db.recentFoods.update(existing.id, { lastUsed: Date.now(), useCount: existing.useCount + 1 });
    } else {
        await db.recentFoods.add({ foodKey, name: food.name, lastUsed: Date.now(), useCount: 1 });
    }
}

async function loadRecentFoods() {
    const recents = await db.recentFoods.orderBy('lastUsed').reverse().limit(8).toArray();
    const container = document.getElementById('recentFoodsList');
    container.innerHTML = '';
    if (recents.length === 0) return;
    
    recents.forEach(r => {
        const chip = document.createElement('span');
        chip.className = 'recent-food-chip';
        chip.textContent = r.name;
        chip.addEventListener('click', () => {
            document.getElementById('foodSearch').value = r.name;
            document.getElementById('btnSearch').click();
        });
        container.appendChild(chip);
    });
}

// ─── Nutrition (Food Logger) ───
let currentFoodAdding = null;
let currentFoodLogDate = getToday();
let editingFoodLogId = null;

function renderFoodSearch() {
    document.getElementById('btnSearch').addEventListener('click', async () => {
        const query = DOMPurify.sanitize(document.getElementById('foodSearch').value.toLowerCase());
        if (!query || query.length < 2) {
            document.getElementById('searchResults').innerHTML = '<div style="color:#666; font-size:13px; margin-top:8px;">Type at least 2 characters to search</div>';
            return;
        }
        const staticResults = FoodDb.filter(f => f.name.toLowerCase().includes(query)).slice(0, 50);
        
        const customResults = await db.customFoods.toArray();
        const customFiltered = customResults.filter(f => f.name.toLowerCase().includes(query));
        
        const allResults = [...customFiltered, ...staticResults];
        
        const container = document.getElementById('searchResults');
        container.innerHTML = '';
        if (allResults.length === 0) {
            container.innerHTML = '<div class="empty-state-inline"><div class="empty-icon">🔍</div><div class="empty-text">No foods found. Try adding a custom food!</div></div>';
        }
        allResults.forEach(food => {
            const el = document.createElement('div');
            el.className = 'result-item';
            const isCustom = food.id && typeof food.id === 'number';
            const badge = isCustom ? '<span style="font-size:10px; color:var(--accent); border:1px solid var(--accent); padding:2px 4px; border-radius:3px; margin-left:6px;">Custom</span>' : '';
            const cat = food.category ? `<span style="font-size:9px; color:var(--text-muted); margin-left:6px;">${food.category}</span>` : '';
            el.innerHTML = `<div class="result-name">${DOMPurify.sanitize(food.name)}${badge}${cat}</div><div class="result-macros">${food.servingSize}${food.servingUnit || 'g'} | ${food.calories} kcal | P:${food.protein}g | C:${food.carbs}g | F:${food.fat}g</div>`;
            el.addEventListener('click', () => {
                currentFoodAdding = food;
                document.getElementById('modalFoodName').textContent = food.name;
                document.getElementById('modalFoodMacros').textContent = `Per ${food.servingSize}${food.servingUnit || 'g'} - ${food.calories}kcal | P:${food.protein}g C:${food.carbs}g F:${food.fat}g`;
                document.getElementById('foodModal').classList.add('active');
            });
            container.appendChild(el);
        });
    });

    document.getElementById('foodSearch').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') document.getElementById('btnSearch').click();
    });
}

// ─── Custom Food Modal Handlers ───
document.getElementById('btnOpenCustomFood').addEventListener('click', () => {
    document.getElementById('customFoodModal').classList.add('active');
});

document.getElementById('btnCancelCustomFood').addEventListener('click', () => {
    document.getElementById('customFoodModal').classList.remove('active');
});

document.getElementById('btnSaveCustomFood').addEventListener('click', async () => {
    const name = DOMPurify.sanitize(document.getElementById('customFoodName').value);
    if (!name) return alert("Please enter a food name");
    const cal = parseFloat(document.getElementById('customFoodCal').value);
    if (!cal && cal !== 0) return alert("Calories are required");
    
    const newFood = {
        name: name,
        brand: DOMPurify.sanitize(document.getElementById('customFoodBrand').value) || '',
        servingSize: parseFloat(document.getElementById('customFoodServingSize').value) || 100,
        servingUnit: DOMPurify.sanitize(document.getElementById('customFoodServingUnit').value) || 'g',
        calories: cal,
        protein: parseFloat(document.getElementById('customFoodPro').value) || 0,
        carbs: parseFloat(document.getElementById('customFoodTotalCarbs').value) || 0,
        fat: parseFloat(document.getElementById('customFoodTotalFat').value) || 0,
        fiber: parseFloat(document.getElementById('customFoodDietaryFibers').value) || 0,
        sugar: parseFloat(document.getElementById('customFoodSugars').value) || 0,
        category: 'Custom',
        totalFat: parseFloat(document.getElementById('customFoodTotalFat').value) || 0,
        saturatedFat: parseFloat(document.getElementById('customFoodSaturatedFat').value) || 0,
        transFat: parseFloat(document.getElementById('customFoodTransFat').value) || 0,
        polyunsaturatedFat: parseFloat(document.getElementById('customFoodPolyFat').value) || 0,
        monounsaturatedFat: parseFloat(document.getElementById('customFoodMonoFat').value) || 0,
        cholesterol_mg: parseFloat(document.getElementById('customFoodCholesterol').value) || 0,
        sodium_mg: parseFloat(document.getElementById('customFoodSodium').value) || 0,
        totalCarbohydrates: parseFloat(document.getElementById('customFoodTotalCarbs').value) || 0,
        dietaryFibers: parseFloat(document.getElementById('customFoodDietaryFibers').value) || 0,
        sugars: parseFloat(document.getElementById('customFoodSugars').value) || 0,
        addedSugars: parseFloat(document.getElementById('customFoodAddedSugars').value) || 0,
        sugarAlcohols: parseFloat(document.getElementById('customFoodSugarAlcohols').value) || 0,
        vitaminD_pct: parseFloat(document.getElementById('customFoodVitD').value) || 0,
        calcium_pct: parseFloat(document.getElementById('customFoodCalcium').value) || 0,
        iron_pct: parseFloat(document.getElementById('customFoodIron').value) || 0,
        potassiumMg: parseFloat(document.getElementById('customFoodPotassium').value) || 0,
        vitaminA_pct: parseFloat(document.getElementById('customFoodVitA').value) || 0,
        vitaminC_pct: parseFloat(document.getElementById('customFoodVitC').value) || 0,
    };
    
    await db.customFoods.add(newFood);
    
    document.querySelectorAll('#customFoodModal .nf-row input').forEach(inp => { inp.value = ''; });
    document.getElementById('customFoodName').value = '';
    document.getElementById('customFoodBrand').value = '';
    document.getElementById('customFoodServingSize').value = '100';
    document.getElementById('customFoodServingUnit').value = 'g';
    
    document.getElementById('customFoodModal').classList.remove('active');
    
    document.getElementById('foodSearch').value = name;
    document.getElementById('btnSearch').click();
    showToast('Custom food saved');
    backupAllData();
});

// ─── My Foods Modal ───
document.getElementById('btnOpenMyFoods').addEventListener('click', async () => {
    const myFoods = await db.customFoods.toArray();
    const container = document.getElementById('myFoodsList');
    container.innerHTML = '';
    
    if (myFoods.length === 0) {
        container.innerHTML = '<div class="empty-state-inline"><div class="empty-icon">📦</div><div class="empty-text">No custom foods yet. Create one!</div></div>';
    } else {
        myFoods.forEach(food => {
            const el = document.createElement('div');
            el.className = 'my-food-item';
            el.innerHTML = `
                <div class="my-food-info">
                    <div class="my-food-name">${DOMPurify.sanitize(food.name)}</div>
                    <div class="my-food-macros">${food.servingSize}${food.servingUnit || 'g'} | ${food.calories}kcal P:${food.protein}g C:${food.carbs}g F:${food.fat}g</div>
                </div>
                <div class="my-food-actions">
                    <button class="add-btn" data-id="${food.id}" title="Quick Add">+</button>
                    <button data-delete-id="${food.id}" title="Delete">✕</button>
                </div>
            `;
            container.appendChild(el);
        });

        container.querySelectorAll('[data-delete-id]').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (confirm('Delete this custom food?')) {
                    await db.customFoods.delete(parseInt(btn.dataset.deleteId));
                    document.getElementById('btnOpenMyFoods').click();
                }
            });
        });

        container.querySelectorAll('.add-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const food = await db.customFoods.get(parseInt(btn.dataset.id));
                if (food) {
                    currentFoodAdding = food;
                    document.getElementById('modalFoodName').textContent = food.name;
                    document.getElementById('modalFoodMacros').textContent = `Per ${food.servingSize}${food.servingUnit || 'g'} - ${food.calories}kcal`;
                    document.getElementById('myFoodsModal').classList.remove('active');
                    document.getElementById('foodModal').classList.add('active');
                }
            });
        });
    }
    
    document.getElementById('myFoodsModal').classList.add('active');
});

document.getElementById('btnCloseMyFoods').addEventListener('click', () => {
    document.getElementById('myFoodsModal').classList.remove('active');
});

document.getElementById('btnCancelFood').addEventListener('click', () => {
    document.getElementById('foodModal').classList.remove('active');
    currentFoodAdding = null;
});

document.getElementById('btnSaveFood').addEventListener('click', async () => {
    if (!currentFoodAdding) return;
    await db.foodLogs.add({
        date: currentFoodLogDate,
        mealType: document.getElementById('modalMealType').value,
        foodId: currentFoodAdding.id,
        name: currentFoodAdding.name,
        calories: currentFoodAdding.calories,
        protein: currentFoodAdding.protein,
        carbs: currentFoodAdding.carbs,
        fat: currentFoodAdding.fat,
        servingSize: currentFoodAdding.servingSize,
        servings: parseFloat(document.getElementById('modalServings').value) || 1
    });
    await trackRecentFood(currentFoodAdding);
    document.getElementById('foodModal').classList.remove('active');
    loadDailyLog(currentFoodLogDate);
    if (currentFoodLogDate === getToday()) initDashboard();
    loadMacroHistory();
    loadRecentFoods();
    showToast('Food logged');
    backupAllData();
});

// ─── Edit Food Log ───
document.getElementById('btnCancelEditFood').addEventListener('click', () => {
    document.getElementById('editFoodModal').classList.remove('active');
    editingFoodLogId = null;
});

document.getElementById('btnSaveEditFood').addEventListener('click', async () => {
    if (!editingFoodLogId) return;
    await db.foodLogs.update(editingFoodLogId, {
        servings: parseFloat(document.getElementById('editFoodServings').value) || 1,
        mealType: document.getElementById('editFoodMealType').value,
    });
    document.getElementById('editFoodModal').classList.remove('active');
    editingFoodLogId = null;
    loadDailyLog(currentFoodLogDate);
    if (currentFoodLogDate === getToday()) initDashboard();
    loadMacroHistory();
    showToast('Food updated');
    backupAllData();
});

// ─── Daily Food Log with Edit/Delete ───
async function loadDailyLog(dateStr) {
    if (!dateStr) dateStr = getToday();
    const logs = await db.foodLogs.where('date').equals(dateStr).toArray();
    const container = document.getElementById('dailyFoodLog');
    container.innerHTML = '';
    
    const isToday = dateStr === getToday();
    const title = isToday ? "Today's Log" : `Log for ${fmtDatePretty(dateStr)}`;
    document.getElementById('foodLogTitle').textContent = title;
    
    // Update "Logging for" label
    const label = document.getElementById('foodLoggingForLabel');
    if (label) {
        label.textContent = isToday ? '' : `Logging for: ${fmtDatePretty(dateStr)}`;
        label.style.display = isToday ? 'none' : 'block';
    }
    
    if (logs.length === 0) {
        container.innerHTML = '<div class="empty-state-inline"><div class="empty-icon">🍽️</div><div class="empty-text">No entries for this date. Search above to add food.</div></div>';
        return;
    }
    
    logs.forEach(log => {
        const el = document.createElement('div');
        el.className = 'food-log-item';
        el.innerHTML = `
            <div class="fl-meta">
                <div class="fl-name">${DOMPurify.sanitize(log.name)}</div>
                <div class="fl-serve">${log.servings} x ${log.servingSize}g (${log.mealType})</div>
            </div>
            <div class="fl-cals">${Math.round(log.calories * log.servings)} <span style="font-size:10px">kcal</span></div>
            <div class="fl-actions">
                <button class="edit-btn" data-id="${log.id}" title="Edit">✏️</button>
                <button class="delete-btn" data-id="${log.id}" title="Delete">🗑</button>
            </div>
        `;
        container.appendChild(el);
    });

    container.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const logId = parseInt(btn.dataset.id);
            const log = await db.foodLogs.get(logId);
            if (!log) return;
            editingFoodLogId = logId;
            document.getElementById('editFoodName').textContent = log.name;
            document.getElementById('editFoodServings').value = log.servings;
            document.getElementById('editFoodMealType').value = log.mealType;
            document.getElementById('editFoodModal').classList.add('active');
        });
    });

    container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            if (confirm('Remove this item?')) {
                await db.foodLogs.delete(parseInt(btn.dataset.id));
                loadDailyLog(currentFoodLogDate);
                if (currentFoodLogDate === getToday()) initDashboard();
                loadMacroHistory();
                showToast('Food deleted');
                backupAllData();
            }
        });
    });
}

// ─── Date Picker for Food Log ───
function initFoodDatePicker() {
    const dateInput = document.getElementById('foodLogDate');
    dateInput.value = getToday();
    dateInput.max = getToday();
    
    dateInput.addEventListener('change', (e) => {
        currentFoodLogDate = e.target.value;
        loadDailyLog(currentFoodLogDate);
    });
    
    document.getElementById('btnFoodDatePrev').addEventListener('click', () => {
        const d = new Date(currentFoodLogDate);
        d.setDate(d.getDate() - 1);
        currentFoodLogDate = fmtDate(d);
        dateInput.value = currentFoodLogDate;
        loadDailyLog(currentFoodLogDate);
    });
    
    document.getElementById('btnFoodDateNext').addEventListener('click', () => {
        const d = new Date(currentFoodLogDate);
        d.setDate(d.getDate() + 1);
        const today = getToday();
        if (fmtDate(d) > today) return;
        currentFoodLogDate = fmtDate(d);
        dateInput.value = currentFoodLogDate;
        loadDailyLog(currentFoodLogDate);
    });
}

// ─── insight-Style Macro History (Unlimited, All Time) ───
let historyChartInstance = null;
let historyWeekOffset = 0;

async function loadMacroHistory() {
    const allLogs = await db.foodLogs.toArray();
    const today = getToday();
    
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - (historyWeekOffset * 7));
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);
    
    const dates = [];
    const labels = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        dates.push(fmtDate(d));
        labels.push(dayNames[d.getDay()]);
    }
    
    const stripContainer = document.getElementById('historyStripDates');
    stripContainer.innerHTML = '';
    
    const logsByDate = {};
    allLogs.forEach(l => {
        if (!logsByDate[l.date]) logsByDate[l.date] = [];
        logsByDate[l.date].push(l);
    });
    
    const calsData = [], proData = [], carbData = [], fatData = [];
    let weekTotalCals = 0, weekDaysWithData = 0;
    
    dates.forEach((dateStr, idx) => {
        const logs = logsByDate[dateStr] || [];
        let ca = 0, pr = 0, cb = 0, ft = 0;
        logs.forEach(l => {
            ca += l.calories * l.servings;
            pr += l.protein * l.servings;
            cb += l.carbs * l.servings;
            ft += l.fat * l.servings;
        });
        calsData.push(Math.round(ca));
        proData.push(Math.round(pr));
        carbData.push(Math.round(cb));
        fatData.push(Math.round(ft));
        
        if (logs.length > 0) {
            weekTotalCals += ca;
            weekDaysWithData++;
        }
        
        const d = new Date(dateStr);
        const item = document.createElement('div');
        item.className = `strip-date-item${dateStr === today ? ' active' : ''}${logs.length > 0 ? ' has-data' : ''}`;
        item.innerHTML = `<span class="strip-day">${dayNames[d.getDay()]}</span><span class="strip-num">${d.getDate()}</span>`;
        item.addEventListener('click', () => {
            showDayDetail(dateStr, logs);
            stripContainer.querySelectorAll('.strip-date-item').forEach(s => s.classList.remove('active'));
            item.classList.add('active');
        });
        stripContainer.appendChild(item);
    });
    
    const weekAvg = weekDaysWithData > 0 ? Math.round(weekTotalCals / weekDaysWithData) : 0;
    document.getElementById('histWeekAvgCal').textContent = weekAvg;
    
    const todayLogs = logsByDate[today] || [];
    showDayDetail(today, todayLogs);
    
    if (historyChartInstance) historyChartInstance.destroy();
    
    historyChartInstance = new Chart(document.getElementById('historyChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                { label: 'Fat', data: fatData, backgroundColor: '#f59e0b', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.55, categoryPercentage: 0.8 },
                { label: 'Carbs', data: carbData, backgroundColor: '#2dd4bf', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.55, categoryPercentage: 0.8 },
                { label: 'Protein', data: proData, backgroundColor: '#3b82f6', borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 }, borderSkipped: 'bottom', barPercentage: 0.55, categoryPercentage: 0.8 }
            ]
        },
        options: {
            responsive: true,
            interaction: { intersect: false, mode: 'index' },
            onClick: (e, elements) => {
                if (elements.length > 0) {
                    const idx = elements[0].index;
                    const dateStr = dates[idx];
                    const logs = logsByDate[dateStr] || [];
                    showDayDetail(dateStr, logs);
                    stripContainer.querySelectorAll('.strip-date-item').forEach(s => s.classList.remove('active'));
                    stripContainer.children[idx]?.classList.add('active');
                }
            },
            plugins: { legend: { display: true, labels: { color: '#888888', font: { size: 10 } } }, tooltip: { backgroundColor: '#1c1c1e', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleFont: { family: "'Barlow Condensed', sans-serif", size: 14 }, bodyFont: { family: "'Space Mono', monospace", size: 11 }, titleColor: '#a8e620', bodyColor: '#ffffff', padding: 12 } },
            scales: {
                y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Grams', color: '#888888', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } } },
                x: { stacked: true, grid: { display: false }, ticks: { color: '#888888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
            }
        }
    });
}

function showDayDetail(dateStr, logs) {
    const d = new Date(dateStr);
    const isToday = dateStr === getToday();
    const dayLabel = isToday ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    document.getElementById('historyDetailDate').textContent = dayLabel;
    
    let cal = 0, pro = 0, carb = 0, fat = 0;
    logs.forEach(l => {
        cal += l.calories * l.servings;
        pro += l.protein * l.servings;
        carb += l.carbs * l.servings;
        fat += l.fat * l.servings;
    });
    
    document.getElementById('histDetailCal').textContent = logs.length > 0 ? `${Math.round(cal)} kcal` : '—';
    document.getElementById('histDetailPro').textContent = logs.length > 0 ? `${Math.round(pro)}g` : '—';
    document.getElementById('histDetailCarb').textContent = logs.length > 0 ? `${Math.round(carb)}g` : '—';
    document.getElementById('histDetailFat').textContent = logs.length > 0 ? `${Math.round(fat)}g` : '—';
}

function initHistoryNav() {
    document.getElementById('historyStripPrev').addEventListener('click', () => { historyWeekOffset++; loadMacroHistory(); });
    document.getElementById('historyStripNext').addEventListener('click', () => { if (historyWeekOffset > 0) { historyWeekOffset--; loadMacroHistory(); } });
}

// ─── Custom Roadmap System ───
async function seedDefaultRoadmap() {
    const count = await db.customRoadmap.count();
    if (count > 0) return;
    for (let i = 0; i < PhasesDb.length; i++) {
        const p = PhasesDb[i];
        const rid = await db.customRoadmap.add({ order: i, name: p.name, duration: p.duration, description: '', type: 'phase' });
        for (let j = 0; j < p.workouts.length; j++) {
            const w = p.workouts[j];
            await db.customTrainingPlans.add({ roadmapId: rid, day: w.day, type: w.type, desc: w.desc, order: j });
        }
    }
}

async function renderCustomRoadmap() {
    const container = document.getElementById('customRoadmapList');
    const items = await db.customRoadmap.orderBy('order').toArray();
    container.innerHTML = '';
    if (items.length === 0) {
        container.innerHTML = '<div class="roadmap-empty"><div class="empty-icon">🗺️</div>No roadmap yet. Add a phase or training plan to get started.</div>';
        return;
    }
    for (const item of items) {
        const plans = await db.customTrainingPlans.where('roadmapId').equals(item.id).sortBy('order');
        const el = document.createElement('div');
        el.className = 'roadmap-item';
        el.dataset.id = item.id;
        let workoutsHtml = plans.map(p => `<div class="roadmap-workout-entry"><div class="rw-top-row"><span class="rw-day">${DOMPurify.sanitize(p.day)}</span><span class="rw-type">${DOMPurify.sanitize(p.type)}</span><div class="rw-actions"><button class="edit-tp" data-id="${p.id}" title="Edit">✏️</button><button class="del-btn del-tp" data-id="${p.id}" title="Delete">✕</button></div></div><div class="rw-desc">${DOMPurify.sanitize(p.desc)}</div></div>`).join('');
        el.innerHTML = `<div class="roadmap-item-header"><span class="roadmap-item-drag">☰</span><div class="roadmap-item-info"><div class="roadmap-item-name">${DOMPurify.sanitize(item.name)}</div><div class="roadmap-item-meta">${DOMPurify.sanitize(item.duration || '')}</div></div><span class="roadmap-item-type ${item.type}">${item.type}</span><div class="roadmap-item-actions"><button class="edit-rm" data-id="${item.id}" title="Edit">✏️</button><button class="del-btn del-rm" data-id="${item.id}" title="Delete">✕</button></div></div><div class="roadmap-item-body">${item.description ? `<div class="roadmap-item-desc">${DOMPurify.sanitize(item.description)}</div>` : ''}<div class="roadmap-workouts">${workoutsHtml}</div><button class="roadmap-add-workout" data-rid="${item.id}">+ Add Workout</button></div>`;
        container.appendChild(el);
    }
    // Event delegation
    container.querySelectorAll('.roadmap-item-header').forEach(h => {
        h.addEventListener('click', e => {
            if (e.target.closest('.roadmap-item-actions')) return;
            h.closest('.roadmap-item').classList.toggle('expanded');
        });
    });
    container.querySelectorAll('.edit-rm').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openRoadmapModal(parseInt(b.dataset.id)); }));
    container.querySelectorAll('.del-rm').forEach(b => b.addEventListener('click', async e => { e.stopPropagation(); if (confirm('Delete this item and all its workouts?')) { await db.customTrainingPlans.where('roadmapId').equals(parseInt(b.dataset.id)).delete(); await db.customRoadmap.delete(parseInt(b.dataset.id)); renderCustomRoadmap(); populateSchedulePhaseSelect(); populateHeatmapPhaseFilter(); showToast('Deleted'); backupAllData(); } }));
    container.querySelectorAll('.roadmap-add-workout').forEach(b => b.addEventListener('click', () => openTrainingPlanModal(parseInt(b.dataset.rid))));
    container.querySelectorAll('.edit-tp').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openTrainingPlanModal(null, parseInt(b.dataset.id)); }));
    container.querySelectorAll('.del-tp').forEach(b => b.addEventListener('click', async e => { e.stopPropagation(); if (confirm('Delete this workout?')) { await db.customTrainingPlans.delete(parseInt(b.dataset.id)); renderCustomRoadmap(); showToast('Workout deleted'); backupAllData(); } }));
}

function openRoadmapModal(editId) {
    const modal = document.getElementById('roadmapItemModal');
    if (editId) {
        db.customRoadmap.get(editId).then(item => {
            document.getElementById('roadmapModalTitle').textContent = 'Edit ' + (item.type === 'phase' ? 'Phase' : 'Plan');
            document.getElementById('roadmapItemName').value = item.name;
            document.getElementById('roadmapItemDuration').value = item.duration || '';
            document.getElementById('roadmapItemDesc').value = item.description || '';
            document.getElementById('roadmapItemId').value = item.id;
            document.getElementById('roadmapItemType').value = item.type;
            modal.classList.add('active');
        });
    }
}

function initRoadmapHandlers() {
    document.getElementById('btnAddPhase').addEventListener('click', () => {
        document.getElementById('roadmapModalTitle').textContent = 'Add Phase';
        document.getElementById('roadmapItemName').value = '';
        document.getElementById('roadmapItemDuration').value = '';
        document.getElementById('roadmapItemDesc').value = '';
        document.getElementById('roadmapItemId').value = '';
        document.getElementById('roadmapItemType').value = 'phase';
        document.getElementById('roadmapItemModal').classList.add('active');
    });
    document.getElementById('btnAddPlan').addEventListener('click', () => {
        document.getElementById('roadmapModalTitle').textContent = 'Add Training Plan';
        document.getElementById('roadmapItemName').value = '';
        document.getElementById('roadmapItemDuration').value = '';
        document.getElementById('roadmapItemDesc').value = '';
        document.getElementById('roadmapItemId').value = '';
        document.getElementById('roadmapItemType').value = 'plan';
        document.getElementById('roadmapItemModal').classList.add('active');
    });
    document.getElementById('btnCancelRoadmapItem').addEventListener('click', () => document.getElementById('roadmapItemModal').classList.remove('active'));
    document.getElementById('btnSaveRoadmapItem').addEventListener('click', async () => {
        const name = DOMPurify.sanitize(document.getElementById('roadmapItemName').value);
        if (!name) return alert('Name is required');
        const id = document.getElementById('roadmapItemId').value;
        const type = document.getElementById('roadmapItemType').value;
        const duration = DOMPurify.sanitize(document.getElementById('roadmapItemDuration').value);
        const description = DOMPurify.sanitize(document.getElementById('roadmapItemDesc').value);
        if (id) {
            await db.customRoadmap.update(parseInt(id), { name, duration, description });
        } else {
            const maxOrder = (await db.customRoadmap.orderBy('order').last())?.order ?? -1;
            await db.customRoadmap.add({ order: maxOrder + 1, name, duration, description, type });
        }
        document.getElementById('roadmapItemModal').classList.remove('active');
        renderCustomRoadmap(); populateSchedulePhaseSelect(); populateHeatmapPhaseFilter();
        showToast(id ? 'Updated' : 'Added'); backupAllData();
    });
    // Training plan modal
    document.getElementById('btnCancelTP').addEventListener('click', () => document.getElementById('trainingPlanModal').classList.remove('active'));
    document.getElementById('btnSaveTP').addEventListener('click', async () => {
        const rid = parseInt(document.getElementById('tpRoadmapId').value);
        const entryId = document.getElementById('tpEntryId').value;
        const day = document.getElementById('tpDay').value;
        const type = DOMPurify.sanitize(document.getElementById('tpType').value);
        const desc = DOMPurify.sanitize(document.getElementById('tpDesc').value);
        if (!type) return alert('Type is required');
        if (entryId) {
            await db.customTrainingPlans.update(parseInt(entryId), { day, type, desc });
        } else {
            const maxOrd = (await db.customTrainingPlans.where('roadmapId').equals(rid).sortBy('order')).pop()?.order ?? -1;
            await db.customTrainingPlans.add({ roadmapId: rid, day, type, desc, order: maxOrd + 1 });
        }
        document.getElementById('trainingPlanModal').classList.remove('active');
        renderCustomRoadmap(); showToast(entryId ? 'Updated' : 'Workout added'); backupAllData();
    });
}

function openTrainingPlanModal(roadmapId, editId) {
    const modal = document.getElementById('trainingPlanModal');
    if (editId) {
        db.customTrainingPlans.get(editId).then(entry => {
            document.getElementById('trainingPlanModalTitle').textContent = 'Edit Workout';
            document.getElementById('tpDay').value = entry.day;
            document.getElementById('tpType').value = entry.type;
            document.getElementById('tpDesc').value = entry.desc;
            document.getElementById('tpRoadmapId').value = entry.roadmapId;
            document.getElementById('tpEntryId').value = entry.id;
            modal.classList.add('active');
        });
    } else {
        document.getElementById('trainingPlanModalTitle').textContent = 'Add Workout';
        document.getElementById('tpDay').value = 'Mon';
        document.getElementById('tpType').value = '';
        document.getElementById('tpDesc').value = '';
        document.getElementById('tpRoadmapId').value = roadmapId;
        document.getElementById('tpEntryId').value = '';
        modal.classList.add('active');
    }
}

// ─── Custom Daily Schedule ───
let currentScheduleEntries = [];

async function populateSchedulePhaseSelect() {
    const sel = document.getElementById('schedulePhaseSelect');
    const items = await db.customRoadmap.orderBy('order').toArray();
    sel.innerHTML = '<option value="global">Global (No Phase)</option>';
    items.forEach(i => { sel.innerHTML += `<option value="${i.id}">${DOMPurify.sanitize(i.name)}</option>`; });
}

function renderScheduleEntries() {
    const container = document.getElementById('dailyScheduleEntries');
    container.innerHTML = '';
    if (currentScheduleEntries.length === 0) {
        container.innerHTML = '<div class="schedule-empty"><div class="empty-icon">📋</div>No routine set. Add time blocks below.</div>';
        return;
    }
    currentScheduleEntries.sort((a, b) => a.time.localeCompare(b.time));
    currentScheduleEntries.forEach((entry, idx) => {
        const el = document.createElement('div');
        el.className = 'schedule-entry';
        el.innerHTML = `<input type="time" value="${entry.time}" data-idx="${idx}" class="sched-time"><input type="text" value="${DOMPurify.sanitize(entry.activity)}" data-idx="${idx}" class="sched-activity" placeholder="Activity..."><button class="schedule-entry-del" data-idx="${idx}">✕</button>`;
        container.appendChild(el);
    });
    container.querySelectorAll('.sched-time').forEach(inp => inp.addEventListener('change', e => { currentScheduleEntries[parseInt(e.target.dataset.idx)].time = e.target.value; }));
    container.querySelectorAll('.sched-activity').forEach(inp => inp.addEventListener('input', e => { currentScheduleEntries[parseInt(e.target.dataset.idx)].activity = e.target.value; }));
    container.querySelectorAll('.schedule-entry-del').forEach(btn => btn.addEventListener('click', () => { currentScheduleEntries.splice(parseInt(btn.dataset.idx), 1); renderScheduleEntries(); }));
}

async function loadScheduleForContext() {
    const phaseVal = document.getElementById('schedulePhaseSelect').value;
    const dateVal = document.getElementById('scheduleDatePicker').value;
    const roadmapId = phaseVal === 'global' ? null : parseInt(phaseVal);
    // Try date-specific first
    let schedule = await db.customSchedules.where('date').equals(dateVal).filter(s => (s.roadmapId || null) === roadmapId).first();
    if (!schedule) {
        // Try default (date = 'default')
        schedule = await db.customSchedules.where('date').equals('default').filter(s => (s.roadmapId || null) === roadmapId).first();
    }
    currentScheduleEntries = schedule ? (schedule.entries || []) : [];
    renderScheduleEntries();
}

function initScheduleHandlers() {
    const datePicker = document.getElementById('scheduleDatePicker');
    datePicker.value = getToday();
    document.getElementById('schedulePhaseSelect').addEventListener('change', loadScheduleForContext);
    datePicker.addEventListener('change', loadScheduleForContext);
    document.getElementById('btnAddScheduleEntry').addEventListener('click', () => {
        currentScheduleEntries.push({ time: '05:00', activity: '' });
        renderScheduleEntries();
    });
    document.getElementById('btnSaveSchedule').addEventListener('click', async () => {
        const phaseVal = document.getElementById('schedulePhaseSelect').value;
        const dateVal = datePicker.value;
        const roadmapId = phaseVal === 'global' ? null : parseInt(phaseVal);
        const existing = await db.customSchedules.where('date').equals(dateVal).filter(s => (s.roadmapId || null) === roadmapId).first();
        if (existing) { await db.customSchedules.update(existing.id, { entries: currentScheduleEntries }); }
        else { await db.customSchedules.add({ roadmapId, name: '', date: dateVal, entries: currentScheduleEntries }); }
        showToast('Routine saved for ' + dateVal); backupAllData();
    });
    document.getElementById('btnSaveAsDefault').addEventListener('click', async () => {
        const phaseVal = document.getElementById('schedulePhaseSelect').value;
        const roadmapId = phaseVal === 'global' ? null : parseInt(phaseVal);
        const existing = await db.customSchedules.where('date').equals('default').filter(s => (s.roadmapId || null) === roadmapId).first();
        if (existing) { await db.customSchedules.update(existing.id, { entries: currentScheduleEntries }); }
        else { await db.customSchedules.add({ roadmapId, name: 'Default', date: 'default', entries: currentScheduleEntries }); }
        showToast('Default routine saved'); backupAllData();
    });
    document.getElementById('btnScheduleUseDefault').addEventListener('click', async () => {
        // Hardcoded default Ironman training routine
        const defaultRoutine = [
            { time: '05:00', activity: 'Wake up — Hydrate (500ml water + electrolytes)' },
            { time: '05:15', activity: 'Morning mobility & stretching (10 min)' },
            { time: '05:30', activity: 'Training Session (Swim / Run / Bike / Strength)' },
            { time: '07:00', activity: 'Post-workout shake + shower' },
            { time: '07:30', activity: 'Breakfast — High protein, complex carbs' },
            { time: '08:30', activity: 'Work / Study block' },
            { time: '10:30', activity: 'Mid-morning snack + hydrate' },
            { time: '13:00', activity: 'Lunch — Balanced meal (protein + veg + carbs)' },
            { time: '14:00', activity: 'Work / Study block' },
            { time: '16:00', activity: 'Pre-workout snack (banana, PB toast)' },
            { time: '16:30', activity: 'Second session (optional — recovery or skills)' },
            { time: '18:00', activity: 'Dinner — Lean protein + vegetables' },
            { time: '19:00', activity: 'Recovery — Foam roll, ice bath, or walk' },
            { time: '20:00', activity: 'Free time / Reading / Prep for next day' },
            { time: '21:00', activity: 'Wind down — No screens, journal' },
            { time: '21:30', activity: 'Sleep' }
        ];
        // Try DB-saved default first, fallback to hardcoded
        const phaseVal = document.getElementById('schedulePhaseSelect').value;
        const roadmapId = phaseVal === 'global' ? null : parseInt(phaseVal);
        const def = await db.customSchedules.where('date').equals('default').filter(s => (s.roadmapId || null) === roadmapId).first();
        if (def && def.entries && def.entries.length > 0) {
            currentScheduleEntries = [...def.entries];
            showToast('Saved default loaded');
        } else {
            currentScheduleEntries = [...defaultRoutine];
            showToast('Default routine loaded');
        }
        renderScheduleEntries();
    });
    document.getElementById('btnClearSchedule').addEventListener('click', () => {
        if (confirm('Clear all time blocks?')) { currentScheduleEntries = []; renderScheduleEntries(); }
    });
}

// ─── Analytics: Lifetime Engine ───
let chartCalInstance = null;
let chartMacrosInstance = null;
let workoutCompChartInstance = null;
let dataSleepChartInstance = null;
let heatmapMonth = new Date();
let currentRange = 7;

async function initAnalytics() {
    const installDate = await getInstallDate();
    const today = getToday();
    const totalDays = daysBetween(installDate, today) + 1;

    const allFoodLogs = await db.foodLogs.toArray();
    const foodDatesSet = new Set(allFoodLogs.map(l => l.date));

    const allWorkoutLogs = await db.workoutLogs.toArray();
    const workoutDatesSet = new Set(allWorkoutLogs.filter(w => w.isCompleted).map(w => w.date));

    const allDates = getAllDatesBetween(installDate, today);
    const loggedDatesSet = new Set([...foodDatesSet, ...workoutDatesSet]);

    const daysLogged = loggedDatesSet.size;

    let currentStreak = 0, longestStreak = 0, tempStreak = 0;

    for (let i = allDates.length - 1; i >= 0; i--) {
        if (loggedDatesSet.has(allDates[i])) { tempStreak++; } else { break; }
    }
    currentStreak = tempStreak;

    tempStreak = 0;
    for (const dt of allDates) {
        if (loggedDatesSet.has(dt)) {
            tempStreak++;
            if (tempStreak > longestStreak) longestStreak = tempStreak;
        } else { tempStreak = 0; }
    }

    const nonRestDays = allDates.filter(d => new Date(d).getDay() !== 0).length;
    const workoutRate = nonRestDays > 0 ? Math.round((workoutDatesSet.size / nonRestDays) * 100) : 0;
    const logRate = totalDays > 0 ? Math.round((daysLogged / totalDays) * 100) : 0;

    document.getElementById('statDaysSinceInstall').textContent = totalDays;
    document.getElementById('statDaysLogged').textContent = daysLogged;
    document.getElementById('statCurrentStreak').textContent = currentStreak;
    document.getElementById('statLongestStreak').textContent = longestStreak + ' days';
    document.getElementById('logRateBar').style.width = logRate + '%';
    document.getElementById('logRatePct').textContent = logRate + '%';
    document.getElementById('workoutRateBar').style.width = workoutRate + '%';
    document.getElementById('workoutRatePct').textContent = workoutRate + '%';

    renderHeatmap(heatmapMonth, foodDatesSet, workoutDatesSet);
    renderRangeCharts(currentRange);
    renderWorkoutCompletionChart();
    renderDataSleepOverview();
}

// ─── Sleep Overview on DATA tab ───
async function renderDataSleepOverview() {
    const allSleep = await db.sleepLogs.toArray();
    const last7 = [];
    const dayNames = ['S','M','T','W','T','F','S'];
    const dates = [], labels = [], data = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const ds = fmtDate(d);
        dates.push(ds);
        labels.push(dayNames[d.getDay()]);
        // Only show main sleep (not naps) on the DATA tab overview
        const daySleeps = allSleep.filter(s => s.date === ds && (s.type || 'sleep') === 'sleep');
        if (daySleeps.length > 0) last7.push(...daySleeps);
        const sleepHrs = daySleeps.reduce((acc, s) => acc + s.durationMinutes, 0) / 60;
        data.push(parseFloat(sleepHrs.toFixed(2)));
    }

    if (last7.length === 0) {
        document.getElementById('dataSleepAvgDuration').textContent = '—';
        document.getElementById('dataSleepAvgBedtime').textContent = '—';
        document.getElementById('dataSleepAvgWakeTime').textContent = '—';
    } else {
        const avgDuration = last7.reduce((a, b) => a + b.durationMinutes, 0) / last7.length;
        const hrs = Math.floor(avgDuration / 60), mins = Math.round(avgDuration % 60);
        document.getElementById('dataSleepAvgDuration').textContent = `${hrs}h ${mins}m`;

        const bedMins = last7.map(s => { const [h, m] = s.bedtime.split(':').map(Number); return h < 12 ? h * 60 + m + 1440 : h * 60 + m; });
        const avgBed = Math.round(bedMins.reduce((a, b) => a + b, 0) / bedMins.length) % 1440;
        document.getElementById('dataSleepAvgBedtime').textContent = `${String(Math.floor(avgBed / 60)).padStart(2, '0')}:${String(avgBed % 60).padStart(2, '0')}`;

        const wakeMins = last7.map(s => { const [h, m] = s.wakeTime.split(':').map(Number); return h * 60 + m; });
        const avgWake = Math.round(wakeMins.reduce((a, b) => a + b, 0) / wakeMins.length);
        document.getElementById('dataSleepAvgWakeTime').textContent = `${String(Math.floor(avgWake / 60)).padStart(2, '0')}:${String(avgWake % 60).padStart(2, '0')}`;
    }

    if (dataSleepChartInstance) dataSleepChartInstance.destroy();
    dataSleepChartInstance = new Chart(document.getElementById('dataSleepChart'), {
        type: 'bar',
        data: {
            labels, datasets: [{
                label: 'Hours',
                data, backgroundColor: (ctx) => { const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height); g.addColorStop(0, 'rgba(147,51,234,0.85)'); g.addColorStop(1, 'rgba(147,51,234,0.2)'); return g; }, borderRadius: 6, barPercentage: 0.55
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: true, labels: { color: '#888888', font: { size: 10 } } } },
            scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Hours', color: '#888888' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#888888' } },
                x: { grid: { display: false }, ticks: { color: '#888888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
            }
        }
    });
}

// ─── Workout Completion Chart ───
async function renderWorkoutCompletionChart() {
    const allWorkoutLogs = await db.workoutLogs.toArray();
    const workoutDatesSet = new Set(allWorkoutLogs.filter(w => w.isCompleted).map(w => w.date));

    const dates = [];
    const labels = [];
    const dayNames = ['S','M','T','W','T','F','S'];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(fmtDate(d));
        labels.push(dayNames[d.getDay()]);
    }

    const data = dates.map(d => workoutDatesSet.has(d) ? 1 : 0);
    const completedCount = data.filter(v => v === 1).length;
    const rate = Math.round((completedCount / 7) * 100);

    let streak = 0;
    for (let i = dates.length - 1; i >= 0; i--) {
        if (workoutDatesSet.has(dates[i])) streak++;
        else break;
    }

    document.getElementById('workoutCompRate').textContent = rate + '%';
    document.getElementById('workoutStreakVal').textContent = streak + ' days';

    if (workoutCompChartInstance) workoutCompChartInstance.destroy();
    workoutCompChartInstance = new Chart(document.getElementById('workoutCompletionChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completed',
                data: data,
                backgroundColor: (ctx) => ctx.raw === 1 ? 'rgba(168,230,32,0.75)' : 'rgba(255,255,255,0.05)',
                borderRadius: 6, borderSkipped: false, barPercentage: 0.55, categoryPercentage: 0.8
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => ctx.raw === 1 ? 'Completed' : 'Missed' } } },
            scales: {
                y: { display: false, max: 1.2 },
                x: { grid: { display: false }, ticks: { color: '#888888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
            }
        }
    });
}

// ─── Heatmap with Phase Monitor ───
function renderHeatmap(monthDate, foodDatesSet, workoutDatesSet) {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    document.getElementById('heatmapMonthLabel').textContent = `${monthNames[month]} ${year}`;

    const grid = document.getElementById('heatmapGrid');
    grid.innerHTML = '';

    const dayHeaders = ['S','M','T','W','T','F','S'];
    dayHeaders.forEach(d => {
        const h = document.createElement('div');
        h.className = 'heatmap-header';
        h.textContent = d;
        grid.appendChild(h);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement('div');
        blank.className = 'heatmap-cell empty';
        grid.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const cell = document.createElement('div');
        cell.className = 'heatmap-cell';
        cell.textContent = d;

        const hasFood = foodDatesSet.has(dateStr);
        const hasWorkout = workoutDatesSet.has(dateStr);
        const isFuture = new Date(dateStr) > new Date();

        if (isFuture) { cell.classList.add('future'); }
        else if (hasFood && hasWorkout) { cell.classList.add('both'); }
        else if (hasFood) { cell.classList.add('food'); }
        else if (hasWorkout) { cell.classList.add('workout'); }
        else { cell.classList.add('none'); }

        grid.appendChild(cell);
    }

    // Phase stats
    renderHeatmapPhaseStats(foodDatesSet, workoutDatesSet);
}

async function renderHeatmapPhaseStats(foodDatesSet, workoutDatesSet) {
    const filterVal = document.getElementById('heatmapPhaseFilter').value;
    const statsContainer = document.getElementById('heatmapPhaseStats');
    const installDate = await getInstallDate();
    const today = getToday();

    let startDate, endDate, phaseName;
    if (filterVal === 'all') {
        startDate = installDate; endDate = today; phaseName = 'All Time';
    } else {
        const phaseIdx = parseInt(filterVal);
        const phase = PHASE_SCHEDULE[phaseIdx];
        if (!phase) { statsContainer.innerHTML = ''; return; }
        phaseName = phase.name;
        const inst = new Date(installDate);
        const sMonth = phase.months[0];
        const eMonth = phase.months[phase.months.length - 1];
        const sd = new Date(inst); sd.setMonth(sd.getMonth() + sMonth);
        const ed = new Date(inst); ed.setMonth(ed.getMonth() + eMonth + 1); ed.setDate(ed.getDate() - 1);
        if (ed > new Date()) { endDate = today; } else { endDate = fmtDate(ed); }
        startDate = fmtDate(sd);
    }

    const allDates = getAllDatesBetween(startDate, endDate > today ? today : endDate);
    const totalDays = allDates.length;
    if (totalDays === 0) { statsContainer.innerHTML = ''; return; }

    let foodDays = 0, workoutDays = 0, bothDays = 0;
    allDates.forEach(d => {
        const hf = foodDatesSet.has(d), hw = workoutDatesSet.has(d);
        if (hf) foodDays++;
        if (hw) workoutDays++;
        if (hf && hw) bothDays++;
    });

    const foodRate = Math.round((foodDays / totalDays) * 100);
    const workoutRate = Math.round((workoutDays / totalDays) * 100);
    const bothRate = Math.round((bothDays / totalDays) * 100);

    statsContainer.innerHTML = `<div class="hm-phase-stat"><div class="hm-stat-val">${foodRate}%</div><div class="hm-stat-lbl">Food Logged</div></div><div class="hm-phase-stat"><div class="hm-stat-val">${workoutRate}%</div><div class="hm-stat-lbl">Workout Done</div></div><div class="hm-phase-stat"><div class="hm-stat-val" style="color:var(--success)">${bothRate}%</div><div class="hm-stat-lbl">Both (Full Day)</div></div>`;
}

async function populateHeatmapPhaseFilter() {
    const sel = document.getElementById('heatmapPhaseFilter');
    sel.innerHTML = '<option value="all">All Phases</option>';
    PHASE_SCHEDULE.forEach((p, i) => {
        sel.innerHTML += `<option value="${i}">${p.name}</option>`;
    });
}

let heatmapFoodDates = new Set();
let heatmapWorkoutDates = new Set();

async function setupHeatmapNav() {
    const allFoodLogs = await db.foodLogs.toArray();
    heatmapFoodDates = new Set(allFoodLogs.map(l => l.date));
    const allWorkoutLogs = await db.workoutLogs.toArray();
    heatmapWorkoutDates = new Set(allWorkoutLogs.filter(w => w.isCompleted).map(w => w.date));

    document.getElementById('heatmapPrev').addEventListener('click', () => { heatmapMonth.setMonth(heatmapMonth.getMonth() - 1); renderHeatmap(heatmapMonth, heatmapFoodDates, heatmapWorkoutDates); });
    document.getElementById('heatmapNext').addEventListener('click', () => { heatmapMonth.setMonth(heatmapMonth.getMonth() + 1); renderHeatmap(heatmapMonth, heatmapFoodDates, heatmapWorkoutDates); });
    document.getElementById('heatmapPhaseFilter').addEventListener('change', () => { renderHeatmap(heatmapMonth, heatmapFoodDates, heatmapWorkoutDates); });
}

// ─── insight-Style Range Charts (Analytics) ───
async function renderRangeCharts(numDays) {
    const allFoodLogs = await db.foodLogs.toArray();
    const installDate = await getInstallDate();
    
    let rangeLength;
    if (numDays === 'all') { rangeLength = daysBetween(installDate, getToday()) + 1; if (rangeLength < 1) rangeLength = 7; }
    else { rangeLength = numDays; }
    
    const dates = [], labels = [];
    for (let i = rangeLength - 1; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        dates.push(fmtDate(d));
        if (rangeLength <= 14) labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
        else if (rangeLength <= 31) labels.push(d.getDate().toString());
        else labels.push(i % 7 === 0 ? `${d.getDate()}/${d.getMonth() + 1}` : '');
    }

    const logsByDate = {};
    allFoodLogs.forEach(l => { if (!logsByDate[l.date]) logsByDate[l.date] = []; logsByDate[l.date].push(l); });

    const calsData = [], proData = [], carbData = [], fatData = [];
    let totalCals = 0, totalPro = 0, totalCarbs = 0, totalFats = 0, daysWithData = 0;

    for (const dt of dates) {
        const logs = logsByDate[dt] || [];
        let ca = 0, pr = 0, cb = 0, ft = 0;
        logs.forEach(l => { ca += l.calories * l.servings; pr += l.protein * l.servings; cb += l.carbs * l.servings; ft += l.fat * l.servings; });
        calsData.push(Math.round(ca)); proData.push(Math.round(pr)); carbData.push(Math.round(cb)); fatData.push(Math.round(ft));
        if (logs.length > 0) { totalCals += ca; totalPro += pr; totalCarbs += cb; totalFats += ft; daysWithData++; }
    }

    if (daysWithData > 0) {
        document.getElementById('avgCals').textContent = Math.round(totalCals / daysWithData);
        document.getElementById('avgPro').textContent = Math.round(totalPro / daysWithData) + 'g';
        document.getElementById('avgCarbs').textContent = Math.round(totalCarbs / daysWithData) + 'g';
        document.getElementById('avgFats').textContent = Math.round(totalFats / daysWithData) + 'g';
    } else {
        document.getElementById('avgCals').textContent = '—';
        document.getElementById('avgPro').textContent = '—';
        document.getElementById('avgCarbs').textContent = '—';
        document.getElementById('avgFats').textContent = '—';
    }

    if (chartCalInstance) chartCalInstance.destroy();
    if (chartMacrosInstance) chartMacrosInstance.destroy();

    const chartConfig = {
        responsive: true,
        interaction: { intersect: false, mode: 'index' },
        plugins: { legend: { labels: { color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } } }, tooltip: { backgroundColor: '#1c1c1e', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleFont: { family: "'Barlow Condensed', sans-serif", size: 14 }, bodyFont: { family: "'Space Mono', monospace", size: 11 }, titleColor: '#a8e620', bodyColor: '#ffffff', padding: 12 } },
        scales: {
            y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Grams', color: '#888888' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } } },
            x: { stacked: true, grid: { display: false }, ticks: { color: '#888888', font: { family: "'Space Mono', monospace", size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: rangeLength <= 14 ? rangeLength : 10 } }
        }
    };

    chartCalInstance = new Chart(document.getElementById('chartCalories'), {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Kcal', data: calsData, backgroundColor: (ctx) => { const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height); g.addColorStop(0, 'rgba(168,230,32,0.85)'); g.addColorStop(1, 'rgba(168,230,32,0.15)'); return g; }, borderRadius: 4, borderSkipped: false, barPercentage: 0.6, categoryPercentage: 0.8 }] },
        options: { ...chartConfig, scales: { y: { beginAtZero: true, title: { display: true, text: 'Kcal', color: '#555' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 10 } } }, x: { grid: { display: false }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: rangeLength <= 14 ? rangeLength : 10 } } } }
    });

    chartMacrosInstance = new Chart(document.getElementById('chartMacros'), {
        type: 'bar',
        data: { labels, datasets: [
            { label: 'Fats (g)', data: fatData, backgroundColor: '#f59e0b', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 },
            { label: 'Carbs (g)', data: carbData, backgroundColor: '#2dd4bf', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 },
            { label: 'Protein (g)', data: proData, backgroundColor: '#3b82f6', borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 0, bottomRight: 0 }, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 }
        ] },
        options: chartConfig
    });
}

function initRangeSelector() {
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const range = btn.getAttribute('data-range');
            currentRange = range === 'all' ? 'all' : parseInt(range);
            renderRangeCharts(currentRange);
        });
    });
}

// ─── Chart Detail View (Full-Screen) ───
let chartDetailInstance = null;

function openChartDetail(chartType) {
    const view = document.getElementById('chartDetailView');
    view.classList.add('active');
    setTimeout(async () => {
        if (chartDetailInstance) { chartDetailInstance.destroy(); chartDetailInstance = null; }
        const canvas = document.getElementById('chartDetailCanvas');
        const statsContainer = document.getElementById('chartDetailStats');
        statsContainer.innerHTML = '';

        if (chartType === 'nutrition') {
            document.getElementById('chartDetailTitle').textContent = 'Nutrition History';
            const allLogs = await db.foodLogs.toArray();
            const dates = [], labels = [];
            for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dates.push(fmtDate(d)); labels.push(d.getDate().toString()); }
            document.getElementById('chartDetailRange').textContent = `${dates[0]} → ${dates[dates.length - 1]} (30 days)`;
            const logsByDate = {};
            allLogs.forEach(l => { if (!logsByDate[l.date]) logsByDate[l.date] = []; logsByDate[l.date].push(l); });
            const calsData = [], proData = [], carbData = [], fatData = [];
            let totalCals = 0, maxCals = 0, minCals = Infinity, daysWithData = 0;
            for (const dt of dates) { const logs = logsByDate[dt] || []; let ca = 0, pr = 0, cb = 0, ft = 0; logs.forEach(l => { ca += l.calories * l.servings; pr += l.protein * l.servings; cb += l.carbs * l.servings; ft += l.fat * l.servings; }); calsData.push(Math.round(ca)); proData.push(Math.round(pr)); carbData.push(Math.round(cb)); fatData.push(Math.round(ft)); if (logs.length > 0) { totalCals += ca; daysWithData++; if (ca > maxCals) maxCals = ca; if (ca < minCals) minCals = ca; } }
            if (daysWithData === 0) minCals = 0;
            chartDetailInstance = new Chart(canvas, { type: 'bar', data: { labels, datasets: [ { label: 'Fat', data: fatData, backgroundColor: '#f59e0b', borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 }, { label: 'Carbs', data: carbData, backgroundColor: '#2dd4bf', borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 }, { label: 'Protein', data: proData, backgroundColor: '#3b82f6', borderRadius: { topLeft: 4, topRight: 4 }, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 } ] }, options: { responsive: true, plugins: { legend: { labels: { color: '#888', font: { size: 10 } } } }, scales: { y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Grams', color: '#555' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555' } }, x: { stacked: true, grid: { display: false }, ticks: { color: '#555', maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } } } });
            statsContainer.innerHTML = `<div class="chart-detail-stat"><div class="stat-val">${daysWithData > 0 ? Math.round(totalCals / daysWithData) : '—'}</div><div class="stat-lbl">Avg Kcal</div></div><div class="chart-detail-stat"><div class="stat-val">${daysWithData > 0 ? Math.round(maxCals) : '—'}</div><div class="stat-lbl">Max Kcal</div></div><div class="chart-detail-stat"><div class="stat-val">${daysWithData > 0 ? Math.round(minCals) : '—'}</div><div class="stat-lbl">Min Kcal</div></div><div class="chart-detail-stat"><div class="stat-val">${Math.round(totalCals)}</div><div class="stat-lbl">Total Kcal</div></div>`;
        } else if (chartType === 'water') {
            document.getElementById('chartDetailTitle').textContent = 'Water History';
            const allWater = await db.waterLogs.toArray();
            const waterByDate = {}; allWater.forEach(w => { waterByDate[w.date] = w.glasses; });
            const dates = [], labels = [], data = [];
            for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const ds = fmtDate(d); dates.push(ds); labels.push(d.getDate().toString()); data.push((waterByDate[ds] || 0) * 0.25); }
            document.getElementById('chartDetailRange').textContent = `${dates[0]} → ${dates[dates.length - 1]} (30 days)`;
            const daysWithData = data.filter(v => v > 0).length; const totalL = data.reduce((a, b) => a + b, 0);
            chartDetailInstance = new Chart(canvas, { type: 'bar', data: { labels, datasets: [{ label: 'Liters', data, backgroundColor: 'rgba(59,130,246,0.7)', borderRadius: 4, barPercentage: 0.6 }] }, options: { responsive: true, plugins: { legend: { display: true, labels: { color: '#888' } } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'Liters', color: '#555' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555' } }, x: { grid: { display: false }, ticks: { color: '#555', maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } } } });
            statsContainer.innerHTML = `<div class="chart-detail-stat"><div class="stat-val">${daysWithData > 0 ? (totalL / daysWithData).toFixed(2) : '—'}</div><div class="stat-lbl">Avg L/day</div></div><div class="chart-detail-stat"><div class="stat-val">${totalL.toFixed(2)}</div><div class="stat-lbl">Total Liters</div></div><div class="chart-detail-stat"><div class="stat-val">${daysWithData > 0 ? Math.max(...data).toFixed(2) : '—'}</div><div class="stat-lbl">Max (L)</div></div><div class="chart-detail-stat"><div class="stat-val">${(totalL / 7).toFixed(2)}</div><div class="stat-lbl">Weekly Avg</div></div>`;
        } else if (chartType === 'workout') {
            document.getElementById('chartDetailTitle').textContent = 'Workout Completion';
            const allWorkouts = await db.workoutLogs.toArray(); const wSet = new Set(allWorkouts.filter(w => w.isCompleted).map(w => w.date));
            const dates = [], labels = [], data = [];
            for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dates.push(fmtDate(d)); labels.push(d.getDate().toString()); data.push(wSet.has(fmtDate(d)) ? 1 : 0); }
            document.getElementById('chartDetailRange').textContent = `${dates[0]} → ${dates[dates.length - 1]} (30 days)`;
            const completedCount = data.filter(v => v === 1).length; let streak = 0; for (let i = data.length - 1; i >= 0; i--) { if (data[i] === 1) streak++; else break; }
            chartDetailInstance = new Chart(canvas, { type: 'bar', data: { labels, datasets: [{ label: 'Completed', data, backgroundColor: ctx => ctx.raw === 1 ? 'rgba(168,230,32,0.75)' : 'rgba(255,255,255,0.05)', borderRadius: 4, barPercentage: 0.6 }] }, options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { display: false, max: 1.5 }, x: { grid: { display: false }, ticks: { color: '#555', maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } } } });
            statsContainer.innerHTML = `<div class="chart-detail-stat"><div class="stat-val">${Math.round((completedCount / 30) * 100)}%</div><div class="stat-lbl">Completion Rate</div></div><div class="chart-detail-stat"><div class="stat-val">${completedCount} / 30</div><div class="stat-lbl">Days Completed</div></div><div class="chart-detail-stat"><div class="stat-val">${streak}</div><div class="stat-lbl">Current Streak</div></div><div class="chart-detail-stat"><div class="stat-val">${30 - completedCount}</div><div class="stat-lbl">Days Missed</div></div>`;
        } else if (chartType === 'sleep') {
            document.getElementById('chartDetailTitle').textContent = 'Sleep History';
            const allSleep = await db.sleepLogs.toArray(); const sleepByDate = {}; allSleep.forEach(s => { sleepByDate[s.date] = s; });
            const dates = [], labels = [], data = [];
            for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const ds = fmtDate(d); dates.push(ds); labels.push(d.getDate().toString()); const entry = sleepByDate[ds]; data.push(entry ? entry.durationMinutes / 60 : 0); }
            document.getElementById('chartDetailRange').textContent = `${dates[0]} → ${dates[dates.length - 1]} (30 days)`;
            const daysWithData = data.filter(v => v > 0).length; const totalHrs = data.reduce((a, b) => a + b, 0);
            const validSleepEntries = allSleep.filter(s => dates.includes(s.date)); let avgBedtime = '—', avgWakeTime = '—';
            if (validSleepEntries.length > 0) { const bedMins = validSleepEntries.map(s => { const [h, m] = s.bedtime.split(':').map(Number); return h < 12 ? h * 60 + m + 1440 : h * 60 + m; }); const wakeMins = validSleepEntries.map(s => { const [h, m] = s.wakeTime.split(':').map(Number); return h * 60 + m; }); const ab = Math.round(bedMins.reduce((a, b) => a + b, 0) / bedMins.length) % 1440; const aw = Math.round(wakeMins.reduce((a, b) => a + b, 0) / wakeMins.length); avgBedtime = `${String(Math.floor(ab / 60)).padStart(2, '0')}:${String(ab % 60).padStart(2, '0')}`; avgWakeTime = `${String(Math.floor(aw / 60)).padStart(2, '0')}:${String(aw % 60).padStart(2, '0')}`; }
            chartDetailInstance = new Chart(canvas, { type: 'bar', data: { labels, datasets: [{ label: 'Hours', data, backgroundColor: 'rgba(147,51,234,0.7)', borderRadius: 4, barPercentage: 0.6 }] }, options: { responsive: true, plugins: { legend: { display: true, labels: { color: '#888' } } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'Hours', color: '#555' }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555' } }, x: { grid: { display: false }, ticks: { color: '#555', maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } } } });
            statsContainer.innerHTML = `<div class="chart-detail-stat"><div class="stat-val" style="color:var(--sleep-color)">${daysWithData > 0 ? (totalHrs / daysWithData).toFixed(1) + 'h' : '—'}</div><div class="stat-lbl">Avg Duration</div></div><div class="chart-detail-stat"><div class="stat-val" style="color:var(--sleep-color)">${avgBedtime}</div><div class="stat-lbl">Avg Bedtime</div></div><div class="chart-detail-stat"><div class="stat-val" style="color:var(--sleep-color)">${avgWakeTime}</div><div class="stat-lbl">Avg Wake Time</div></div><div class="chart-detail-stat"><div class="stat-val" style="color:var(--sleep-color)">${daysWithData > 0 ? Math.max(...data).toFixed(1) + 'h' : '—'}</div><div class="stat-lbl">Longest Night</div></div>`;
        } else if (chartType === 'macroBreakdown') {
            document.getElementById('chartDetailTitle').textContent = 'Macro Breakdown';
            const allLogs = await db.foodLogs.toArray(); const dates = [];
            for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dates.push(fmtDate(d)); }
            document.getElementById('chartDetailRange').textContent = 'Last 30 days';
            let totalPro = 0, totalCarbs = 0, totalFats = 0;
            allLogs.filter(l => dates.includes(l.date)).forEach(l => { totalPro += l.protein * l.servings; totalCarbs += l.carbs * l.servings; totalFats += l.fat * l.servings; });
            chartDetailInstance = new Chart(canvas, { type: 'doughnut', data: { labels: ['Protein', 'Carbs', 'Fats'], datasets: [{ data: [Math.round(totalPro), Math.round(totalCarbs), Math.round(totalFats)], backgroundColor: ['#3b82f6', '#2dd4bf', '#f59e0b'], borderWidth: 0, hoverOffset: 8 }] }, options: { responsive: true, plugins: { legend: { labels: { color: '#888', font: { size: 12 } } } } } });
            const totalG = totalPro + totalCarbs + totalFats;
            statsContainer.innerHTML = `<div class="chart-detail-stat"><div class="stat-val" style="color:#0ea5e9">${Math.round(totalPro)}g</div><div class="stat-lbl">Protein (${totalG > 0 ? Math.round(totalPro / totalG * 100) : 0}%)</div></div><div class="chart-detail-stat"><div class="stat-val" style="color:var(--accent)">${Math.round(totalCarbs)}g</div><div class="stat-lbl">Carbs (${totalG > 0 ? Math.round(totalCarbs / totalG * 100) : 0}%)</div></div><div class="chart-detail-stat"><div class="stat-val" style="color:#f59e0b">${Math.round(totalFats)}g</div><div class="stat-lbl">Fats (${totalG > 0 ? Math.round(totalFats / totalG * 100) : 0}%)</div></div><div class="chart-detail-stat"><div class="stat-val">${Math.round(totalG)}g</div><div class="stat-lbl">Total Macros</div></div>`;
        }
    }, 50);
}

function initChartDetailView() {
    document.getElementById('chartDetailBack').addEventListener('click', () => { document.getElementById('chartDetailView').classList.remove('active'); if (chartDetailInstance) { chartDetailInstance.destroy(); chartDetailInstance = null; } });
    const chartMappings = [ { id: 'nutritionHistoryCard', type: 'nutrition' }, { id: 'waterHistoryCard', type: 'water' }, { id: 'workoutCompletionCard', type: 'workout' }, { id: 'sleepHistoryCard', type: 'sleep' }, { id: 'nutritionTrendCard', type: 'nutrition' }, { id: 'macroBreakdownCard', type: 'macroBreakdown' } ];
    chartMappings.forEach(({ id, type }) => {
        const el = document.getElementById(id);
        if (el) { el.style.cursor = 'pointer'; el.addEventListener('click', (e) => { if (e.target.closest('.strip-nav') || e.target.closest('.strip-date-item') || e.target.closest('.range-btn') || e.target.tagName === 'CANVAS') return; openChartDetail(type); }); const canvas = el.querySelector('canvas'); if (canvas) { canvas.addEventListener('dblclick', () => openChartDetail(type)); } }
    });
}

// ─── Sleep Tracker ───
let sleepChartInstance = null;
let sleepQuality = 3;
let currentSleepDate = getToday();

function initSleepTracker() {
    // Sleep date picker
    const sleepDateInput = document.getElementById('sleepLogDate');
    sleepDateInput.value = getToday();
    sleepDateInput.max = getToday();
    sleepDateInput.addEventListener('change', async (e) => {
        currentSleepDate = e.target.value;
        // Pre-fill if log exists for that date (sleep type only)
        const existing = await db.sleepLogs.where('date').equals(currentSleepDate).filter(s => (s.type || 'sleep') === 'sleep').first();
        if (existing) {
            document.getElementById('sleepBedtime').value = existing.bedtime;
            document.getElementById('sleepWakeTime').value = existing.wakeTime;
            document.getElementById('sleepNotes').value = existing.notes || '';
            sleepQuality = existing.quality || 3;
            document.querySelectorAll('#sleepQualityStars .star').forEach((s, i) => s.classList.toggle('active', i < sleepQuality));
            calcSleepDuration();
        }
    });

    // Duration calculator
    const calcSleepDuration = () => {
        const bedtime = document.getElementById('sleepBedtime').value;
        const wakeTime = document.getElementById('sleepWakeTime').value;
        if (!bedtime || !wakeTime) return;
        const [bh, bm] = bedtime.split(':').map(Number);
        const [wh, wm] = wakeTime.split(':').map(Number);
        let bedMinutes = bh * 60 + bm;
        let wakeMinutes = wh * 60 + wm;
        if (wakeMinutes <= bedMinutes) wakeMinutes += 1440;
        const duration = wakeMinutes - bedMinutes;
        const hrs = Math.floor(duration / 60);
        const mins = duration % 60;
        document.getElementById('sleepDurationDisplay').textContent = `${hrs} hr ${mins} min`;
    };

    document.getElementById('sleepBedtime').addEventListener('change', calcSleepDuration);
    document.getElementById('sleepWakeTime').addEventListener('change', calcSleepDuration);

    // Quality stars
    document.querySelectorAll('#sleepQualityStars .star').forEach(star => {
        star.addEventListener('click', () => {
            sleepQuality = parseInt(star.dataset.val);
            document.querySelectorAll('#sleepQualityStars .star').forEach((s, i) => s.classList.toggle('active', i < sleepQuality));
        });
    });
    document.querySelectorAll('#sleepQualityStars .star').forEach((s, i) => s.classList.toggle('active', i < 3));

    // Log sleep
    document.getElementById('btnLogSleep').addEventListener('click', async () => {
        const bedtime = document.getElementById('sleepBedtime').value;
        const wakeTime = document.getElementById('sleepWakeTime').value;
        const notes = document.getElementById('sleepNotes').value;
        
        const [bh, bm] = bedtime.split(':').map(Number);
        const [wh, wm] = wakeTime.split(':').map(Number);
        let bedMinutes = bh * 60 + bm;
        let wakeMinutes = wh * 60 + wm;
        if (wakeMinutes <= bedMinutes) wakeMinutes += 1440;
        const durationMinutes = wakeMinutes - bedMinutes;

        // Delete existing sleep entry for this date if any
        const existingSleep = await db.sleepLogs.where('date').equals(currentSleepDate).filter(s => (s.type || 'sleep') === 'sleep').toArray();
        for (const e of existingSleep) await db.sleepLogs.delete(e.id);
        
        await db.sleepLogs.add({
            date: currentSleepDate,
            type: 'sleep',
            bedtime: bedtime,
            wakeTime: wakeTime,
            durationMinutes: durationMinutes,
            quality: sleepQuality,
            notes: notes || ''
        });
        
        showToast('Sleep logged');
        document.getElementById('sleepNotes').value = '';
        loadSleepHistory();
        loadSleepStats();
        loadSleepLogHistory();
        backupAllData();
    });

    // ── Nap Logger ──
    const napDateInput = document.getElementById('napLogDate');
    napDateInput.value = getToday();
    napDateInput.max = getToday();

    // Nap toggle
    document.getElementById('napToggleHeader').addEventListener('click', () => {
        const body = document.getElementById('napFormBody');
        const chev = document.getElementById('napChevron');
        const isOpen = body.style.display !== 'none';
        body.style.display = isOpen ? 'none' : 'block';
        chev.textContent = isOpen ? '▼' : '▲';
    });

    // Nap duration calc
    const calcNapDuration = () => {
        const s = document.getElementById('napStartTime').value;
        const e = document.getElementById('napEndTime').value;
        if (!s || !e) return;
        const [sh, sm] = s.split(':').map(Number);
        const [eh, em] = e.split(':').map(Number);
        let startMin = sh * 60 + sm;
        let endMin = eh * 60 + em;
        if (endMin <= startMin) endMin += 1440;
        const dur = endMin - startMin;
        document.getElementById('napDurationDisplay').textContent = `${Math.floor(dur / 60)} hr ${dur % 60} min`;
    };
    document.getElementById('napStartTime').addEventListener('change', calcNapDuration);
    document.getElementById('napEndTime').addEventListener('change', calcNapDuration);

    // Log nap
    document.getElementById('btnLogNap').addEventListener('click', async () => {
        const startTime = document.getElementById('napStartTime').value;
        const endTime = document.getElementById('napEndTime').value;
        const napDate = document.getElementById('napLogDate').value;
        if (!startTime || !endTime) return;

        const [sh, sm] = startTime.split(':').map(Number);
        const [eh, em] = endTime.split(':').map(Number);
        let startMin = sh * 60 + sm;
        let endMin = eh * 60 + em;
        if (endMin <= startMin) endMin += 1440;
        const durationMinutes = endMin - startMin;

        await db.sleepLogs.add({
            date: napDate,
            type: 'nap',
            bedtime: startTime,
            wakeTime: endTime,
            durationMinutes: durationMinutes,
            quality: 0,
            notes: ''
        });

        showToast('Nap logged');
        loadSleepHistory();
        loadSleepStats();
        loadSleepLogHistory();
        backupAllData();
    });
}

async function loadSleepHistory() {
    const allSleep = await db.sleepLogs.toArray();

    const dates = [], labels = [], sleepData = [], napData = [];
    const dayNames = ['S','M','T','W','T','F','S'];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const ds = fmtDate(d);
        dates.push(ds);
        labels.push(dayNames[d.getDay()]);
        const daySleeps = allSleep.filter(s => s.date === ds && (s.type || 'sleep') === 'sleep');
        const dayNaps = allSleep.filter(s => s.date === ds && s.type === 'nap');
        const sleepHrs = daySleeps.reduce((acc, s) => acc + s.durationMinutes, 0) / 60;
        const napHrs = dayNaps.reduce((acc, s) => acc + s.durationMinutes, 0) / 60;
        sleepData.push(parseFloat(sleepHrs.toFixed(2)));
        napData.push(parseFloat(napHrs.toFixed(2)));
    }

    if (sleepChartInstance) sleepChartInstance.destroy();
    sleepChartInstance = new Chart(document.getElementById('sleepHistoryChart'), {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'Sleep',
                    data: sleepData,
                    backgroundColor: (ctx) => {
                        const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                        gradient.addColorStop(0, 'rgba(147,51,234,0.7)');
                        gradient.addColorStop(1, 'rgba(147,51,234,0.1)');
                        return gradient;
                    },
                    borderRadius: 6, borderSkipped: false, barPercentage: 0.55, categoryPercentage: 0.8
                },
                {
                    label: 'Nap',
                    data: napData,
                    backgroundColor: 'rgba(147,51,234,0.25)',
                    borderRadius: 6, borderSkipped: false, barPercentage: 0.55, categoryPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: true, labels: { color: '#888888', font: { size: 10 } } } },
            scales: {
                y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Hours', color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#888888', font: { family: "'Space Mono', monospace", size: 10 } } },
                x: { stacked: true, grid: { display: false }, ticks: { color: '#888888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
            }
        }
    });
}

async function loadSleepStats() {
    const allSleep = await db.sleepLogs.toArray();
    // Filter sleep vs nap entries for last 7 days
    const last7Sleep = [];
    const last7Naps = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const ds = fmtDate(d);
        const daySleeps = allSleep.filter(s => s.date === ds && (s.type || 'sleep') === 'sleep');
        const dayNaps = allSleep.filter(s => s.date === ds && s.type === 'nap');
        last7Sleep.push(...daySleeps);
        last7Naps.push(...dayNaps);
    }

    // Avg nightly sleep (excludes naps)
    if (last7Sleep.length === 0) {
        document.getElementById('sleepAvgDuration').textContent = '—';
        document.getElementById('sleepAvgBedtime').textContent = '—';
        document.getElementById('sleepAvgWakeTime').textContent = '—';
        document.getElementById('sleepBestNight').textContent = '—';
    } else {
        const avgDuration = last7Sleep.reduce((a, b) => a + b.durationMinutes, 0) / last7Sleep.length;
        const hrs = Math.floor(avgDuration / 60); const mins = Math.round(avgDuration % 60);
        document.getElementById('sleepAvgDuration').textContent = `${hrs}h ${mins}m`;

        const bedMins = last7Sleep.map(s => { const [h, m] = s.bedtime.split(':').map(Number); return h < 12 ? h * 60 + m + 1440 : h * 60 + m; });
        const avgBed = Math.round(bedMins.reduce((a, b) => a + b, 0) / bedMins.length) % 1440;
        document.getElementById('sleepAvgBedtime').textContent = `${String(Math.floor(avgBed / 60)).padStart(2, '0')}:${String(avgBed % 60).padStart(2, '0')}`;

        const wakeMins = last7Sleep.map(s => { const [h, m] = s.wakeTime.split(':').map(Number); return h * 60 + m; });
        const avgWake = Math.round(wakeMins.reduce((a, b) => a + b, 0) / wakeMins.length);
        document.getElementById('sleepAvgWakeTime').textContent = `${String(Math.floor(avgWake / 60)).padStart(2, '0')}:${String(avgWake % 60).padStart(2, '0')}`;

        const best = last7Sleep.reduce((a, b) => a.durationMinutes > b.durationMinutes ? a : b);
        document.getElementById('sleepBestNight').textContent = `${Math.floor(best.durationMinutes / 60)}h ${best.durationMinutes % 60}m`;
    }

    // Avg daily nap
    if (last7Naps.length === 0) {
        document.getElementById('sleepAvgNap').textContent = '—';
    } else {
        // Group naps by date, get total per day, then average
        const napByDate = {};
        last7Naps.forEach(n => { napByDate[n.date] = (napByDate[n.date] || 0) + n.durationMinutes; });
        const napDays = Object.values(napByDate);
        const avgNap = napDays.reduce((a, b) => a + b, 0) / napDays.length;
        const nh = Math.floor(avgNap / 60); const nm = Math.round(avgNap % 60);
        document.getElementById('sleepAvgNap').textContent = `${nh}h ${nm}m`;
    }
}

// ─── Sleep Log History (with delete, nap badge) ───
async function loadSleepLogHistory() {
    const allSleep = await db.sleepLogs.orderBy('date').reverse().toArray();
    const container = document.getElementById('sleepLogHistory');
    container.innerHTML = '';

    if (allSleep.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">🌙</div><div class="empty-text">No sleep logged yet. Add your first entry above.</div></div>';
        return;
    }

    allSleep.forEach(entry => {
        const hrs = Math.floor(entry.durationMinutes / 60);
        const mins = entry.durationMinutes % 60;
        const isNap = entry.type === 'nap';
        const stars = isNap ? '' : ('★'.repeat(entry.quality || 0) + '☆'.repeat(5 - (entry.quality || 0)));
        const napBadge = isNap ? '<span class="nap-badge">NAP</span> ' : '';
        const el = document.createElement('div');
        el.className = 'sleep-log-entry' + (isNap ? ' nap-entry' : '');
        el.innerHTML = `
            <div class="sle-info">
                <div class="sle-date">${napBadge}${fmtDatePretty(entry.date)}</div>
                <div class="sle-times">${entry.bedtime} → ${entry.wakeTime} · ${hrs}h ${mins}m</div>
                ${stars ? `<div class="sle-quality">${stars}${entry.notes ? ' · ' + DOMPurify.sanitize(entry.notes) : ''}</div>` : ''}
            </div>
            <button class="sle-delete" data-id="${entry.id}" title="Delete">🗑</button>
        `;
        container.appendChild(el);
    });

    container.querySelectorAll('.sle-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (confirm('Delete this entry?')) {
                await db.sleepLogs.delete(parseInt(btn.dataset.id));
                loadSleepLogHistory();
                loadSleepHistory();
                loadSleepStats();
                showToast('Entry deleted');
                backupAllData();
            }
        });
    });
}


// ─── Export / Import Data ───
function initDataManagement() {
    document.getElementById('btnExportData').addEventListener('click', async () => {
        try {
            const data = await exportAllData();
            const json = JSON.stringify(data, null, 2);
            // Try Capacitor Filesystem first
            try {
                await Filesystem.writeFile({ path: 'vira_export.json', data: json, directory: Directory.Documents, encoding: Encoding.UTF8 });
                showToast('Data exported to Documents');
            } catch {
                // Fallback: browser download
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = 'vira_export.json'; a.click();
                URL.revokeObjectURL(url);
                showToast('Data exported');
            }
        } catch (e) { alert('Export failed: ' + e.message); }
    });

    document.getElementById('btnImportData').addEventListener('click', () => document.getElementById('importFileInput').click());

    document.getElementById('importFileInput').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!confirm('This will replace ALL existing data with the backup. Continue?')) { e.target.value = ''; return; }
        try {
            const text = await file.text();
            const backup = JSON.parse(text);
            const count = await importAllData(backup);
            showToast(`Imported ${count} records`);
            // Refresh all views
            await initDashboard();
            loadSleepHistory(); loadSleepStats(); loadSleepLogHistory();
        } catch (err) { alert('Import failed: ' + err.message); }
        e.target.value = '';
    });
}

// ─── CSV Export / Import ───
function escapeCSV(val) {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
}

async function generateCSV() {
    const lines = [];
    // Section: Food Logs
    lines.push('=== FOOD LOGS ===');
    lines.push('Date,MealType,FoodName,Calories,Protein(g),Carbs(g),Fat(g),ServingSize,Servings');
    const foodLogs = await db.foodLogs.orderBy('date').toArray();
    foodLogs.forEach(l => {
        lines.push([l.date, l.mealType, escapeCSV(l.name), Math.round(l.calories * l.servings), Math.round(l.protein * l.servings), Math.round(l.carbs * l.servings), Math.round(l.fat * l.servings), l.servingSize, l.servings].join(','));
    });
    lines.push('');

    // Section: Water Logs
    lines.push('=== WATER LOGS ===');
    lines.push('Date,Glasses,Liters');
    const waterLogs = await db.waterLogs.orderBy('date').toArray();
    waterLogs.forEach(w => {
        lines.push([w.date, w.glasses, (w.glasses * 0.25).toFixed(2)].join(','));
    });
    lines.push('');

    // Section: Sleep Logs
    lines.push('=== SLEEP LOGS ===');
    lines.push('Date,Bedtime,WakeTime,DurationMinutes,Quality(1-5),Notes');
    const sleepLogs = await db.sleepLogs.orderBy('date').toArray();
    sleepLogs.forEach(s => {
        lines.push([s.date, s.bedtime, s.wakeTime, s.durationMinutes, s.quality, escapeCSV(s.notes || '')].join(','));
    });
    lines.push('');

    // Section: Workout Logs
    lines.push('=== WORKOUT LOGS ===');
    lines.push('Date,Completed,Comments');
    const workoutLogs = await db.workoutLogs.orderBy('date').toArray();
    workoutLogs.forEach(w => {
        lines.push([w.date, w.isCompleted ? 'Yes' : 'No', escapeCSV(w.comments || '')].join(','));
    });
    lines.push('');

    // Section: Custom Foods
    lines.push('=== CUSTOM FOODS ===');
    lines.push('Name,Brand,ServingSize,ServingUnit,Calories,Protein(g),Carbs(g),Fat(g)');
    const customFoods = await db.customFoods.toArray();
    customFoods.forEach(f => {
        lines.push([escapeCSV(f.name), escapeCSV(f.brand || ''), f.servingSize, f.servingUnit || 'g', f.calories, f.protein, f.carbs, f.fat].join(','));
    });

    return lines.join('\n');
}

function parseCSVAndImport(csvText) {
    const lines = csvText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const result = { foodLogs: [], waterLogs: [], sleepLogs: [], workoutLogs: [], customFoods: [] };
    let currentSection = null;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('=== FOOD LOGS')) { currentSection = 'food'; continue; }
        if (line.startsWith('=== WATER LOGS')) { currentSection = 'water'; continue; }
        if (line.startsWith('=== SLEEP LOGS')) { currentSection = 'sleep'; continue; }
        if (line.startsWith('=== WORKOUT LOGS')) { currentSection = 'workout'; continue; }
        if (line.startsWith('=== CUSTOM FOODS')) { currentSection = 'custom'; continue; }
        if (line.startsWith('Date,') || line.startsWith('Name,')) continue; // skip headers

        // Parse CSV line respecting quoted fields
        const fields = [];
        let current = '';
        let inQuotes = false;
        for (let c = 0; c < line.length; c++) {
            if (line[c] === '"') {
                if (inQuotes && line[c + 1] === '"') { current += '"'; c++; }
                else { inQuotes = !inQuotes; }
            } else if (line[c] === ',' && !inQuotes) {
                fields.push(current); current = '';
            } else {
                current += line[c];
            }
        }
        fields.push(current);

        try {
            if (currentSection === 'food' && fields.length >= 9) {
                result.foodLogs.push({
                    date: fields[0], mealType: fields[1], name: fields[2],
                    calories: parseFloat(fields[3]) || 0, protein: parseFloat(fields[4]) || 0,
                    carbs: parseFloat(fields[5]) || 0, fat: parseFloat(fields[6]) || 0,
                    servingSize: parseFloat(fields[7]) || 100, servings: parseFloat(fields[8]) || 1
                });
            } else if (currentSection === 'water' && fields.length >= 2) {
                result.waterLogs.push({ date: fields[0], glasses: parseInt(fields[1]) || 0 });
            } else if (currentSection === 'sleep' && fields.length >= 5) {
                result.sleepLogs.push({
                    date: fields[0], bedtime: fields[1], wakeTime: fields[2],
                    durationMinutes: parseInt(fields[3]) || 0, quality: parseInt(fields[4]) || 3,
                    notes: fields[5] || ''
                });
            } else if (currentSection === 'workout' && fields.length >= 2) {
                result.workoutLogs.push({
                    date: fields[0], isCompleted: fields[1] === 'Yes',
                    comments: fields[2] || '', phaseId: '1', weekId: '1', dayId: '1', rpe: 0
                });
            } else if (currentSection === 'custom' && fields.length >= 8) {
                result.customFoods.push({
                    name: fields[0], brand: fields[1],
                    servingSize: parseFloat(fields[2]) || 100, servingUnit: fields[3] || 'g',
                    calories: parseFloat(fields[4]) || 0, protein: parseFloat(fields[5]) || 0,
                    carbs: parseFloat(fields[6]) || 0, fat: parseFloat(fields[7]) || 0,
                    category: 'Custom'
                });
            }
        } catch (e) { console.warn('[CSV] Skipping malformed line:', line); }
    }
    return result;
}

function initCSVManagement() {
    // Export CSV
    document.getElementById('btnExportCSV').addEventListener('click', async () => {
        try {
            const csv = await generateCSV();
            const timestamp = new Date().toISOString().slice(0, 10);
            const filename = `vira_logs_${timestamp}.csv`;
            // Try Capacitor Filesystem first (saves to Documents for user to find)
            try {
                await Filesystem.writeFile({ path: filename, data: csv, directory: Directory.Documents, encoding: Encoding.UTF8 });
                showToast(`CSV saved to Documents/${filename}`);
            } catch {
                // Fallback: browser download with file picker
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = filename; a.click();
                URL.revokeObjectURL(url);
                showToast('CSV exported');
            }
        } catch (e) { alert('CSV Export failed: ' + e.message); }
    });

    // Import CSV
    document.getElementById('btnImportCSV').addEventListener('click', () => document.getElementById('importCSVInput').click());

    document.getElementById('importCSVInput').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!confirm('Import CSV data? This will ADD to existing data (not replace).')) { e.target.value = ''; return; }
        try {
            const text = await file.text();
            const parsed = parseCSVAndImport(text);
            let totalImported = 0;
            if (parsed.foodLogs.length) {
                // For food logs from CSV, servings is already baked in (calories are total), so set servings=1
                await db.foodLogs.bulkAdd(parsed.foodLogs.map(l => ({ ...l, servings: 1 })));
                totalImported += parsed.foodLogs.length;
            }
            if (parsed.waterLogs.length) {
                await db.waterLogs.bulkPut(parsed.waterLogs);
                totalImported += parsed.waterLogs.length;
            }
            if (parsed.sleepLogs.length) {
                await db.sleepLogs.bulkPut(parsed.sleepLogs);
                totalImported += parsed.sleepLogs.length;
            }
            if (parsed.workoutLogs.length) {
                await db.workoutLogs.bulkPut(parsed.workoutLogs);
                totalImported += parsed.workoutLogs.length;
            }
            if (parsed.customFoods.length) {
                await db.customFoods.bulkAdd(parsed.customFoods);
                totalImported += parsed.customFoods.length;
            }
            showToast(`Imported ${totalImported} CSV records`);
            await initDashboard();
            loadSleepHistory(); loadSleepStats(); loadSleepLogHistory();
            backupAllData();
        } catch (err) { alert('CSV Import failed: ' + err.message); }
        e.target.value = '';
    });
}

// ─── Plan Sub-Tabs ───
function initPlanSubTabs() {
    let editMode = false;
    const editBtn = document.getElementById('btnEditMode');
    
    document.querySelectorAll('#planSubTabs .phase-tab[data-plan-target]').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-plan-target');
            document.querySelectorAll('#planSubTabs .phase-tab[data-plan-target]').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#view-plan > .phase-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
    });
    
    // Edit mode toggle
    editBtn.addEventListener('click', () => {
        editMode = !editMode;
        const roadmapCard = document.getElementById('customRoadmapList').closest('.card');
        const addBtns = document.getElementById('roadmapAddBtns');
        if (editMode) {
            editBtn.classList.add('active');
            roadmapCard.classList.add('edit-mode');
            addBtns.style.display = 'flex';
        } else {
            editBtn.classList.remove('active');
            roadmapCard.classList.remove('edit-mode');
            addBtns.style.display = 'none';
        }
    });
}

// ─── Ported Section Interactivity ───
function initPortedSectionHandlers() {
    document.addEventListener('click', (e) => {
        const exBlock = e.target.closest('.exercise-block');
        if (exBlock) { exBlock.classList.toggle('open'); }
        const mealBlock = e.target.closest('.meal-block');
        if (mealBlock) { mealBlock.classList.toggle('open'); }
    });
}

// ─── Navigation ───
function initNav() {
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
            
            if (target === 'view-analytics') initAnalytics();
            if (target === 'view-nutrition') { loadDailyLog(currentFoodLogDate); loadMacroHistory(); loadRecentFoods(); }
            if (target === 'view-sleep') { loadSleepHistory(); loadSleepStats(); loadSleepLogHistory(); }
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // "View Full Sleep Data" link navigates to SLEEP tab
    document.getElementById('btnViewFullSleep')?.addEventListener('click', () => {
        document.querySelector('[data-target="view-sleep"]').click();
    });
}

// ─── Workout Complete Button ───
function initWorkoutComplete() {
    document.getElementById('btnCompleteWorkout').addEventListener('click', async () => {
        const dateInput = document.getElementById('workoutLogDate');
        const targetDate = dateInput.value || getToday();
        const existing = await db.workoutLogs.get(targetDate);
        
        if (existing && existing.isCompleted) {
            // Unmark
            if (confirm('Unmark this workout as completed?')) {
                await db.workoutLogs.delete(targetDate);
                showToast('Workout unmarked');
                await updateWorkoutButton();
                backupAllData();
            }
        } else {
            await db.workoutLogs.put({ date: targetDate, phaseId: '1', weekId: '1', dayId: '1', isCompleted: true, comments: '', rpe: 0 });
            showToast('Workout completed!');
            await updateWorkoutButton();
            checkWorkoutBadge();
            backupAllData();
        }
    });
}

// ─── Keyboard Handling ───
function initKeyboardHandling() {
    document.querySelectorAll('input[type="text"], input[type="number"], input[type="search"]').forEach(input => {
        input.addEventListener('focus', () => {
            setTimeout(() => input.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
        });
    });
}

// ─── Pull-to-Refresh ───
function initPullToRefresh() {
    let startY = 0;
    let pulling = false;

    document.addEventListener('touchstart', (e) => {
        if (window.scrollY === 0) { startY = e.touches[0].clientY; pulling = true; }
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (!pulling) return;
        const diff = e.touches[0].clientY - startY;
        if (diff > 100) { pulling = false; refreshCurrentView(); }
    }, { passive: true });

    document.addEventListener('touchend', () => { pulling = false; });
}

async function refreshCurrentView() {
    const activeView = document.querySelector('.app-view.active');
    if (!activeView) return;
    showToast('Refreshing...');
    const id = activeView.id;
    if (id === 'view-dashboard') await initDashboard();
    else if (id === 'view-nutrition') { loadDailyLog(currentFoodLogDate); loadMacroHistory(); }
    else if (id === 'view-analytics') await initAnalytics();
    else if (id === 'view-sleep') { loadSleepHistory(); loadSleepStats(); loadSleepLogHistory(); }
}

// ─── Boot ───
window.onload = async () => {
    // Always dark mode
    document.documentElement.removeAttribute('data-theme');

    await ensureInstallDate();
    
    // DB restore check
    const dbCheck = await restoreCheck();
    if (dbCheck) console.log('[Vira] DB check passed');
    
    const restored = await restoreFromBackup();
    if (restored) console.log('[Vira] Data restored from backup file');
    
    // Seed default roadmap from PhasesDb if empty
    await seedDefaultRoadmap();
    
    await updatePhaseDisplay();
    initNav();
    await initDashboard();
    initWaterHandlers();
    renderFoodSearch();
    initFoodDatePicker();
    loadDailyLog();
    loadMacroHistory();
    initHistoryNav();
    loadWaterHistory();
    initWaterHistoryNav();
    loadRecentFoods();
    
    // Custom Roadmap + Schedule
    initRoadmapHandlers();
    await renderCustomRoadmap();
    await populateSchedulePhaseSelect();
    initScheduleHandlers();
    await loadScheduleForContext();
    await populateHeatmapPhaseFilter();
    
    setupHeatmapNav();
    initRangeSelector();
    initPlanSubTabs();
    initPortedSectionHandlers();
    initWorkoutComplete();
    initSleepTracker();
    loadSleepHistory();
    loadSleepStats();
    loadSleepLogHistory();

    initChartDetailView();
    initDataManagement();
    initCSVManagement();
    initKeyboardHandling();
    initPullToRefresh();

};

window.stressTestDb = async () => {
    console.log('Stress Test: 1000 entries across 30 days');
    for (let i = 0; i < 1000; i++) {
        const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random() * 30));
        await db.foodLogs.add({ date: fmtDate(d), mealType: 'Snack', foodId: '0', name: 'StressTest ' + i, calories: 10 + Math.random() * 50, protein: 1 + Math.random() * 5, carbs: 2, fat: 0.5, servingSize: 10, servings: 1 });
    }
    console.log('Done — open Analytics to see lifetime data');
};
