// Main Application Logic

// 1. Theme Management
const themeToggleBtn = document.getElementById('themeToggleBtn');
let currentTheme = localStorage.getItem('app_theme') || 'light';

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        document.body.classList.remove('dark-theme');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f172a' : '#f7f9fa');
}

themeToggleBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('app_theme', currentTheme);
    applyTheme(currentTheme);
});

// Initialize Theme
applyTheme(currentTheme);

// 2. Navigation Management
const navItems = document.querySelectorAll('.bottom-nav .nav-item');
const views = document.querySelectorAll('.view');
const pageTitle = document.getElementById('pageTitle');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Update active nav
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        
        // Update active view
        const targetId = item.getAttribute('href').substring(1);
        views.forEach(v => {
            if (v.id === targetId) {
                v.classList.add('active');
            } else {
                v.classList.remove('active');
            }
        });

        // Update Title
        if (targetId === 'view-vakitler') pageTitle.textContent = 'Namaz Vakitleri';
        if (targetId === 'view-takvim') pageTitle.textContent = 'Takvim';
        if (targetId === 'view-gunler') pageTitle.textContent = 'Önemli Günler';
    });
});

// 3. Loading Overlay Handlers
const fullLoading = document.getElementById('fullLoading');
function showLoading() { fullLoading.classList.add('active'); }
function hideLoading() { fullLoading.classList.remove('active'); }

// 4. Vakitler Tab Logic
const gregorianDisplay = document.getElementById('gregorianDateDisplay');
const hijriDisplay = document.getElementById('hijriDateDisplay');
const prayerTimesContainer = document.getElementById('prayerTimesContainer');
const nextPrayerNameElem = document.getElementById('nextPrayerName');
const countdownTimerElem = document.getElementById('countdownTimer');

let dailyTimings = null;
let currentTimerInterval = null;

const PRAYER_NAMESLocale = {
    Imsak: 'İmsak',
    Fajr: 'Sabah',
    Sunrise: 'Güneş',
    Dhuhr: 'Öğle',
    Asr: 'İkindi',
    Sunset: 'Akşam', 
    Maghrib: 'Akşam',
    Isha: 'Yatsı'
};

function getHijriMonthTr(name) {
    if (!name) return name;
    const lower = name.toLowerCase();
    if (lower.includes("muhar")) return "Muharrem";
    if (lower.includes("safar")) return "Safer";
    if (lower.includes("rabi") && lower.includes("aww")) return "Rebiülevvel";
    if (lower.includes("rabi") && (lower.includes("thani") || lower.includes("akhir"))) return "Rebiülahir";
    if (lower.includes("jumad") && lower.includes("aww")) return "Cemaziyelevvel";
    if (lower.includes("jumad") && (lower.includes("thani") || lower.includes("akhir"))) return "Cemaziyelahir";
    if (lower.includes("rajab")) return "Recep";
    if (lower.includes("sha") && lower.includes("ban")) return "Şaban";
    if (lower.includes("ramad")) return "Ramazan";
    if (lower.includes("shaw")) return "Şevval";
    if (lower.includes("qa") && lower.includes("dah")) return "Zilkade";
    if (lower.includes("hij")) return "Zilhicce";
    return name;
}

const DISPLAY_PRAYERS = ['Imsak', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

async function refreshVakitler() {
    showLoading();
    try {
        const data = await fetchDailyTimings();
        if (data) {
            dailyTimings = data;
            renderVakitlerList(data);
            updateHeaders(data);
            startCountdownTimer(data.timings);
        } else {
            prayerTimesContainer.innerHTML = '<p style="text-align:center; padding: 20px;">Vakitler alınamadı! Konumunuzu kontrol edin.</p>';
        }
    } finally {
        hideLoading();
    }
}

function updateHeaders(data) {
    const greg = data.date.gregorian;
    const hij = data.date.hijri;
    gregorianDisplay.textContent = `${greg.day} ${greg.month.en} ${greg.year} - ${greg.weekday.en}`; // API returns EN, we could translate
    
    // Turkish translations for Months/Days
    const aylarTr = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
    const gunlerTr = { "Monday":"Pazartesi", "Tuesday":"Salı", "Wednesday":"Çarşamba", "Thursday":"Perşembe", "Friday":"Cuma", "Saturday":"Cumartesi", "Sunday":"Pazar" };
    gregorianDisplay.textContent = `${greg.day} ${aylarTr[greg.month.number - 1]} ${greg.year} ${gunlerTr[greg.weekday.en] || ''}`;

    hijriDisplay.textContent = `${hij.day} ${getHijriMonthTr(hij.month.en)} ${hij.year}`;
}

function parseTime(timeStr) {
    // API returns "04:30 (EEST)" -> clean it to "04:30"
    return timeStr.split(' ')[0];
}

function renderVakitlerList(data) {
    prayerTimesContainer.innerHTML = '';
    const timings = data.timings;
    
    DISPLAY_PRAYERS.forEach(key => {
        const time = parseTime(timings[key]);
        const div = document.createElement('div');
        div.className = 'prayer-item';
        div.setAttribute('data-key', key);
        
        div.innerHTML = `
            <span class="prayer-name">${PRAYER_NAMESLocale[key]}</span>
            <span class="prayer-time">${time}</span>
        `;
        prayerTimesContainer.appendChild(div);
    });
}

function startCountdownTimer(timings) {
    if (currentTimerInterval) clearInterval(currentTimerInterval);
    
    // Parse times into today's Datetime objects
    const now = new Date();
    let prayersToday = [];
    
    DISPLAY_PRAYERS.forEach(key => {
        if(key === 'Sunrise') return; // Geleneksel hesaplamada İmsak varken Güneş'e geri sayım yapmak yerine Öğleye sayılır fakat opsiyonel
        const [h, m] = parseTime(timings[key]).split(':');
        const rDate = new Date();
        rDate.setHours(parseInt(h), parseInt(m), 0, 0);
        prayersToday.push({ key: key, name: PRAYER_NAMESLocale[key], date: rDate });
    });
    // Add tomorrow's Fajr/Imsak for the edge case after Isha
    const tomorrowImsak = new Date();
    tomorrowImsak.setDate(tomorrowImsak.getDate() + 1);
    const [th, tm] = parseTime(timings['Imsak']).split(':');
    tomorrowImsak.setHours(parseInt(th), parseInt(tm), 0, 0);
    prayersToday.push({ key: 'Imsak_Next', name: 'İmsak', date: tomorrowImsak });

    // Ensure sorted
    prayersToday.sort((a,b) => a.date - b.date);

    function tick() {
        const currentNow = new Date();
        let nextPrayer = null;
        let currentPrayer = null;

        for (let i = 0; i < prayersToday.length; i++) {
            if (prayersToday[i].date > currentNow) {
                nextPrayer = prayersToday[i];
                if (i > 0) currentPrayer = prayersToday[i-1].key;
                break;
            }
        }

        if (!nextPrayer) return; // Should not happen with tomorrowImsak

        // Find and highlight current prayer item
        document.querySelectorAll('.prayer-item').forEach(el => {
            el.classList.remove('current', 'passed');
            if (currentPrayer === el.getAttribute('data-key')) {
                el.classList.add('current');
            } else {
               // A bit of logic to check if passed
               const elTime = parseTime(timings[el.getAttribute('data-key')]).split(':');
               const d = new Date(); d.setHours(elTime[0], elTime[1],0,0);
               if(d < currentNow) el.classList.add('passed');
            }
        });

        // Calculate diff
        const diff = nextPrayer.date - currentNow;
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / 1000 / 60) % 60);
        const secs = Math.floor((diff / 1000) % 60);

        nextPrayerNameElem.textContent = nextPrayer.name;
        countdownTimerElem.textContent = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    tick();
    currentTimerInterval = setInterval(tick, 1000);
}

// 5. Takvim Tab Logic
let currentCalDate = new Date(); // keeps chosen month/year
let currentMonthlyData = null;

const calendarMonthYear = document.getElementById('calendarMonthYear');
const calendarGrid = document.getElementById('calendarGrid');
const prevMonthBtn = document.getElementById('prevMonthBtn');
const nextMonthBtn = document.getElementById('nextMonthBtn');
const detailGregorian = document.getElementById('detailGregorian');
const detailHijri = document.getElementById('detailHijri');

async function renderCalendar() {
    showLoading();
    try {
        const year = currentCalDate.getFullYear();
        const month = currentCalDate.getMonth() + 1; // 1-12
        
        const aylarTr = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
        calendarMonthYear.textContent = `${aylarTr[month-1]} ${year}`;

        currentMonthlyData = await fetchMonthlyCalendar(year, month);
        buildCalendarGrid(year, month - 1);
    } finally {
        hideLoading();
    }
}

function buildCalendarGrid(year, monthIndex) {
    calendarGrid.innerHTML = '';
    
    // First day of month
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    
    // Day of week mapping (Pzt = 1 .. Paz = 7) for grid
    let startDayIdx = firstDay.getDay() === 0 ? 7 : firstDay.getDay(); 
    
    // empty cells before 1st day
    for(let i = 1; i < startDayIdx; i++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day empty';
        calendarGrid.appendChild(cell);
    }

    const todayDateStr = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');

    for(let d = 1; d <= lastDay.getDate(); d++) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day';
        
        // Find corresponding Data
        // data.date.gregorian.day matches `d` formatted as 2-digit maybe?
        const dayStr = d.toString().padStart(2, '0');
        const reqStr = `${dayStr}-${(monthIndex+1).toString().padStart(2, '0')}-${year}`;
        
        let apiDayData = null;
        if (currentMonthlyData) {
            apiDayData = currentMonthlyData.find(x => x.date.gregorian.date === reqStr);
        }

        if (apiDayData) {
            cell.dataset.hijri = `${apiDayData.date.hijri.day} ${getHijriMonthTr(apiDayData.date.hijri.month.en)} ${apiDayData.date.hijri.year}`;
            cell.innerHTML = `
                <span class="m-date">${d}</span>
                <span class="h-date">${apiDayData.date.hijri.day}</span>
            `;
        } else {
            cell.innerHTML = `<span class="m-date">${d}</span>`;
            cell.dataset.hijri = `Veri Yok`;
        }

        if (reqStr === todayDateStr) {
            cell.classList.add('today');
        }

        cell.addEventListener('click', () => {
            document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
            cell.classList.add('selected');
            
            detailGregorian.textContent = `${dayStr} ${calendarMonthYear.textContent}`;
            detailHijri.textContent = cell.dataset.hijri;
        });

        // Trigger today on first load
        if (reqStr === todayDateStr && (!document.querySelector('.calendar-day.selected'))) {
            detailGregorian.textContent = `${dayStr} ${calendarMonthYear.textContent}`;
            detailHijri.textContent = cell.dataset.hijri;
            cell.classList.add('selected');
        }

        calendarGrid.appendChild(cell);
    }
}

prevMonthBtn.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() - 1);
    renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() + 1);
    renderCalendar();
});

// 6. Önemli Günler Logic
const tabBtns = document.querySelectorAll('.tab-btn');
const listContainers = document.querySelectorAll('.days-list-container');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        listContainers.forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(btn.getAttribute('data-target')).classList.add('active');
    });
});

function loadHolidays() {
    const milliContainer = document.getElementById('milli-bayramlar');
    const diniContainer = document.getElementById('dini-gunler');
    const aylarTr = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
    
    // Milli Bayramlar
    NATIONAL_HOLIDAYS.forEach(h => {
        const div = document.createElement('div');
        div.className = 'day-card milli';
        // Remaining calc loosely
        const now = new Date();
        let target = new Date(now.getFullYear(), h.month - 1, h.day);
        if (target < now) target = new Date(now.getFullYear() + 1, h.month - 1, h.day);
        const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
        
        div.innerHTML = `
            <div class="day-date-circle">
                <span class="d-day">${h.day}</span>
                <span class="d-month">${aylarTr[h.month-1]}</span>
            </div>
            <div class="day-info">
                <h3>${h.name}</h3>
                <p>${h.desc}</p>
            </div>
            <div class="day-remaining">${diffDays} Gün</div>
        `;
        milliContainer.appendChild(div);
    });

    // Dini Günler (Sabit Array'den çekiliyor şimdilik)
    RELIGIOUS_DAYS_2026.forEach(h => {
        const div = document.createElement('div');
        div.className = 'day-card';
        const target = new Date(h.date);
        const dateStr = target.toLocaleDateString('tr-TR', {day:'numeric', month:'short'});
        const today = new Date(); today.setHours(0,0,0,0);
        const isPast = target < today;
        let diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
        
        let remText = isPast ? "Geçti" : `${diffDays} Gün`;

        div.innerHTML = `
            <div class="day-date-circle">
                <span class="d-day">${target.getDate()}</span>
                <span class="d-month">${aylarTr[target.getMonth()]}</span>
            </div>
            <div class="day-info">
                <h3>${h.name}</h3>
                <p>${h.desc}</p>
            </div>
            <div class="day-remaining" style="${isPast ? 'opacity:0.5' : ''}">${remText}</div>
        `;
        diniContainer.appendChild(div);
    });
}


// Event Listeners for boot
document.addEventListener('locationChanged', () => {
    refreshVakitler();
    renderCalendar();
});

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadHolidays();
    // if location is already set locally, location.js will NOT trigger locationModal active
    // so we can initialize fetching
    if (localStorage.getItem('app_location')) {
        refreshVakitler();
        renderCalendar();
    }
});
