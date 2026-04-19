const API_METHOD = 13;
const CACHE_PREFIX = 'aladhan_cache_';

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

function getBaseUrl() {
    return 'https://api.aladhan.com/v1';
}

function getLocationParams(userLocation) {
    if (userLocation.method === 'gps' && userLocation.latitude && userLocation.longitude) {
        return `latitude=${userLocation.latitude}&longitude=${userLocation.longitude}`;
    } else {
        const city = userLocation.city || 'Istanbul';
        const address = userLocation.district && userLocation.district !== 'Merkez' 
            ? `${userLocation.district}, ${city}, Turkey`
            : `${city}, Turkey`;
        return `address=${encodeURIComponent(address)}`;
    }
}

export async function fetchDailyTimings(userLocation, targetDate = new Date()) {
    const dateStr = targetDate.toLocaleDateString('en-GB').replace(/\//g, '-');
    const locParams = getLocationParams(userLocation);
    const isGps = userLocation.method === 'gps';
    const endpoint = isGps ? 'timings' : 'timingsByAddress';
    
    const url = `${getBaseUrl()}/${endpoint}/${dateStr}?${locParams}&method=${API_METHOD}`;
    const cacheKey = `daily_${dateStr}_${locParams}`;
    
    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Error');
        const json = await response.json();
        if (json.code === 200) {
            setCache(cacheKey, json.data, 24);
            return json.data;
        }
    } catch (error) {
        console.error("fetchDailyTimings error:", error);
        return null;
    }
}

export async function fetchMonthlyCalendar(year, month, userLocation) {
    const locParams = getLocationParams(userLocation);
    const isGps = userLocation.method === 'gps';
    const endpoint = isGps ? 'calendar' : 'calendarByAddress';
    
    const url = `${getBaseUrl()}/${endpoint}/${year}/${month}?${locParams}&method=${API_METHOD}`;
    const cacheKey = `monthly_${year}_${month}_${locParams}`;

    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Error');
        const json = await response.json();
        if (json.code === 200) {
            setCache(cacheKey, json.data, 24 * 30);
            return json.data;
        }
    } catch (error) {
        console.error("fetchMonthlyCalendar error:", error);
        return null;
    }
}
