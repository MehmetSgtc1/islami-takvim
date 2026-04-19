// Static Data for Location and Holidays

const TURKEY_CITIES = [
    "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir", "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
];

// Basitleştirilmiş İlçe Listesi (Her il için sadece 'Merkez' olarak varsayılan ekledik. İhtiyaç halinde genişletilebilir)
const getDistrictsForCity = (city) => {
    // Demo amaçlı İstanbul, Ankara ve İzmir için örnek ilçeler
    if (city === "İstanbul") return ["Adalar", "Arnavutköy", "Ataşehir", "Avcılar", "Bağcılar", "Bahçelievler", "Bakırköy", "Başakşehir", "Bayrampaşa", "Beşiktaş", "Beykoz", "Beylikdüzü", "Beyoğlu", "Büyükçekmece", "Çatalca", "Çekmeköy", "Esenler", "Esenyurt", "Eyüpsultan", "Fatih", "Gaziosmanpaşa", "Güngören", "Kadıköy", "Kağıthane", "Kartal", "Küçükçekmece", "Maltepe", "Pendik", "Sancaktepe", "Sarıyer", "Silivri", "Sultanbeyli", "Sultangazi", "Şile", "Şişli", "Tuzla", "Ümraniye", "Üsküdar", "Zeytinburnu"];
    if (city === "Ankara") return ["Altındağ", "Çankaya", "Etimesgut", "Keçiören", "Mamak", "Sincan", "Yenimahalle", "Akyurt", "Ayaş", "Bala", "Beypazarı", "Çamlıdere", "Çubuk", "Elmadağ", "Evren", "Gölbaşı", "Güdül", "Haymana", "Kahramankazan", "Kalecik", "Kızılcahamam", "Nallıhan", "Polatlı", "Pursaklar", "Şereflikoçhisar"];
    if (city === "İzmir") return ["Aliağa", "Balçova", "Bayındır", "Bayraklı", "Bergama", "Beydağ", "Bornova", "Buca", "Çeşme", "Çiğli", "Dikili", "Foça", "Gaziemir", "Güzelbahçe", "Karabağlar", "Karaburun", "Karşıyaka", "Kemalpaşa", "Kınık", "Kiraz", "Konak", "Menderes", "Menemen", "Narlıdere", "Ödemiş", "Seferihisar", "Selçuk", "Tire", "Torbalı", "Urla"];
    
    // Diğerleri için merkez dönelim (Aladhan API merkezi tanıyacaktır)
    return ["Merkez"];
};

const NATIONAL_HOLIDAYS = [
    { day: 1, month: 1, name: "Yılbaşı", desc: "Yeni yılın ilk günü." },
    { day: 23, month: 4, name: "Ulusal Egemenlik ve Çocuk Bayramı", desc: "TBMM'nin açılması ve Atatürk tarafından çocuklara armağan edilen bayram." },
    { day: 1, month: 5, name: "Emek ve Dayanışma Günü", desc: "İşçi bayramı." },
    { day: 19, month: 5, name: "Atatürk'ü Anma, Gençlik ve Spor Bayramı", desc: "Atatürk'ün Samsun'a çıkışı ve Kurtuluş Savaşı'nın başlangıcı." },
    { day: 15, month: 7, name: "Demokrasi ve Milli Birlik Günü", desc: "15 Temmuz şehitleri anma günü." },
    { day: 30, month: 8, name: "Zafer Bayramı", desc: "Büyük Taarruz'un zaferle sonuçlandığı gün." },
    { day: 29, month: 10, name: "Cumhuriyet Bayramı", desc: "Türkiye Cumhuriyeti'nin ilanı." }
];

// Note: Dini bayramlar her yıl değiştiğinden hicri takvime göre hesaplanmalı veya API'den alınmalıdır.
// Şimdilik 2026 yılına göre sabit (yaklaşık) miladi tarihler veya hicri aylar üzerinden bir liste örneği ekliyoruz.
const RELIGIOUS_DAYS_2026 = [
    // 2026 yılı Dini Günleri (Yaklaşık)
    { date: "2026-02-18", name: "Regaib Kandili", desc: "Üç ayların başlangıcını müjdeler." },
    { date: "2026-03-10", name: "Miraç Kandili", desc: "Hz. Muhammed'in göğe yükselişi." },
    { date: "2026-03-27", name: "Berat Kandili", desc: "Günahların affedildiği gece." },
    { date: "2026-04-12", name: "Ramazan Başlangıcı", desc: "Oruç ayının ilk günü." },
    { date: "2026-05-08", name: "Kadir Gecesi", desc: "Kuran'ın indirilmeye başlandığı gece." },
    { date: "2026-05-12", name: "Ramazan Bayramı Arifesi", desc: "Bayram hazırlık günü." },
    { date: "2026-05-13", name: "Ramazan Bayramı (1. Gün)", desc: "1. Gün" },
    { date: "2026-07-19", name: "Kurban Bayramı Arifesi", desc: "Hac vazifesinin ifa edildiği yer." },
    { date: "2026-07-20", name: "Kurban Bayramı (1. Gün)", desc: "1. Gün" },
    { date: "2026-08-09", name: "Hicri Yılbaşı", desc: "Yeni hicri yıla giriş." },
    { date: "2026-08-18", name: "Aşure Günü", desc: "Paylaşma ve bereket günü." }
];
