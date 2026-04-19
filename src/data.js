export const TURKEY_CITIES = [
    "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir", "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman", "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
  ];
  
export const getDistrictsForCity = (city) => {
    if (city === "İstanbul") return ["Adalar", "Arnavutköy", "Ataşehir", "Avcılar", "Bağcılar", "Bahçelievler", "Bakırköy", "Başakşehir", "Bayrampaşa", "Beşiktaş", "Beykoz", "Beylikdüzü", "Beyoğlu", "Büyükçekmece", "Çatalca", "Çekmeköy", "Esenler", "Esenyurt", "Eyüpsultan", "Fatih", "Gaziosmanpaşa", "Güngören", "Kadıköy", "Kağıthane", "Kartal", "Küçükçekmece", "Maltepe", "Pendik", "Sancaktepe", "Sarıyer", "Silivri", "Sultanbeyli", "Sultangazi", "Şile", "Şişli", "Tuzla", "Ümraniye", "Üsküdar", "Zeytinburnu"];
    if (city === "Ankara") return ["Altındağ", "Çankaya", "Etimesgut", "Keçiören", "Mamak", "Sincan", "Yenimahalle", "Akyurt", "Ayaş", "Bala", "Beypazarı", "Çamlıdere", "Çubuk", "Elmadağ", "Evren", "Gölbaşı", "Güdül", "Haymana", "Kahramankazan", "Kalecik", "Kızılcahamam", "Nallıhan", "Polatlı", "Pursaklar", "Şereflikoçhisar"];
    if (city === "İzmir") return ["Aliağa", "Balçova", "Bayındır", "Bayraklı", "Bergama", "Beydağ", "Bornova", "Buca", "Çeşme", "Çiğli", "Dikili", "Foça", "Gaziemir", "Güzelbahçe", "Karabağlar", "Karaburun", "Karşıyaka", "Kemalpaşa", "Kınık", "Kiraz", "Konak", "Menderes", "Menemen", "Narlıdere", "Ödemiş", "Seferihisar", "Selçuk", "Tire", "Torbalı", "Urla"];
    return ["Merkez"];
};
  
export const NATIONAL_HOLIDAYS = [
    { day: 1, month: 1, name: "Yılbaşı", desc: "Yeni yılın ilk günü." },
    { day: 23, month: 4, name: "Ulusal Egemenlik ve Çocuk Bayramı", desc: "TBMM'nin açılması ve Atatürk tarafından çocuklara armağan edilen bayram." },
    { day: 1, month: 5, name: "Emek ve Dayanışma Günü", desc: "İşçi bayramı." },
    { day: 19, month: 5, name: "Atatürk'ü Anma, Gençlik ve Spor Bayramı", desc: "Atatürk'ün Samsun'a çıkışı ve Kurtuluş Savaşı'nın başlangıcı." },
    { day: 15, month: 7, name: "Demokrasi ve Milli Birlik Günü", desc: "15 Temmuz şehitleri anma günü." },
    { day: 30, month: 8, name: "Zafer Bayramı", desc: "Büyük Taarruz'un zaferle sonuçlandığı gün." },
    { day: 29, month: 10, name: "Cumhuriyet Bayramı", desc: "Türkiye Cumhuriyeti'nin ilanı." }
];
  
export const RELIGIOUS_DAYS_2026 = [
    { date: "2026-02-18", name: "Ramazan Başlangıcı", desc: "11 Ayın Sultanı Ramazan-ı Şerif'in ilk günü. İftarların, sahurların ve mukabelelerin başladığı rahmet ayına giriş." },
    { date: "2026-03-15", name: "Kadir Gecesi", desc: "Kur'an-ı Kerim'in indirilmeye başlandığı bin aydan daha hayırlı o mübarek gece. İlahi merhametin yeryüzüne sağanak sağanak yağdığı, duaların geri çevrilmediği en kıymetli zaman dilimidir." },
    { date: "2026-03-19", name: "Ramazan Bayramı Arifesi", desc: "Bayram heyecanı ve hazırlık günü. Ramazan ayının son iftarının yapıldığı, şükür ve sevincin birbirine karıştığı gün." },
    { date: "2026-03-20", name: "Ramazan Bayramı (1. Gün)", desc: "Şevval ayının başı, küslerin barıştığı, büyüklerin ziyaret edildiği neşe dolu sevgi bayramı." },
    { date: "2026-05-26", name: "Kurban Bayramı Arifesi", desc: "Hacıların Arafat'ta vakfeye durduğu en kıymetli günlerden biri. Duaların kabul olduğu çok özel saatler." },
    { date: "2026-05-27", name: "Kurban Bayramı (1. Gün)", desc: "Yakınlaşma, teslimiyet ve Allah rızası için paylaşma bayramı." },
    { date: "2026-06-16", name: "Hicri Yılbaşı", desc: "1 Muharrem 1448. Yeni hicri yıla giriş. İslam takviminin başlangıcı ve yenilenme zamanı." },
    { date: "2026-06-25", name: "Aşure Günü", desc: "Muharrem ayının 10. günü. Bereket, paylaşma ve kurtuluş günü. Birçok peygamberin kurtuluşa erdiği gün olarak bilinir." },
    { date: "2026-09-03", name: "Mevlid Kandili", desc: "Alemlere rahmet olarak gönderilen Peygamber Efendimiz Hz. Muhammed'in (s.a.v) dünyaya teşrifleri. İnsanlık için nur yüklü bir gecedir." }
];

export const DAILY_QUOTES = [
    { type: "Hadis-i Şerif", text: "Sizin en hayırlınız, Kur'an'ı öğrenen ve öğretendir.", source: "Buhari" },
    { type: "Hadis-i Şerif", text: "Ameller niyetlere göredir.", source: "Buhari, Müslim" },
    { type: "Ayet-i Kerime", text: "Şüphesiz Allah, adaleti, iyilik yapmayı, yakınlara yardım etmeyi emreder.", source: "Nahl, 90" },
    { type: "Hadis-i Şerif", text: "Kolaylaştırınız, güçleştirmeyiniz, müjdeleyiniz, nefret ettirmeyiniz.", source: "Buhari" },
    { type: "Hadis-i Şerif", text: "İki nimet vardır ki insanların çoğu onun kıymetini bilmez: Sağlık ve boş vakit.", source: "Buhari" },
    { type: "Ayet-i Kerime", text: "Beni anın ki, ben de sizi anayım. Bana şükredin, nankörlük etmeyin.", source: "Bakara, 152" },
    { type: "Hadis-i Şerif", text: "Müslüman, elinden ve dilinden diğer müslümanların emin olduğu kimsedir.", source: "Buhari" },
    { type: "Ayet-i Kerime", text: "Sabredenlere mükafatları hesapsız ödenecektir.", source: "Zümer, 10" },
    { type: "Hadis-i Şerif", text: "İman etmedikçe cennete giremezsiniz, birbirinizi sevmedikçe de iman etmiş olmazsınız.", source: "Müslim" },
    { type: "Hadis-i Şerif", text: "Kim bir kötülük görürse onu eliyle düzeltsin; buna gücü yetmezse diliyle düzeltsin; buna da gücü yetmezse kalbiyle buğz etsin.", source: "Müslim" },
    { type: "Ayet-i Kerime", text: "O kullar ki, yeryüzünde vakar ve tevazu ile yürürler; cahiller kendilerine laf attığı zaman 'selâm' der geçerler.", source: "Furkan, 63" },
    { type: "Hadis-i Şerif", text: "En hayırlınız, ahlakı en güzel olanınızdır.", source: "Buhari" },
    { type: "Hadis-i Şerif", text: "Hiçbir baba evladına güzel terbiyeden daha üstün bir hediye vermiş olamaz.", source: "Tirmizi" },
    { type: "Ayet-i Kerime", text: "Rabbin, sadece kendisine kulluk etmenizi ve ana-babanıza iyi davranmanızı emretti.", source: "İsra, 23" },
    { type: "Hadis-i Şerif", text: "Zulümden sakının. Çünkü zulüm, kıyamet gününde zalime zifiri karanlık olacaktır.", source: "Müslim" },
    { type: "Hadis-i Şerif", text: "Bizi aldatan bizden değildir.", source: "Müslim" },
    { type: "Ayet-i Kerime", text: "Kim zerre miktarı hayır yapmışsa onu (karşılığını) görür. Kim zerre miktarı şer işlemişse onu görür.", source: "Zilzâl, 7-8" },
    { type: "Hadis-i Şerif", text: "Allah sizin suretlerinize ve mallarınıza bakmaz, ancak kalplerinize ve amellerinize bakar.", source: "Müslim" },
    { type: "Hadis-i Şerif", text: "İnsanların en hayırlısı, insanlara faydalı olandır.", source: "Beyhaki" },
    { type: "Ayet-i Kerime", text: "Sabır ve namazla Allah'tan yardım isteyin.", source: "Bakara, 45" }
];
