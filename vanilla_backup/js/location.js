// Konum Yönetimi (Location Management)

const locationModal = document.getElementById('locationModal');
const closeLocModal = document.getElementById('closeLocModal');
const locationBtn = document.getElementById('locationBtn');
const currentLocationText = document.getElementById('currentLocationText');

const citySelect = document.getElementById('citySelect');
const districtGroup = document.getElementById('districtGroup');
const districtSelect = document.getElementById('districtSelect');

const gpsBtn = document.getElementById('gpsBtn');
const saveLocationBtn = document.getElementById('saveLocationBtn');

let userLocation = {
    method: 'auto', // 'gps' or 'manual'
    city: 'İstanbul', // Default
    district: 'Merkez',
    latitude: null,
    longitude: null
};

// Initialize cities
function initCities() {
    TURKEY_CITIES.sort((a,b) => a.localeCompare(b, 'tr')).forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        citySelect.appendChild(option);
    });
}

// Load saved config
function loadSavedLocation() {
    const saved = localStorage.getItem('app_location');
    if (saved) {
        userLocation = JSON.parse(saved);
        updateLocationUI();
        return true;
    }
    return false;
}

// Save config
function saveLocationConfig() {
    localStorage.setItem('app_location', JSON.stringify(userLocation));
    updateLocationUI();
    // API verilerini yenilemesi için ana uygulamaya event fırlat
    document.dispatchEvent(new CustomEvent('locationChanged', { detail: userLocation }));
    closeModal();
}

// Update UI
function updateLocationUI() {
    if (userLocation.method === 'gps' || (userLocation.latitude && userLocation.longitude)) {
        currentLocationText.textContent = "GPS Konumu";
    } else {
        currentLocationText.textContent = userLocation.city + (userLocation.district && userLocation.district !== "Merkez" ? ` (${userLocation.district})` : '');
    }
}

// Events
locationBtn.addEventListener('click', () => {
    locationModal.classList.add('active');
});

closeLocModal.addEventListener('click', closeModal);

function closeModal() {
    locationModal.classList.remove('active');
}

citySelect.addEventListener('change', (e) => {
    const city = e.target.value;
    if (city) {
        districtSelect.innerHTML = '<option value="">İlçe Seçiniz...</option>';
        const districts = getDistrictsForCity(city);
        districts.forEach(d => {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            districtSelect.appendChild(option);
        });
        districtGroup.style.display = 'block';
        saveLocationBtn.disabled = true;
    } else {
        districtGroup.style.display = 'none';
        saveLocationBtn.disabled = true;
    }
});

districtSelect.addEventListener('change', (e) => {
    if (e.target.value) {
        saveLocationBtn.disabled = false;
    } else {
        saveLocationBtn.disabled = true;
    }
});

saveLocationBtn.addEventListener('click', () => {
    userLocation = {
        method: 'manual',
        city: citySelect.value,
        district: districtSelect.value,
        latitude: null,
        longitude: null
    };
    saveLocationConfig();
});

// GPS Handle
gpsBtn.addEventListener('click', () => {
    gpsBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Konum Bulunuyor...';
    gpsBtn.disabled = true;
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    method: 'gps',
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    city: 'GPS Konumu',
                    district: ''
                };
                gpsBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> GPS ile Konumumu Bul';
                gpsBtn.disabled = false;
                saveLocationConfig();
            },
            (error) => {
                let msg = "Konum alınamadı.";
                if(error.code === 1) msg = "Konum izni verilmedi.";
                else if(error.code === 2) msg = "Konum bulunamadı.";
                else if(error.code === 3) msg = "Zaman aşımı.";
                
                alert(msg + " Lütfen ili manuel seçiniz.");
                gpsBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> GPS ile Konumumu Bul';
                gpsBtn.disabled = false;
            },
            {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 0
            }
        );
    } else {
        alert("Tarayıcınız geolokasyon desteklemiyor.");
        gpsBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> GPS ile Konumumu Bul';
        gpsBtn.disabled = false;
    }
});

// Initial logic
document.addEventListener('DOMContentLoaded', () => {
    initCities();
    if (!loadSavedLocation()) {
        // İlk girişte GPS izni iste
        setTimeout(() => {
            locationModal.classList.add('active');
        }, 1000);
    }
});
