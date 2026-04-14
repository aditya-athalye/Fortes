import { db, ensureInstallDate, getInstallDate } from './db.js';
import DOMPurify from 'dompurify';
import Chart from 'chart.js/auto';
import FoodDb from './data/food_db.json';
import PhasesDb from './data/phases_db.json';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

// ─── External Backup System ───
const BACKUP_FILE = 'vira_backup.json';

async function backupAllData() {
    try {
        const foodLogs = await db.foodLogs.toArray();
        const waterLogs = await db.waterLogs.toArray();
        const workoutLogs = await db.workoutLogs.toArray();
        const customFoods = await db.customFoods.toArray();
        const metricsLogs = await db.metricsLogs.toArray();
        const appMeta = await db.appMeta.toArray();
        const recentFoods = await db.recentFoods.toArray();

        const backup = {
            version: 3,
            timestamp: new Date().toISOString(),
            foodLogs,
            waterLogs,
            workoutLogs,
            customFoods,
            metricsLogs,
            appMeta,
            recentFoods
        };

        await Filesystem.writeFile({
            path: BACKUP_FILE,
            data: JSON.stringify(backup),
            directory: Directory.Documents,
            encoding: Encoding.UTF8
        });
        console.log('[Vira] Backup saved to Documents/' + BACKUP_FILE);
    } catch (e) {
        console.warn('[Vira] Backup failed:', e.message);
    }
}

async function restoreFromBackup() {
    try {
        const existingLogs = await db.foodLogs.count();
        const existingWater = await db.waterLogs.count();
        if (existingLogs > 0 || existingWater > 0) {
            console.log('[Vira] DB has data, skipping restore');
            return false;
        }

        const result = await Filesystem.readFile({
            path: BACKUP_FILE,
            directory: Directory.Documents,
            encoding: Encoding.UTF8
        });

        const backup = JSON.parse(result.data);
        console.log('[Vira] Restoring backup from', backup.timestamp);

        if (backup.foodLogs?.length) await db.foodLogs.bulkAdd(backup.foodLogs.map(l => { delete l.id; return l; }));
        if (backup.waterLogs?.length) await db.waterLogs.bulkPut(backup.waterLogs);
        if (backup.workoutLogs?.length) await db.workoutLogs.bulkPut(backup.workoutLogs);
        if (backup.customFoods?.length) await db.customFoods.bulkAdd(backup.customFoods.map(f => { delete f.id; return f; }));
        if (backup.metricsLogs?.length) await db.metricsLogs.bulkPut(backup.metricsLogs);
        if (backup.appMeta?.length) await db.appMeta.bulkPut(backup.appMeta);
        if (backup.recentFoods?.length) await db.recentFoods.bulkAdd(backup.recentFoods.map(r => { delete r.id; return r; }));

        console.log('[Vira] Restore complete!');
        return true;
    } catch (e) {
        console.log('[Vira] No backup found or restore failed:', e.message);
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
    document.getElementById('waterCount').textContent = waterEntry ? waterEntry.glasses : 0;

    const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date());
    const phase1Workouts = PhasesDb[0].workouts;
    const todayWorkout = phase1Workouts.find(w => w.day === dayName);
    if (todayWorkout) {
        document.getElementById('todayWorkoutCard').innerHTML = `<strong>${DOMPurify.sanitize(todayWorkout.type)}:</strong> ${DOMPurify.sanitize(todayWorkout.desc)}`;
    }
}

// ─── Water ───
async function initWaterHandlers() {
    const today = getToday();
    const updateWater = async (inc) => {
        let entry = await db.waterLogs.get(today);
        let n = (entry ? entry.glasses : 0) + inc;
        if (n < 0) n = 0;
        await db.waterLogs.put({ date: today, glasses: n });
        document.getElementById('waterCount').textContent = n;
        backupAllData();
    };
    document.getElementById('btnAddWater').addEventListener('click', () => updateWater(1));
    document.getElementById('btnRemoveWater').addEventListener('click', () => updateWater(-1));
}

// ─── Water History (Samsung-Style) ───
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
    const waterData = dates.map(d => waterByDate[d] || 0);
    const stripContainer = document.getElementById('waterStripDates');
    stripContainer.innerHTML = '';
    let weekTotal = 0, weekDays = 0;
    dates.forEach((dateStr, idx) => {
        const d = new Date(dateStr);
        const glasses = waterByDate[dateStr] || 0;
        if (glasses > 0) { weekTotal += glasses; weekDays++; }
        const item = document.createElement('div');
        item.className = `strip-date-item${dateStr === today ? ' active' : ''}${glasses > 0 ? ' has-data' : ''}`;
        item.innerHTML = `<span class="strip-day">${dayNames[d.getDay()]}</span><span class="strip-num">${d.getDate()}</span>`;
        item.addEventListener('click', () => {
            document.getElementById('waterDetailDate').textContent = dateStr === today ? 'Today' : d.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' });
            document.getElementById('waterDetailGlasses').textContent = glasses > 0 ? `${glasses} glasses (${glasses * 250}ml)` : '—';
            stripContainer.querySelectorAll('.strip-date-item').forEach(s => s.classList.remove('active'));
            item.classList.add('active');
        });
        stripContainer.appendChild(item);
    });
    const todayGlasses = waterByDate[today] || 0;
    document.getElementById('waterDetailDate').textContent = 'Today';
    document.getElementById('waterDetailGlasses').textContent = todayGlasses > 0 ? `${todayGlasses} glasses (${todayGlasses * 250}ml)` : '—';
    document.getElementById('waterWeekAvg').textContent = weekDays > 0 ? Math.round(weekTotal / weekDays) : 0;
    if (waterChartInstance) waterChartInstance.destroy();
    waterChartInstance = new Chart(document.getElementById('waterHistoryChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Glasses',
                data: waterData,
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                    gradient.addColorStop(0, 'rgba(0,212,255,0.8)');
                    gradient.addColorStop(1, 'rgba(0,212,255,0.15)');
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
            plugins: { legend: { display: false }, tooltip: { backgroundColor: '#181818', borderColor: '#2a2a2a', borderWidth: 1, titleColor: '#00d4ff', bodyColor: '#f0f0f0', padding: 12 } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', stepSize: 1, font: { family: "'Space Mono', monospace", size: 10 } } },
                x: { grid: { display: false }, ticks: { color: '#888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } }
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
            container.innerHTML = '<div style="color:#666; font-size:13px; margin-top:8px;">No foods found. Try adding a custom food!</div>';
        }
        allResults.forEach(food => {
            const el = document.createElement('div');
            el.className = 'result-item';
            const isCustom = food.id && typeof food.id === 'number';
            const badge = isCustom ? '<span style="font-size:10px; color:#e8ff00; border:1px solid #e8ff00; padding:2px 4px; border-radius:3px; margin-left:6px;">Custom</span>' : '';
            const cat = food.category ? `<span style="font-size:9px; color:var(--dim); margin-left:6px;">${food.category}</span>` : '';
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

    // Also trigger search on Enter key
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
    
    const newFood = {
        name: name,
        brand: DOMPurify.sanitize(document.getElementById('customFoodBrand').value) || '',
        servingSize: parseFloat(document.getElementById('customFoodServingSize').value) || 100,
        servingUnit: DOMPurify.sanitize(document.getElementById('customFoodServingUnit').value) || 'g',
        calories: parseFloat(document.getElementById('customFoodCal').value) || 0,
        protein: parseFloat(document.getElementById('customFoodPro').value) || 0,
        carbs: parseFloat(document.getElementById('customFoodCarb').value) || 0,
        fat: parseFloat(document.getElementById('customFoodFat').value) || 0,
        fiber: parseFloat(document.getElementById('customFoodFiber').value) || 0,
        sugar: parseFloat(document.getElementById('customFoodSugar').value) || 0,
        category: 'Custom'
    };
    
    await db.customFoods.add(newFood);
    
    // Clear inputs and close
    document.querySelectorAll('#customFoodModal input').forEach(inp => {
        if(inp.type === 'number') inp.value = inp.id === 'customFoodServingSize' ? '100' : '';
        else inp.value = inp.id === 'customFoodServingUnit' ? 'g' : '';
    });
    
    document.getElementById('customFoodModal').classList.remove('active');
    
    // Automatically trigger search to show the newly added item
    document.getElementById('foodSearch').value = name;
    document.getElementById('btnSearch').click();
    backupAllData();
});

// ─── My Foods Modal ───
document.getElementById('btnOpenMyFoods').addEventListener('click', async () => {
    const myFoods = await db.customFoods.toArray();
    const container = document.getElementById('myFoodsList');
    container.innerHTML = '';
    
    if (myFoods.length === 0) {
        container.innerHTML = '<div style="color:var(--dim); font-size:13px; padding:12px 0;">No custom foods yet. Create one!</div>';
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

        // Delete handlers
        container.querySelectorAll('[data-delete-id]').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (confirm('Delete this custom food?')) {
                    await db.customFoods.delete(parseInt(btn.dataset.deleteId));
                    document.getElementById('btnOpenMyFoods').click(); // Refresh
                }
            });
        });

        // Quick add handlers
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
    backupAllData();
});

async function loadDailyLog(dateStr) {
    if (!dateStr) dateStr = getToday();
    const logs = await db.foodLogs.where('date').equals(dateStr).toArray();
    const container = document.getElementById('dailyFoodLog');
    container.innerHTML = '';
    
    const isToday = dateStr === getToday();
    const d = new Date(dateStr);
    const title = isToday ? "Today's Log" : `Log for ${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;
    document.getElementById('foodLogTitle').textContent = title;
    
    if (logs.length === 0) {
        container.innerHTML = `<div style="color:var(--dim); font-size:13px; padding:12px 0;">No entries for this date.</div>`;
        return;
    }
    
    logs.forEach(log => {
        const el = document.createElement('div');
        el.className = 'food-log-item';
        el.innerHTML = `<div class="fl-meta"><div class="fl-name">${DOMPurify.sanitize(log.name)}</div><div class="fl-serve">${log.servings} x ${log.servingSize}g (${log.mealType})</div></div><div class="fl-cals">${Math.round(log.calories * log.servings)} <span style="font-size:10px">kcal</span></div>`;
        container.appendChild(el);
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

// ─── Samsung-Style Macro History (Unlimited, All Time) ───
let historyChartInstance = null;
let historyWeekOffset = 0; // 0 = current week, 1 = last week, etc.

async function loadMacroHistory() {
    const allLogs = await db.foodLogs.toArray();
    const today = getToday();
    
    // Calculate the 7-day window based on offset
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
    
    // Render date strip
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
        
        // Date strip item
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
    
    // Update week summary
    const weekAvg = weekDaysWithData > 0 ? Math.round(weekTotalCals / weekDaysWithData) : 0;
    document.getElementById('histWeekAvgCal').textContent = weekAvg;
    
    // Show today's detail by default
    const todayLogs = logsByDate[today] || [];
    showDayDetail(today, todayLogs);
    
    // Render chart
    if (historyChartInstance) historyChartInstance.destroy();
    
    historyChartInstance = new Chart(document.getElementById('historyChart'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Fat',
                    data: fatData,
                    backgroundColor: '#ff8c00',
                    borderRadius: 0,
                    borderSkipped: 'bottom',
                    barPercentage: 0.55,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Carbs',
                    data: carbData,
                    backgroundColor: '#e8ff00',
                    borderRadius: 0,
                    borderSkipped: 'bottom',
                    barPercentage: 0.55,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Protein',
                    data: proData,
                    backgroundColor: '#00d4ff',
                    borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
                    borderSkipped: 'bottom',
                    barPercentage: 0.55,
                    categoryPercentage: 0.8
                }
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
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#181818',
                    borderColor: '#2a2a2a',
                    borderWidth: 1,
                    titleFont: { family: "'Barlow Condensed', sans-serif", size: 14 },
                    bodyFont: { family: "'Space Mono', monospace", size: 11 },
                    titleColor: '#e8ff00',
                    bodyColor: '#f0f0f0',
                    padding: 12,
                }
            },
            scales: {
                y: { 
                    stacked: true, 
                    beginAtZero: true, 
                    grid: { color: 'rgba(255,255,255,0.04)' }, 
                    ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 10 } } 
                },
                x: { 
                    stacked: true, 
                    grid: { display: false }, 
                    ticks: { color: '#888', font: { family: "'Barlow Condensed', sans-serif", size: 14, weight: '600' } } 
                }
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
    document.getElementById('historyStripPrev').addEventListener('click', () => {
        historyWeekOffset++;
        loadMacroHistory();
    });
    document.getElementById('historyStripNext').addEventListener('click', () => {
        if (historyWeekOffset > 0) {
            historyWeekOffset--;
            loadMacroHistory();
        }
    });
}

// ─── Workouts ───
function initWorkouts() {
    const select = document.getElementById('phaseSelect');
    const render = (i) => {
        const phase = PhasesDb[i];
        const c = document.getElementById('phaseWorkouts');
        c.innerHTML = `<h3>${phase.name} (${phase.duration})</h3>`;
        phase.workouts.forEach(w => {
            c.innerHTML += `<div class="workout-day-item"><div class="workout-day-header"><span class="wd-day">${w.day}</span><span class="wd-type" style="color:var(--accent2)">${w.type}</span></div><div class="workout-info">${w.desc}</div></div>`;
        });
    };
    select.addEventListener('change', e => render(e.target.value - 1));
    render(0);
}

// ─── Analytics: Lifetime Engine ───
let chartCalInstance = null;
let chartMacrosInstance = null;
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
    const daysMissed = totalDays - daysLogged;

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
    document.getElementById('statDaysMissed').textContent = daysMissed;
    document.getElementById('statCurrentStreak').textContent = currentStreak;
    document.getElementById('statLongestStreak').textContent = longestStreak + ' days';
    document.getElementById('logRateBar').style.width = logRate + '%';
    document.getElementById('logRatePct').textContent = logRate + '%';
    document.getElementById('workoutRateBar').style.width = workoutRate + '%';
    document.getElementById('workoutRatePct').textContent = workoutRate + '%';

    renderHeatmap(heatmapMonth, foodDatesSet, workoutDatesSet);
    renderRangeCharts(currentRange);
}

// ─── Heatmap ───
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
}

// ─── Heatmap Navigation ───
let heatmapFoodDates = new Set();
let heatmapWorkoutDates = new Set();

async function setupHeatmapNav() {
    const allFoodLogs = await db.foodLogs.toArray();
    heatmapFoodDates = new Set(allFoodLogs.map(l => l.date));
    const allWorkoutLogs = await db.workoutLogs.toArray();
    heatmapWorkoutDates = new Set(allWorkoutLogs.filter(w => w.isCompleted).map(w => w.date));

    document.getElementById('heatmapPrev').addEventListener('click', () => {
        heatmapMonth.setMonth(heatmapMonth.getMonth() - 1);
        renderHeatmap(heatmapMonth, heatmapFoodDates, heatmapWorkoutDates);
    });
    document.getElementById('heatmapNext').addEventListener('click', () => {
        heatmapMonth.setMonth(heatmapMonth.getMonth() + 1);
        renderHeatmap(heatmapMonth, heatmapFoodDates, heatmapWorkoutDates);
    });
}

// ─── Samsung-Style Range Charts (Analytics) ───
async function renderRangeCharts(numDays) {
    const allFoodLogs = await db.foodLogs.toArray();
    const installDate = await getInstallDate();
    
    let rangeLength;
    if (numDays === 'all') {
        rangeLength = daysBetween(installDate, getToday()) + 1;
        if (rangeLength < 1) rangeLength = 7;
    } else {
        rangeLength = numDays;
    }
    
    const dates = [];
    const labels = [];
    for (let i = rangeLength - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(fmtDate(d));
        if (rangeLength <= 14) {
            labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
        } else if (rangeLength <= 31) {
            labels.push(d.getDate().toString());
        } else {
            labels.push(i % 7 === 0 ? `${d.getDate()}/${d.getMonth() + 1}` : '');
        }
    }

    const logsByDate = {};
    allFoodLogs.forEach(l => {
        if (!logsByDate[l.date]) logsByDate[l.date] = [];
        logsByDate[l.date].push(l);
    });

    const calsData = [], proData = [], carbData = [], fatData = [];
    let totalCals = 0, totalPro = 0, totalCarbs = 0, totalFats = 0, daysWithData = 0;

    for (const dt of dates) {
        const logs = logsByDate[dt] || [];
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
            totalCals += ca; totalPro += pr; totalCarbs += cb; totalFats += ft;
            daysWithData++;
        }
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
        plugins: {
            legend: { labels: { color: '#888', font: { family: "'Space Mono', monospace", size: 10 } } },
            tooltip: {
                backgroundColor: '#181818',
                borderColor: '#2a2a2a',
                borderWidth: 1,
                titleFont: { family: "'Barlow Condensed', sans-serif", size: 14 },
                bodyFont: { family: "'Space Mono', monospace", size: 11 },
                titleColor: '#e8ff00',
                bodyColor: '#f0f0f0',
                padding: 12,
            }
        },
        scales: {
            y: { stacked: true, beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 10 } } },
            x: { stacked: true, grid: { display: false }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: rangeLength <= 14 ? rangeLength : 10 } }
        }
    };

    chartCalInstance = new Chart(document.getElementById('chartCalories'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Kcal',
                data: calsData,
                backgroundColor: (ctx) => {
                    const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                    gradient.addColorStop(0, 'rgba(232,255,0,0.8)');
                    gradient.addColorStop(1, 'rgba(232,255,0,0.2)');
                    return gradient;
                },
                borderRadius: 4,
                borderSkipped: false,
                barPercentage: 0.6,
                categoryPercentage: 0.8
            }]
        },
        options: {
            ...chartConfig,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 10 } } },
                x: { grid: { display: false }, ticks: { color: '#555', font: { family: "'Space Mono', monospace", size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: rangeLength <= 14 ? rangeLength : 10 } }
            }
        }
    });

    chartMacrosInstance = new Chart(document.getElementById('chartMacros'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                { label: 'Fats (g)', data: fatData, backgroundColor: '#ff8c00', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 },
                { label: 'Carbs (g)', data: carbData, backgroundColor: '#e8ff00', borderRadius: 0, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 },
                { label: 'Protein (g)', data: proData, backgroundColor: '#00d4ff', borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 0, bottomRight: 0 }, borderSkipped: 'bottom', barPercentage: 0.6, categoryPercentage: 0.8 }
            ]
        },
        options: chartConfig
    });
}

// ─── Range Selector ───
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

// ─── Plan Sub-Tabs ───
function initPlanSubTabs() {
    document.querySelectorAll('#planSubTabs .phase-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-plan-target');
            document.querySelectorAll('#planSubTabs .phase-tab').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#view-plan > .phase-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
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
            if (target === 'view-nutrition') {
                loadDailyLog(currentFoodLogDate);
                loadMacroHistory();
                loadRecentFoods();
            }
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// ─── Workout Complete Button ───
function initWorkoutComplete() {
    document.getElementById('btnCompleteWorkout').addEventListener('click', async () => {
        const today = getToday();
        const existing = await db.workoutLogs.get(today);
        if (existing) {
            alert('Already marked complete for today!');
            return;
        }
        await db.workoutLogs.put({
            date: today, phaseId: '1', weekId: '1', dayId: '1',
            isCompleted: true, comments: '', rpe: 0
        });
        const btn = document.getElementById('btnCompleteWorkout');
        btn.textContent = '✓ Completed';
        btn.style.background = '#00ff80';
        btn.style.color = '#0a0a0a';
        backupAllData();
    });
}

// ─── Boot ───
window.onload = async () => {
    await ensureInstallDate();
    // Attempt restore from external backup if DB is empty (app was reinstalled)
    const restored = await restoreFromBackup();
    if (restored) console.log('[Vira] Data restored from backup file');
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
    initWorkouts();
    setupHeatmapNav();
    initRangeSelector();
    initPlanSubTabs();
    initPortedSectionHandlers();
    initWorkoutComplete();
};

// Exposed stress test
window.stressTestDb = async () => {
    console.log('Stress Test: 1000 entries across 30 days');
    for (let i = 0; i < 1000; i++) {
        const d = new Date();
        d.setDate(d.getDate() - Math.floor(Math.random() * 30));
        await db.foodLogs.add({
            date: fmtDate(d), mealType: 'Snack', foodId: '0', name: 'StressTest ' + i,
            calories: 10 + Math.random() * 50, protein: 1 + Math.random() * 5, carbs: 2, fat: 0.5,
            servingSize: 10, servings: 1
        });
    }
    console.log('Done — open Analytics to see lifetime data');
};
