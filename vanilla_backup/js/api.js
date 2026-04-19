// API Management (Aladhan)

const API_METHOD = 13; // Diyanet İşleri Başkanlığı
const CACHE_PREFIX = 'aladhan_cache_';

// Utilities for cache
function getCache(key) {
    const item = localStorage.getItem(CACHE_PREFIX + key);
    if (!item) return null;
    const parsed = JSON.parse(item);
    if (new Date().getTime() > parsed.expiry) {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
    }
    return parsed.data;
}

function setCache(key, data, ttlHours = 24) {
    const item = {
        data: data,
        expiry: new Date().getTime() + (ttlHours * 60 * 60 * 1000)
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(item));
}

// Get Data helpers
function getBaseUrl() {
    return 'https://api.aladhan.com/v1';
}

function getLocationParams() {
    // userLocation is defined in location.js
    if (userLocation.method === 'gps' && userLocation.latitude && userLocation.longitude) {
        return `latitude=${userLocation.latitude}&longitude=${userLocation.longitude}`;
    } else {
        // Aladhan API fallback
        const city = userLocation.city || 'Istanbul';
        return `city=${encodeURIComponent(city)}&country=Turkey`;
    }
}

// 1. Günlük Vakitler
async function fetchDailyTimings() {
    const dateStr = new Date().toLocaleDateString('en-GB').replace(/\//g, '-'); // DD-MM-YYYY
    const locParams = getLocationParams();
    const isGps = userLocation.method === 'gps';
    const endpoint = isGps ? 'timings' : 'timingsByCity';
    
    // Add date only to timings, timingsByCity uses query params or date in url but byCity normally takes it differently 
    // Format: /v1/timingsByCity/DD-MM-YYYY?city=Istanbul...
    
    const url = `${getBaseUrl()}/${endpoint}/${dateStr}?${locParams}&method=${API_METHOD}`;
    const cacheKey = `daily_${dateStr}_${locParams}`;
    
    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Response Error');
        const json = await response.json();
        if (json.code === 200) {
            setCache(cacheKey, json.data, 24); // Tam gün cache
            return json.data;
        }
    } catch (error) {
        console.error("Günlük vakit okuma hatası: ", error);
        return null;
    }
}

// 2. Aylık Takvim
async function fetchMonthlyCalendar(year, month) {
    // month is 1-12
    const locParams = getLocationParams();
    const isGps = userLocation.method === 'gps';
    const endpoint = isGps ? 'calendar' : 'calendarByCity';
    
    const url = `${getBaseUrl()}/${endpoint}/${year}/${month}?${locParams}&method=${API_METHOD}`;
    const cacheKey = `monthly_${year}_${month}_${locParams}`;

    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Response Error');
        const json = await response.json();
        if (json.code === 200) {
            setCache(cacheKey, json.data, 24 * 30); // 1 ay cache
            return json.data;
        }
    } catch (error) {
        console.error("Aylık takvim okuma hatası: ", error);
        return null;
    }
}
