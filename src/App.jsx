import { useState, useEffect, useRef } from 'react';
import { fetchDailyTimings, fetchMonthlyCalendar } from './api';
import { NATIONAL_HOLIDAYS, RELIGIOUS_DAYS_2026, DAILY_QUOTES } from './data';
import illerData from './iller.json';
import './index.css';

const PRAYER_NAMES = { Imsak: 'İmsak', Sunrise: 'Güneş', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı' };
const DISPLAY_PRAYERS = ['Imsak', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const HIJRI_MONTHS = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
function getHijriMonthTr(number) { return HIJRI_MONTHS[(parseInt(number) || 1) - 1]; }

// ALARM SYSTEM
function playAlarmSound() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.setValueAtTime(1200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.5);
    } catch(e) {}
}

function triggerAlarm(title) {
    playAlarmSound();
    setTimeout(playAlarmSound, 400); setTimeout(playAlarmSound, 800);
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Takvim Hatırlatıcısı', { body: title });
    } else {
        alert('🔔 ' + title);
    }
}

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('app_theme') || 'light');
  const [activeTab, setActiveTab] = useState('vakitler');
  const [userLocation, setUserLocation] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New Global States
  const [vakitDate, setVakitDate] = useState(new Date());// Dinamik İmsakiye Tarihi
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('app_user') || 'null'));
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null); 
  const [autoAlarms, setAutoAlarms] = useState(localStorage.getItem('app_auto_alarms') === 'true');
  const [calendarTags, setCalendarTags] = useState(() => JSON.parse(localStorage.getItem('app_tags') || '[]'));
  const [reminders, setReminders] = useState(() => JSON.parse(localStorage.getItem('app_reminders') || '[]'));

  useEffect(() => { localStorage.setItem('app_reminders', JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => { localStorage.setItem('app_tags', JSON.stringify(calendarTags)); }, [calendarTags]);
  useEffect(() => { localStorage.setItem('app_auto_alarms', autoAlarms); }, [autoAlarms]);

  // Arka Plan Alarm Hook'u
  useEffect(() => {
     let lastTriggeredVakit = localStorage.getItem('last_triggered_vakit') || '';
     const timer = setInterval(() => {
        const now = new Date();
        const currentMs = now.getTime();
        setReminders(prev => {
            let changed = false;
            let n = prev.map(r => {
                if(!r.triggered && r.time <= currentMs) {
                    changed = true; triggerAlarm(r.title); return {...r, triggered: true};
                }
                return r;
            });
            return changed ? n : prev;
        });

        // Otonom Vakit Alarmları (Sadece bugünkü verilerle tutuyorsa)
        if (autoAlarms && dailyData && dailyData.timings) {
            // Check if viewing today
            const isTodayView = new Date().toLocaleDateString('en-GB') === vakitDate.toLocaleDateString('en-GB');
            if(isTodayView) {
                const timeStr = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
                const secStr = now.getSeconds();
                DISPLAY_PRAYERS.forEach(key => {
                    const vkStr = dailyData.timings[key].split(' ')[0];
                    if (vkStr === timeStr && secStr === 0) {
                        const vName = PRAYER_NAMES[key];
                        if(lastTriggeredVakit !== vName + timeStr) {
                             lastTriggeredVakit = vName + timeStr;
                             localStorage.setItem('last_triggered_vakit', lastTriggeredVakit);
                             triggerAlarm(vName + ' vakti girdi.');
                        }
                    }
                });
            }
        }
     }, 1000);
     return () => clearInterval(timer);
  }, [autoAlarms, dailyData, vakitDate]);

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    if (theme === 'dark') document.body.classList.add('dark-theme');
    else document.body.classList.remove('dark-theme');
  }, [theme]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
    const saved = localStorage.getItem('app_location');
    if (saved) {
      setUserLocation(JSON.parse(saved));
    } else {
      if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
              (pos) => {
                  const loc = { method: 'gps', latitude: pos.coords.latitude, longitude: pos.coords.longitude, city: 'GPS Konumu', district: '' };
                  localStorage.setItem('app_location', JSON.stringify(loc));
                  setUserLocation(loc);
              },
              (err) => { setShowLocationModal(true); }, { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 }
          );
      } else { setShowLocationModal(true); }
    }
  }, []);

  // Use selected vakitDate for daily timings fetching
  useEffect(() => {
    if (!userLocation) return;
    setLoading(true);
    fetchDailyTimings(userLocation, vakitDate).then(data => {
      setDailyData(data);
      setLoading(false);
    });
  }, [userLocation, vakitDate]);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');
  const logout = () => {
      localStorage.removeItem('app_user');
      setCurrentUser(null);
      setSidebarOpen(false);
  }

  return (
    <div className="app-container">
      <Header 
        activeTab={activeTab} 
        userLocation={userLocation} 
        onLocationClick={() => setShowLocationModal(true)}
        openSidebar={() => setSidebarOpen(true)}
      />

      <Sidebar 
        isOpen={isSidebarOpen} 
        close={() => setSidebarOpen(false)}
        currentUser={currentUser}
        openAuth={(mode) => { setSidebarOpen(false); setAuthModalMode(mode); }}
        theme={theme} toggleTheme={toggleTheme}
        autoAlarms={autoAlarms} setAutoAlarms={setAutoAlarms}
        logout={logout}
      />

      <main className="app-content">
        {activeTab === 'vakitler' && <VakitlerView data={dailyData} loading={loading} vakitDate={vakitDate} setVakitDate={setVakitDate} />}
        {activeTab === 'takvim' && <TakvimView userLocation={userLocation} reminders={reminders} setReminders={setReminders} currentUser={currentUser} openAuth={()=>setAuthModalMode('login')} calendarTags={calendarTags} setCalendarTags={setCalendarTags} />}
        {activeTab === 'gunler' && <GunlerView />}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {showLocationModal && <LocationModal onClose={(saved) => { setShowLocationModal(false); if(saved) setUserLocation(saved); }} />}
      {authModalMode && <AuthModal mode={authModalMode} close={() => setAuthModalMode(null)} onSuccess={(user, rem) => { setCurrentUser(user); if(rem) localStorage.setItem('app_user', JSON.stringify(user)); else sessionStorage.setItem('app_user', JSON.stringify(user)); setAuthModalMode(null); }} />}
    </div>
  );
}

// --- COMPONENTS ---

// Auth, Header, BottomNav, Sidebar unchanged logic...
function Sidebar({ isOpen, close, currentUser, openAuth, theme, toggleTheme, autoAlarms, setAutoAlarms, logout }) {
    return (
        <>
            <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={close}></div>
            <div className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2><i className="fa-solid fa-moon"></i> İslami Takvim</h2>
                    <button onClick={close} className="icon-btn"><i className="fa-solid fa-xmark"></i></button>
                </div>
                <div className="sidebar-content">
                    {currentUser ? (
                        <div style={{marginBottom:'20px', paddingBottom:'20px', borderBottom:'1px solid var(--border-color)'}}>
                            <h3 style={{marginBottom:'5px'}}>Hoş Geldin,</h3>
                            <p style={{color:'var(--accent-color)', fontWeight:'bold', fontSize:'18px'}}>{currentUser.username}</p>
                        </div>
                    ) : (
                        <div style={{marginBottom:'20px', paddingBottom:'20px', borderBottom:'1px solid var(--border-color)', display:'flex', gap:'10px'}}>
                            <button className="primary-btn" onClick={()=>openAuth('login')} style={{flex:1}}>Giriş Yap</button>
                            <button className="primary-btn" onClick={()=>openAuth('register')} style={{flex:1, background:'var(--surface-color)', color:'var(--text-primary)', border:'1px solid var(--border-color)'}}>Kayıt Ol</button>
                        </div>
                    )}

                    <div className="sidebar-item" onClick={toggleTheme}>
                        <span><i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i> Koyu Tema</span>
                        <div className={`toggle-switch ${theme === 'dark' ? 'active' : ''}`} style={{width:'40px', height:'20px', background: theme==='dark'?'var(--accent-color)':'#ccc', borderRadius:'10px', position:'relative'}}><div style={{width:'16px', height:'16px', background:'#fff', borderRadius:'50%', position:'absolute', top:'2px', left: theme==='dark'?'22px':'2px', transition:'0.3s'}}></div></div>
                    </div>
                    
                    <div className="sidebar-item" onClick={()=>{
                        if(!currentUser) { alert('Bildirimleri açmak için lütfen giriş yapın.'); openAuth('login'); return; }
                        if ("Notification" in window) Notification.requestPermission();
                        setAutoAlarms(!autoAlarms);
                    }}>
                        <span><i className="fa-solid fa-bell"></i> Ezan Bildirimleri</span>
                        <div className={`toggle-switch ${autoAlarms ? 'active' : ''}`} style={{width:'40px', height:'20px', background: autoAlarms?'var(--success-color)':'#ccc', borderRadius:'10px', position:'relative'}}><div style={{width:'16px', height:'16px', background:'#fff', borderRadius:'50%', position:'absolute', top:'2px', left: autoAlarms?'22px':'2px', transition:'0.3s'}}></div></div>
                    </div>

                    {currentUser && (
                        <button className="sidebar-item" onClick={logout} style={{marginTop:'auto', color:'var(--danger-color)'}}>
                            <span><i className="fa-solid fa-arrow-right-from-bracket" style={{color:'var(--danger-color)'}}></i> Çıkış Yap</span>
                        </button>
                    )}
                </div>
            </div>
        </>
    )
}

function AuthModal({ mode, close, onSuccess }) {
    const [isLogin, setIsLogin] = useState(mode === 'login');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(true);

    const handleSubmit = () => {
        if(!username || !password) return alert('Tüm alanları doldurun!');
        let users = JSON.parse(localStorage.getItem('app_registered_users') || '[]');
        
        if (isLogin) {
            const u = users.find(x => x.username === username && x.password === password);
            if(u) onSuccess({username: u.username}, remember);
            else alert('Hatalı kullanıcı adı veya şifre!');
        } else {
            if(users.find(x => x.username === username)) return alert('Bu kullanıcı zaten kayıtlı!');
            users.push({username, password});
            localStorage.setItem('app_registered_users', JSON.stringify(users));
            alert('Kayıt başarılı! Giriş yapıldı.');
            onSuccess({username}, remember);
        }
    }

    return (
        <div className="modal-overlay active">
            <div className="modal-content">
                <div className="modal-header">
                    <h3>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</h3>
                    <button className="close-modal icon-btn" onClick={close}><i className="fa-solid fa-xmark"></i></button>
                </div>
                <div className="modal-body">
                    <div className="auth-hero">
                       <i className="fa-solid fa-user-circle"></i>
                       <p>{isLogin ? 'Hesabınıza dönün' : 'Yeni bir hesap oluşturun'}</p>
                    </div>
                    <div className="form-group">
                        <label>Kullanıcı Adı</label>
                        <input type="text" value={username} onChange={e=>setUsername(e.target.value)} style={{width:'100%', padding:'12px', borderRadius:'10px', border:'1px solid var(--border-color)', outline:'none', background:'var(--bg-color)', color:'var(--text-primary)'}} />
                    </div>
                    <div className="form-group">
                        <label>Şifre</label>
                        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%', padding:'12px', borderRadius:'10px', border:'1px solid var(--border-color)', outline:'none', background:'var(--bg-color)', color:'var(--text-primary)'}} />
                    </div>
                    <div className="form-group" style={{display:'flex', alignItems:'center', gap:'10px', cursor:'pointer'}} onClick={()=>setRemember(!remember)}>
                        <div style={{width:'20px', height:'20px', border:'2px solid var(--accent-color)', borderRadius:'4px', background: remember ? 'var(--accent-color)' : 'transparent', display:'flex', alignItems:'center', justifyContent:'center'}}>
                            {remember && <i className="fa-solid fa-check" style={{color:'#fff', fontSize:'12px'}}></i>}
                        </div>
                        <span>Beni Hatırla</span>
                    </div>

                    <button onClick={handleSubmit} className="primary-btn" style={{marginTop:'10px'}}>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</button>
                    <p style={{textAlign:'center', marginTop:'15px', fontSize:'14px', cursor:'pointer', color:'var(--accent-color)'}} onClick={()=>setIsLogin(!isLogin)}>
                        {isLogin ? 'Hesabınız yok mu? Kayıt Olun' : 'Zaten hesabınız var mı? Giriş Yapın'}
                    </p>
                </div>
            </div>
        </div>
    )
}

function Header({ activeTab, userLocation, onLocationClick, openSidebar }) {
  const titles = { vakitler: 'Namaz Vakitleri', takvim: 'Takvim', gunler: 'Önemli Günler' };
  let locText = "Bulunuyor...";
  if (userLocation) {
     locText = userLocation.method === 'gps' ? "GPS Konumu" : `${userLocation.city}${userLocation.district && userLocation.district!=='Merkez'?` (${userLocation.district})`:''}`;
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <button onClick={openSidebar} className="icon-btn">
          <i className="fa-solid fa-bars"></i>
        </button>
      </div>
      <div className="header-center">
        <h1>{titles[activeTab]}</h1>
      </div>
      <div className="header-right">
        <button onClick={onLocationClick} className="location-btn">
          <i className="fa-solid fa-location-dot"></i>
          <span>{locText}</span>
        </button>
      </div>
    </header>
  );
}

function BottomNav({ activeTab, setActiveTab }) {
  return (
    <nav className="bottom-nav">
      <a href="#" className={`nav-item ${activeTab === 'vakitler' ? 'active' : ''}`} onClick={(e)=>{e.preventDefault(); setActiveTab('vakitler')}}>
        <i className="fa-solid fa-clock"></i><span>Vakitler</span>
      </a>
      <a href="#" className={`nav-item ${activeTab === 'takvim' ? 'active' : ''}`} onClick={(e)=>{e.preventDefault(); setActiveTab('takvim')}}>
        <i className="fa-solid fa-calendar-days"></i><span>Takvim</span>
      </a>
      <a href="#" className={`nav-item ${activeTab === 'gunler' ? 'active' : ''}`} onClick={(e)=>{e.preventDefault(); setActiveTab('gunler')}}>
        <i className="fa-solid fa-star"></i><span>Önemli Günler</span>
      </a>
    </nav>
  );
}

function VakitlerView({ data, loading, vakitDate, setVakitDate }) {
  const [countdown, setCountdown] = useState({ name: 'Hesaplanıyor...', time: '--:--:--' });
  const [currentPrayer, setCurrentPrayer] = useState('');

  const prevDay = () => setVakitDate(new Date(vakitDate.getTime() - 86400000));
  const nextDay = () => setVakitDate(new Date(vakitDate.getTime() + 86400000));
  const todayDay = () => setVakitDate(new Date());

  useEffect(() => {
    if (!data) return;
    let intervalId;
    const parseTime = (str) => str.split(' ')[0];
    const timings = data.timings;
    
    const prayersToday = [];
    DISPLAY_PRAYERS.forEach(key => {
        if(key === 'Sunrise') return;
        const [h, m] = parseTime(timings[key]).split(':');
        const rDate = new Date(vakitDate); rDate.setHours(parseInt(h), parseInt(m), 0, 0);
        prayersToday.push({ key, name: PRAYER_NAMES[key], date: rDate });
    });
    
    const tomorrowImsak = new Date(vakitDate); tomorrowImsak.setDate(tomorrowImsak.getDate() + 1);
    const [th, tm] = parseTime(timings['Imsak']).split(':');
    tomorrowImsak.setHours(parseInt(th), parseInt(tm), 0, 0);
    prayersToday.push({ key: 'Imsak_Next', name: 'İmsak', date: tomorrowImsak });
    prayersToday.sort((a,b) => a.date - b.date);

    const tick = () => {
      const now = new Date();
      let nextP = null; let currP = null;
      for (let i = 0; i < prayersToday.length; i++) {
          if (prayersToday[i].date > now) {
              nextP = prayersToday[i];
              if (i > 0) currP = prayersToday[i-1].key;
              break;
          }
      }
      
      if(!nextP && prayersToday.length > 0) currP = prayersToday[prayersToday.length-1].key;
      
      setCurrentPrayer(currP);
      if(!nextP) {
          setCountdown({ name: '-', time: '--:--:--' });
          return;
      }
      const diff = nextP.date - now;
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24).toString().padStart(2, '0');
      const m = Math.floor((diff / 1000 / 60) % 60).toString().padStart(2, '0');
      const s = Math.floor((diff / 1000) % 60).toString().padStart(2, '0');
      setCountdown({ name: nextP.name, time: `${h}:${m}:${s}` });
    };

    tick();
    intervalId = setInterval(tick, 1000);
    return () => clearInterval(intervalId);
  }, [data, vakitDate]);

  if (loading) return <div className="skeleton-loader" style={{margin:'20px'}}>Yükleniyor...</div>;
  if (!data) return <div style={{textAlign:'center', padding:'20px'}}>Konum ayarlanmalı veya bir hata oluştu.</div>;

  const mntTr = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const dayTr = { "Monday":"Pazartesi", "Tuesday":"Salı", "Wednesday":"Çarşamba", "Thursday":"Perşembe", "Friday":"Cuma", "Saturday":"Cumartesi", "Sunday":"Pazar" };
  const greg = `${data.date.gregorian.day} ${mntTr[data.date.gregorian.month.number-1]} ${data.date.gregorian.year} ${dayTr[data.date.gregorian.weekday.en]||''}`;
  const hij = `${data.date.hijri.day} ${getHijriMonthTr(data.date.hijri.month.number)} ${data.date.hijri.year}`;

  const now = new Date();
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const dailyQuote = DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];

  const todayStr = now.toLocaleDateString('en-GB');
  const viewStr = vakitDate.toLocaleDateString('en-GB');
  const isToday = todayStr === viewStr;

  return (
    <div className="view active">
      <div className="hero-section">
          
          <div className="date-nav-container">
              <button className="date-nav-btn" onClick={prevDay}><i className="fa-solid fa-chevron-left"></i></button>
              <div className="date-display" onClick={todayDay} style={{cursor:'pointer', margin:0}}>
                  <h2 style={{fontSize:'22px'}}>{hij}</h2>
                  <p style={{fontSize:'14px', marginTop:'4px'}}>{isToday ? 'Bugün' : greg}</p>
              </div>
              <button className="date-nav-btn" onClick={nextDay}><i className="fa-solid fa-chevron-right"></i></button>
          </div>

          {isToday && (
              <div className="countdown-card" style={{marginTop:'15px'}}>
                  <p className="next-prayer-label">Sıradaki Vakit: <span>{countdown.name}</span></p>
                  <div className="countdown-timer">{countdown.time}</div>
              </div>
          )}
      </div>
      
      {isToday && (
          <div className="daily-quote-card" style={{margin:'20px 0', padding:'16px', background:'var(--surface-color)', borderRadius:'16px', borderLeft:'4px solid var(--accent-color)', boxShadow:'var(--shadow-sm)'}}>
             <h4 style={{fontSize:'12px', color:'var(--text-tertiary)', marginBottom:'6px', textTransform:'uppercase'}}>{dailyQuote.type}</h4>
             <p style={{fontSize:'14px', fontStyle:'italic', lineHeight:'1.5'}}>{dailyQuote.text}</p>
             <span style={{display:'block', textAlign:'right', marginTop:'10px', fontSize:'12px', color:'var(--text-secondary)', fontWeight:'600'}}>- {dailyQuote.source}</span>
          </div>
      )}

      <div className="prayer-times-list" style={!isToday ? {marginTop:'20px'} : {}}>
        {DISPLAY_PRAYERS.map(key => {
          const t = data.timings[key].split(' ')[0];
          const isCurrent = isToday && currentPrayer === key;
          const rDate = new Date(vakitDate); const [h,m] = t.split(':'); rDate.setHours(h,m,0,0);
          const isPassed = isToday && !isCurrent && rDate < now;
          return (
            <div key={key} className={`prayer-item ${isCurrent ? 'current' : ''} ${isPassed ? 'passed' : ''}`}>
               <span className="prayer-name">{PRAYER_NAMES[key]}</span>
               <span className="prayer-time">{t}</span>
            </div>
          )
        })}
      </div>
    </div>
  );
}

function TakvimView({ userLocation, reminders, setReminders, currentUser, openAuth, calendarTags, setCalendarTags }) {
  const [calDate, setCalDate] = useState(new Date());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [showAddTag, setShowAddTag] = useState(false);

  useEffect(() => {
    if(!userLocation) return;
    setLoading(true);
    fetchMonthlyCalendar(calDate.getFullYear(), calDate.getMonth()+1, userLocation).then(res => {
      setData(res); setLoading(false);
    });
  }, [calDate, userLocation]);

  const prevMonth = () => setCalDate(new Date(calDate.getFullYear(), calDate.getMonth()-1, 1));
  const nextMonth = () => setCalDate(new Date(calDate.getFullYear(), calDate.getMonth()+1, 1));

  const aylarTr = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const y = calDate.getFullYear();
  const m = calDate.getMonth();
  
  const firstDay = new Date(y, m, 1);
  const lastDay = new Date(y, m + 1, 0);
  let startIdx = firstDay.getDay() === 0 ? 7 : firstDay.getDay(); 

  const blanks = Array.from({length: startIdx - 1}, (_,i) => i);
  const days = Array.from({length: lastDay.getDate()}, (_,i) => i+1);
  const todayStr = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');

  useEffect(() => {
    if(!selectedDay && data) {
       const todayData = data.find(x => x.date.gregorian.date === todayStr);
       setSelectedDay(todayData || data[0]);
    }
  }, [data, selectedDay, todayStr]);

  const handleCreateReminder = (title, time) => {
     if(!selectedDay) return;
     const [h, min] = time.split(':');
     const sData = selectedDay.date.gregorian;
     const rDate = new Date(sData.year, sData.month.number-1, sData.day, h, min, 0, 0);
     
     const newReminder = {
         id: Date.now().toString(),
         title: title, time: rDate.getTime(), timeStr: time,
         dateStr: `${sData.day} ${aylarTr[sData.month.number-1]} ${sData.year}`,
         triggered: rDate.getTime() < new Date().getTime(),
         internalDate: selectedDay.date.gregorian.date
     };
     setReminders([...reminders, newReminder]);
     setShowAddReminder(false);
  }

  const handleCreateTag = (title, colorClass) => {
     if(!selectedDay) return;
     const dateStr = selectedDay.date.gregorian.date;
     setCalendarTags([...calendarTags, { id: Date.now().toString(), dateStr, type: colorClass, title }]);
     setShowAddTag(false);
  }

  const activeReminders = reminders.filter(r => r.internalDate === selectedDay?.date?.gregorian?.date);
  const activeTags = calendarTags.filter(t => t.dateStr === selectedDay?.date?.gregorian?.date);

  return (
    <div className="view active">
       <div className="calendar-header">
            <button className="icon-btn" onClick={prevMonth}><i className="fa-solid fa-chevron-left"></i></button>
            <h2>{aylarTr[m]} {y}</h2>
            <button className="icon-btn" onClick={nextMonth}><i className="fa-solid fa-chevron-right"></i></button>
        </div>
        
        {loading ? <div className="skeleton-loader">Takvim Yükleniyor...</div> : (
          <>
            <div className="calendar-grid-header">
                <div>Pzt</div><div>Sal</div><div>Çar</div><div>Per</div><div>Cum</div><div>Cmt</div><div>Paz</div>
            </div>
            <div className="calendar-grid">
              {blanks.map(b => <div key={'b'+b} className="calendar-day empty"></div>)}
              {days.map(d => {
                const reqStr = `${d.toString().padStart(2,'0')}-${(m+1).toString().padStart(2,'0')}-${y}`;
                const apiData = data ? data.find(x => x.date.gregorian.date === reqStr) : null;
                const isToday = reqStr === todayStr;
                const isSel = selectedDay && selectedDay.date.gregorian.date === reqStr;
                
                // Show indicators only to logged in user for their privacy!
                const dTags = currentUser ? calendarTags.filter(t => t.dateStr === reqStr) : [];
                const dRems = currentUser ? reminders.filter(t => t.internalDate === reqStr) : [];

                return (
                  <div key={d} className={`calendar-day ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}`} onClick={() => { if(apiData) setSelectedDay(apiData); }}>
                     <span className="m-date">{d}</span>
                     {apiData && <span className="h-date">{apiData.date.hijri.day}</span>}
                     
                     {/* Tags Indicator */}
                     {currentUser && (
                         <div className="calendar-tags-row">
                             {dTags.slice(0,3).map(t => <div key={t.id} className={`tag-dot ${t.type}`}></div>)}
                             {dRems.length > 0 && <div className="tag-dot" style={{backgroundColor:'var(--text-primary)'}}></div>}
                         </div>
                     )}
                  </div>
                )
              })}
            </div>

            <div className="calendar-details-card">
              {selectedDay ? (
                <>
                  <p className="detail-gregorian">{selectedDay.date.gregorian.day} {aylarTr[parseInt(selectedDay.date.gregorian.month.number)-1]} {y}</p>
                  <div className="detail-divider"></div>
                  <p className="detail-hijri">{selectedDay.date.hijri.day} {getHijriMonthTr(selectedDay.date.hijri.month.number)} {selectedDay.date.hijri.year}</p>
                  
                  {/* PRIVATE AREA: Tags and Reminders specifically for this day */}
                  {currentUser && (activeTags.length > 0 || activeReminders.length > 0) && (
                      <div style={{marginTop:'15px', background:'var(--bg-color)', padding:'10px', borderRadius:'10px', display:'flex', flexDirection:'column', gap:'8px', border:'1px solid var(--border-color)'}}>
                          {activeTags.map(t => (
                              <div key={t.id} style={{display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:'13px'}}>
                                  <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                                     <div className={`tag-dot ${t.type}`} style={{width:'10px', height:'10px'}}></div>
                                     <span>{t.title}</span>
                                  </div>
                                  <i className="fa-solid fa-times" style={{color:'var(--text-tertiary)', cursor:'pointer'}} onClick={()=>setCalendarTags(calendarTags.filter(x=>x.id!==t.id))}></i>
                              </div>
                          ))}
                          {activeReminders.map(r => (
                               <div key={r.id} style={{display:'flex', alignItems:'center', justifyContent:'space-between', fontSize:'13px'}}>
                                  <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                                     <i className="fa-regular fa-clock" style={{color:'var(--text-primary)'}}></i>
                                     <span>{r.title} ({r.timeStr})</span>
                                  </div>
                                  <i className="fa-solid fa-times" style={{color:'var(--danger-color)', cursor:'pointer'}} onClick={()=>setReminders(reminders.filter(x=>x.id!==r.id))}></i>
                              </div>
                          ))}
                      </div>
                  )}
                  {/* End Private Area */}

                  <div style={{display:'flex', gap:'10px', marginTop:'15px'}}>
                      <button onClick={()=>{ if(currentUser) setShowAddReminder(true); else { alert("Önce giriş yapmalısınız"); openAuth(); } }} className="primary-btn" style={{padding:'8px 12px', fontSize:'14px', flex:'1'}}>
                          <i className="fa-regular fa-bell"></i> Alarm
                      </button>
                      <button onClick={()=>{ if(currentUser) setShowAddTag(true); else { alert("Önce giriş yapmalısınız"); openAuth(); } }} className="secondary-btn" style={{padding:'8px 12px', fontSize:'14px', flex:'1', background:'var(--surface-color)', color:'var(--text-primary)', border:'1px solid var(--border-color)', borderRadius:'10px'}}>
                          <i className="fa-solid fa-tag"></i> Etiket Ekle
                      </button>
                  </div>
                </>
              ) : <p>Lütfen gün seçin</p>}
            </div>
          </>
        )}

        {showAddReminder && <AddReminderModal onClose={()=>setShowAddReminder(false)} onSave={handleCreateReminder} selectedDate={selectedDay?.date?.gregorian} />}
        {showAddTag && <AddTagModal onClose={()=>setShowAddTag(false)} onSave={handleCreateTag} />}
    </div>
  )
}

function AddTagModal({ onClose, onSave }) {
    const [title, setTitle] = useState('');
    const [color, setColor] = useState('custom-1');
    const colors = [
        { c: 'custom-1', hex: '#ef4444' },
        { c: 'custom-2', hex: '#f97316' },
        { c: 'custom-3', hex: '#10b981' },
        { c: 'custom-4', hex: '#3b82f6' },
        { c: 'custom-5', hex: '#8b5cf6' }
    ];

    return (
       <div className="modal-overlay active">
        <div className="modal-content">
            <div className="modal-header">
                <h3>Özel Etiket Ekle</h3>
                <button className="close-modal icon-btn" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="modal-body">
                <div className="form-group">
                     <label>Notunuz (Örn: Dişçi Randevusu, Sınav)</label>
                     <input type="text" value={title} onChange={e=>setTitle(e.target.value)} maxLength={30} placeholder="Kısa bir not yazın..." style={{width:'100%', padding:'12px', borderRadius:'10px', border:'1px solid var(--border-color)', outline:'none', background:'var(--bg-color)', color:'var(--text-primary)'}} />
                </div>
                <div className="form-group">
                     <label>Etiket Rengi</label>
                     <div style={{display:'flex', gap:'15px', marginTop:'10px', justifyContent:'center'}}>
                         {colors.map(col => (
                             <div key={col.c} onClick={()=>setColor(col.c)} style={{width:'36px', height:'36px', borderRadius:'50%', cursor:'pointer', backgroundColor: col.hex, border: color === col.c ? '3px solid var(--text-primary)' : '2px solid transparent', transition:'0.2s'}}></div>
                         ))}
                     </div>
                </div>
                <button onClick={()=>onSave(title, color)} className="primary-btn" disabled={!title}>Etiketi Kaydet</button>
            </div>
        </div>
      </div>
    );
}

// Reminder Modal, GunlerView, LocationModal logic remaining the same...
function AddReminderModal({ onClose, onSave, selectedDate }) {
   const [title, setTitle] = useState('');
   const [time, setTime] = useState('');

   return (
       <div className="modal-overlay active">
        <div className="modal-content">
            <div className="modal-header">
                <h3>Hatırlatıcı Ayarla</h3>
                <button className="close-modal icon-btn" onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="modal-body">
                <div className="form-group">
                     <label>Başlık</label><input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Örn: Oruç için uyanılacak" style={{width:'100%', padding:'12px', borderRadius:'10px', border:'1px solid var(--border-color)', outline:'none', background:'var(--bg-color)', color:'var(--text-primary)'}} />
                </div>
                <div className="form-group">
                     <label>Saat</label><input type="time" value={time} onChange={e=>setTime(e.target.value)} style={{width:'100%', padding:'12px', borderRadius:'10px', border:'1px solid var(--border-color)', outline:'none', background:'var(--bg-color)', color:'var(--text-primary)'}} />
                </div>
                <p style={{fontSize:'12px', color:'var(--text-tertiary)', marginBottom:'15px'}}>Seçilen Gün: {selectedDate?.day}-{selectedDate?.month?.number}-{selectedDate?.year}</p>
                <button onClick={()=>onSave(title, time)} className="primary-btn" disabled={!title || !time}>Kaydet</button>
            </div>
        </div>
      </div>
   );
}


function GunlerView() {
  const [tab, setTab] = useState('dini');
  const [detailModal, setDetailModal] = useState(null);
  const aylarTr = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
  const now = new Date();

  return (
    <div className="view active">
      <div className="tabs-container">
          <button className={`tab-btn ${tab==='dini'?'active':''}`} onClick={()=>setTab('dini')}>Dini Günler</button>
          <button className={`tab-btn ${tab==='milli'?'active':''}`} onClick={()=>setTab('milli')}>Milli Bayramlar</button>
      </div>
      <div className="days-list-container active">
        {tab === 'milli' && NATIONAL_HOLIDAYS.map((h, i) => {
            let target = new Date(now.getFullYear(), h.month - 1, h.day);
            if (target < now) target = new Date(now.getFullYear() + 1, h.month - 1, h.day);
            const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
            return (
              <div key={i} className="day-card milli" onClick={() => setDetailModal(h)} style={{cursor:'pointer', borderLeft:'4px solid var(--primary-color)'}}>
                  <div className="day-date-circle"><span className="d-day">{h.day}</span><span className="d-month">{aylarTr[h.month-1]}</span></div>
                  <div className="day-info"><h3>{h.name}</h3><p style={{display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{h.desc}</p></div>
                  <div className="day-remaining">{diff} Gün</div>
              </div>
            )
        })}
        {tab === 'dini' && RELIGIOUS_DAYS_2026.map((h, i) => {
            const target = new Date(h.date);
            const today = new Date(); today.setHours(0,0,0,0);
            const isPast = target < today;
            const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
            return (
              <div key={i} className="day-card" onClick={() => setDetailModal(h)} style={{cursor:'pointer', borderLeft:'4px solid var(--accent-color)'}}>
                  <div className="day-date-circle"><span className="d-day">{target.getDate()}</span><span className="d-month">{aylarTr[target.getMonth()]}</span></div>
                  <div className="day-info"><h3>{h.name}</h3><p style={{display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{h.desc}</p></div>
                  <div className="day-remaining" style={isPast ? {opacity:0.5} : {}}>{isPast?'Geçti':`${diff} Gün`}</div>
              </div>
            )
        })}
      </div>
      {detailModal && (
        <div className="modal-overlay active">
           <div className="modal-content">
               <div className="modal-header">
                   <h3><i className="fa-solid fa-star" style={{color:'var(--accent-color)', marginRight:'8px'}}></i> {detailModal.name}</h3>
                   <button className="close-modal icon-btn" onClick={() => setDetailModal(null)}><i className="fa-solid fa-xmark"></i></button>
               </div>
               <div className="modal-body">
                   <p style={{fontSize:'16px', lineHeight:'1.6', color:'var(--text-primary)'}}>{detailModal.desc}</p>
                   {detailModal.date && <p style={{marginTop:'15px', fontSize:'12px', color:'var(--text-tertiary)'}}>Tarih: {new Date(detailModal.date).toLocaleDateString('tr-TR')}</p>}
                   <button className="primary-btn" onClick={() => setDetailModal(null)} style={{marginTop:'20px'}}>Anladım, Kapat</button>
               </div>
           </div>
        </div>
      )}
    </div>
  )
}

function LocationModal({ onClose }) {
  const [city, setCity] = useState('');
  const [distr, setDistr] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);

  const dists = city ? (illerData.find(il => il.name === city)?.districts || []) : [];

  const handleSave = () => {
    const loc = { method: 'manual', city, district: distr, latitude: null, longitude: null };
    localStorage.setItem('app_location', JSON.stringify(loc));
    onClose(loc);
  }

  const handleGPS = () => {
    setGpsLoading(true);
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const loc = { method: 'gps', latitude: pos.coords.latitude, longitude: pos.coords.longitude, city: 'GPS Konumu', district: '' };
                localStorage.setItem('app_location', JSON.stringify(loc));
                onClose(loc);
            },
            (err) => { alert("Konum alınamadı. Lütfen ili manuel seçiniz."); setGpsLoading(false); }, { enableHighAccuracy: false, timeout: 5000, maximumAge: 0 }
        );
    } else { alert("Tarayıcınız geolokasyon desteklemiyor."); setGpsLoading(false); }
  }

  return (
    <div className="modal-overlay active">
        <div className="modal-content">
            <div className="modal-header">
                <h3>Konum Ayarları</h3>
                <button className="close-modal icon-btn" onClick={()=>onClose(null)}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="modal-body">
                <button onClick={handleGPS} className="primary-btn gps-btn" disabled={gpsLoading}>
                    {gpsLoading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-location-crosshairs"></i>} 
                    {gpsLoading ? ' Konum Bulunuyor...' : ' GPS ile Konumumu Bul'}
                </button>
                <div className="divider"><span>veya Manuel Seçin</span></div>
                <div className="form-group">
                    <label>İl Seçiniz</label>
                    <select value={city} onChange={e => {setCity(e.target.value); setDistr('')}}>
                        <option value="">Seçiniz...</option>
                        {illerData.map(c => c.name).sort((a,b)=>a.localeCompare(b,'tr')).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                {city && (
                  <div className="form-group">
                      <label>İlçe Seçiniz</label>
                      <select value={distr} onChange={e => setDistr(e.target.value)}>
                          <option value="">İlçe Seçiniz...</option>
                          {dists.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                  </div>
                )}
                <button onClick={handleSave} className="primary-btn" disabled={!city || !distr}>Kaydet</button>
            </div>
        </div>
    </div>
  )
}
