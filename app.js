/**
 * ==========================================================
 * المحرك الإمبراطوري الشامل (The Imperial Core Engine)
 * الإصدار: 6.0.0 - نسخة السيادة المطلقة والتحصين الكامل
 * مبرمج المملكة: ابن هادي (بجدارة)
 * ----------------------------------------------------------
 * هذا الملف هو العقل المدبر لكافة دواوين المملكة.
 * يمنع التلاعب بـهذا الصرح لـغير أصحاب المقام السامي.
 * ==========================================================
 */

// --- [ 1. المكتبة المركزية والـثوابت ] ---
const KINGDOM_CORE = {
    VER: "6.0.0",
    MASTER: "IBN HADI",
    INTEREST: 0.001,      // 0.1% أرباح يومية
    XP_UNIT: 10,          // خبرة الرسالة
    ENTRY_DURATION: 10000, // مدة الدخولية
    DECREE_TIME: 15000    // مدة المرسوم العالمي
};

// مراجع السيطرة العالمية
window.roomId = new URLSearchParams(window.location.search).get('roomId') || 'general';
window.calculateLevel = (xp) => Math.floor(Math.sqrt((xp || 0) / 100)) + 1;

// خريطة أعلام السيادة الوطنية
window.NATION_FLAGS = {
    'العراق': '🇮🇶', 'السعودية': '🇸🇦', 'سوريا': '🇸🇾', 'فلسطين': '🇵🇸', 'الأردن': '🇯🇴',
    'مصر': '🇪🇬', 'الكويت': '🇰🇼', 'الإمارات': '🇦🇪', 'قطر': '🇶🇦', 'عمان': '🇴🇲',
    'البحرين': '🇧🇭', 'لبنان': '🇱🇧', 'اليمن': '🇾🇪', 'المغرب': '🇲🇦', 'الجزائر': '🇩🇿', 
    'تونس': '🇹🇳', 'السودان': '🇸🇩', 'ليبيا': '🇱🇾'
};

// --- [ 2. محرك الـواجهة والـتنبيهات ] ---
const RoyalUI = {
    notify: (msg, type = "info") => {
        let hub = document.getElementById('royal-notif-hub');
        if (!hub) {
            hub = document.createElement('div'); hub.id = 'royal-notif-hub';
            hub.style = "position:fixed; top:25px; left:50%; transform:translateX(-50%); z-index:9999999; display:flex; flex-direction:column; gap:12px; width:90%; max-width:380px; pointer-events:none;";
            document.body.appendChild(hub);
        }
        const toast = document.createElement('div');
        const colors = { success: "#2ed573", error: "#ff4757", info: "#ffd700", warning: "#ffa500" };
        toast.style = `background:rgba(10,10,10,0.95); border:2px solid ${colors[type]}; color:#fff; padding:18px; border-radius:25px; font-size:13px; font-weight:900; text-align:center; animation: royalFadeIn 0.5s forwards; backdrop-filter:blur(15px); box-shadow:0 15px 40px rgba(0,0,0,0.6);`;
        toast.innerHTML = msg; hub.appendChild(toast);
        setTimeout(() => { if(toast) { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 600); } }, 5000);
    },
    play: (url) => { try { new Audio(url).play(); } catch(e){} }
};
window.showNotification = RoyalUI.notify;

// --- [ 3. محرك الـمصادقة والـحماية ] ---
firebase.auth().onAuthStateChanged((user) => {
    applyKingdomTheme();
    if (user) {
        window.currentUser = user;
        db.ref(`users/${user.uid}`).on('value', snap => {
            const data = snap.val();
            if (!data) return;

            // رصد التسلل أو الحظر
            if (data.isBanned) window.location.replace("index.html");

            // رصد الترقية للمستويات العليا
            const oldLvl = window.calculateLevel(window.userData?.xp || 0);
            const newLvl = window.calculateLevel(data.xp || 0);
            if (newLvl > oldLvl && window.userData) triggerImperialLevelUp(newLvl);

            window.userData = data;
            if(!window.initialized) {
                window.initialized = true;
                igniteKingdomSystems();
            }
        });
    } else {
        const path = window.location.pathname;
        if (!path.includes('login.html') && !path.includes('index.html')) window.location.replace('login.html');
    }
});

// --- [ 4. بـدء تـشغيل الـأنظمة الـسيادية ] ---
function igniteKingdomSystems() {
    console.log(`%c 🔱 KINGDOM CORE v${KINGDOM_CORE.VER} ONLINE 🔱 `, "background: gold; color: #000; font-weight: bold; padding: 5px;");
    
    // تشغيل الرادارات الأساسية لكافة الصفحات
    if(typeof window.listenForMessages === 'function') window.listenForMessages();
    if(typeof window.listenForOnlineUsers === 'function') window.listenForOnlineUsers();
    if(typeof window.listenForGifts === 'function') window.listenForGifts();
    if(typeof window.listenForFriendRequests === 'function') window.listenForFriendRequests();
    
    // تفعيل بروتوكولات السطوة
    activateRemoteControl();   // التحكم عن بعد
    activateModeration();      // إدارة الغرف
    activateGlobalDecrees();   // المراسيم
    activateOnlineCounter();   // العداد
    activateEntryProtocol();   // مراسم الدخول
    activateUIVisibility();    // الأزرار
    
    // إيداع الأرباح التلقائية (مرة كل 24 ساعة)
    processWealthGrowth();
}

// --- [ 5. مركز الـقيادة والـسيطرة (Remote Control) ] ---
function activateRemoteControl() {
    db.ref('globalCommands').on('value', snap => {
        const cmd = snap.val();
        if(!cmd || (Date.now() - cmd.timestamp > 12000)) return;

        const execute = {
            'freeze': () => {
                document.body.innerHTML = '<div style="height:100vh; display:flex; align-items:center; justify-content:center; background:#000; color:gold; font-weight:900; text-align:center; padding:30px; flex-direction:column; animation:fadeIn 1s;"><i class="fas fa-snowflake" style="font-size:100px; margin-bottom:30px; filter:drop-shadow(0 0 20px cyan);"></i><h1 style="font-size:32px;">لقد تـم تـجميد وصولك بـأمر السيادة! ❄️</h1><p style="margin-top:20px; color:#555;">المملكة تـرصد كل حـركة...</p></div>';
                RoyalUI.play('https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3');
            },
            'shutdown': () => { document.body.style.opacity = '0'; document.body.style.pointerEvents = 'none'; },
            'poweron': () => { document.body.style.opacity = '1'; document.body.style.pointerEvents = 'auto'; },
            'logout': () => firebase.auth().signOut().then(() => window.location.replace("index.html")),
            'redirect': () => window.location.href = "https://google.com",
            'wipe': () => { localStorage.clear(); sessionStorage.clear(); location.reload(); }
        };
        if(execute[cmd.type]) execute[cmd.type]();
    });
}

// --- [ 6. ميزات الـمالك والـسطوة الإدارية ] ---
function activateModeration() {
    // محرك "إطباق الصمت"
    db.ref(`rooms/${window.roomId}/isMuted`).on('value', snap => {
        const isMuted = snap.val() || false;
        const input = document.getElementById('messageInput');
        const rank = window.userData.rank || 'رعية';
        const isMaster = ['مبرمج المملكة', 'مبرمج التطبيق', 'مالك', 'المالك'].includes(rank);

        if (input) {
            if (isMuted && !isMaster) {
                input.disabled = true;
                input.placeholder = "الـديوان فـي حالة صـمت بـأمر الـمالك... 🤐";
                input.style.opacity = "0.5";
            } else {
                input.disabled = false;
                input.placeholder = "اكتب هنا...";
                input.style.opacity = "1";
            }
        }
    });
}

function activateUIVisibility() {
    const settingsBtn = document.getElementById('btnRoomSettings');
    const clearChatBtn = document.getElementById('toolClearChat');
    if (!window.userData || !window.roomId) return;

    const rank = window.userData.rank || 'رعية';
    const masters = ['مبرمج المملكة', 'مبرمج التطبيق', 'مالك', 'المالك', 'مدير'];
    
    db.ref(`rooms/${window.roomId}`).once('value', snap => {
        const room = snap.val() || {};
        const isOwner = (room.ownerId === window.currentUser.uid);
        const isMaster = masters.includes(rank);

        if (settingsBtn) settingsBtn.style.display = (isOwner || isMaster) ? 'flex' : 'none';
        if (clearChatBtn) clearChatBtn.style.display = (isOwner || isMaster || rank === 'وزير') ? 'flex' : 'none';
    });
}

// --- [ 7. مـراسم الـدخول والـمراسيم الـملكـية ] ---
function activateEntryProtocol() {
    // إعلان الدخول للمتواجدين
    if(window.userData.entryVideo) {
        db.ref(`rooms/${window.roomId}/entryEvents`).push({ 
            name: window.userData.username, video: window.userData.entryVideo, timestamp: firebase.database.ServerValue.TIMESTAMP 
        });
    }

    // رصد دخول الآخرين
    db.ref(`rooms/${window.roomId}/entryEvents`).limitToLast(1).on('child_added', snap => {
        const entry = snap.val();
        if (entry && entry.video && (Date.now() - (entry.timestamp || 0)) < 15000) {
            triggerEntryVideo(entry.video, entry.name);
        }
    });
}

function triggerEntryVideo(url, name) {
    if (document.getElementById('entryOverlay')) return;
    const div = document.createElement('div');
    div.id = 'entryOverlay';
    div.style = `position:fixed; top:-600px; left:50%; transform:translateX(-50%); width:320px; height:540px; z-index:20000; border-radius:35px; overflow:hidden; border:4px solid gold; box-shadow:0 0 80px gold; background:#000; transition: 1.5s cubic-bezier(0.19, 1, 0.22, 1); opacity:0; pointer-events:none;`;
    div.innerHTML = `<video id="vEnt" src="${url}" autoplay playsinline style="width:100%; height:100%; object-fit:cover;"></video><div style="position:absolute; inset:0; background:linear-gradient(transparent, rgba(0,0,0,0.9)); display:flex; flex-direction:column; justify-content:flex-end; padding:25px; text-align:center;"><div style="color:gold; font-size:10px; font-weight:900; letter-spacing:4px; margin-bottom:8px;">وصول السيادة المطلقة</div><h2 style="color:#fff; font-size:24px; font-weight:900; text-shadow:0 0 10px gold;">${name}</h2></div>`;
    document.body.appendChild(div);
    setTimeout(() => { div.style.top = "50%"; div.style.transform = "translate(-50%, -50%)"; div.style.opacity = "1"; }, 100);
    const v = document.getElementById('vEnt'); v.play().catch(() => {});
    setTimeout(() => { if(div) { div.style.top = "-600px"; div.style.opacity = '0'; setTimeout(() => div.remove(), 1500); } }, KINGDOM_CORE.ENTRY_DURATION); 
}

function activateGlobalDecrees() {
    const overlay = document.getElementById('globalDecreeOverlay');
    if(!overlay) return;
    db.ref('globalDecrees').limitToLast(1).on('child_added', snap => {
        const decree = snap.val();
        if(!decree || (Date.now() - decree.timestamp > 15000)) return;
        overlay.innerHTML = `<div class="decree-bar ${decree.style}"><div style="font-size:11px; opacity:0.8; margin-bottom:8px; font-weight:900;">📢 مرسوم إمبراطوري مـن [ ${decree.senderName} ]</div><div style="font-size:18px;">${decree.message}</div></div>`;
        overlay.style.display = 'flex';
        RoyalUI.play('https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3');
        setTimeout(() => { overlay.style.display = 'none'; }, 12000);
    });
}

// --- [ 8. أنظمة الـنمو الـمالـي والـترقية ] ---
function triggerImperialLevelUp(lvl) {
    const div = document.createElement('div');
    div.style = "position:fixed; inset:0; z-index:999999; background:rgba(0,0,0,0.9); display:flex; align-items:center; justify-content:center; backdrop-filter:blur(20px); animation: fadeIn 0.6s;";
    div.innerHTML = `<div style="text-align:center; animation:royalPop 0.8s forwards;"><i class="fas fa-crown" style="font-size:130px; color:gold; filter:drop-shadow(0 0 40px gold);"></i><h1 style="color:#fff; font-size:45px; margin-top:25px; font-weight:900; font-family:'Amiri';">ارتقاء سيادي!</h1><p style="color:gold; font-size:26px; font-weight:900;">لقد وصلت لـلمستوى [ ${lvl} ]</p><div style="margin-top:30px; height:4px; width:150px; background:gold; border-radius:10px; margin-left:auto; margin-right:auto;"></div></div>`;
    document.body.appendChild(div);
    RoyalUI.play('https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3');
    setTimeout(() => { div.style.opacity = '0'; setTimeout(() => div.remove(), 800); }, 6000);
}

async function processWealthGrowth() {
    const savings = window.userData.bankSavings || 0;
    if (savings > 0) {
        const profit = Math.floor(savings * KINGDOM_CORE.INTEREST);
        await db.ref(`users/${window.currentUser.uid}/bankSavings`).transaction(s => (s || 0) + profit);
        RoyalUI.notify(`تـم إيداع أرباح الـخزنة الـيومية: +${profit} 🪙`, "success");
    }
}

// --- [ 9. الـتنسيق والـجمالية الـعليا ] ---
function applyKingdomTheme() {
    const theme = localStorage.getItem('royal_chat_theme') || 'default';
    const themes = {
        'default': { bg: 'radial-gradient(circle at center, #1a0520 0%, #000 100%)', accent: '#FFD700' },
        'ruby': { bg: 'radial-gradient(circle at center, #2a0505 0%, #000 100%)', accent: '#ff4757' },
        'emerald': { bg: 'radial-gradient(circle at center, #052a05 0%, #000 100%)', accent: '#2ed573' },
        'ocean': { bg: 'radial-gradient(circle at center, #05052a 0%, #000 100%)', accent: '#1e90ff' }
    };
    const t = themes[theme] || themes['default'];
    document.body.style.background = t.bg;
    document.documentElement.style.setProperty('--gold', t.accent);
    
    let style = document.getElementById('imperial-core-style') || document.createElement('style');
    style.id = 'imperial-core-style';
    style.innerHTML = `
        .top-icons-bar .side-icon i, .nav-royal-item i, .btn-menu i, .main-seat-btn, .send-btn i { color: ${t.accent} !important; }
        .badge, .points-badge, .btn-gold, .btn-recharge { background: ${t.accent} !important; }
        .top-icons-bar, .bottom-nav-royal, .royal-sidebar { border-color: ${t.accent}33 !important; }
        @keyframes royalFadeIn { from { opacity:0; transform:translateY(-20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes royalPop { 0% { transform:scale(0.5); opacity:0; } 100% { transform:scale(1); opacity:1; } }
    `;
    if(!style.parentElement) document.head.appendChild(style);
}

// --- [ 10. الـأدوات والـمقتنيات ] ---
function activateOnlineCounter() {
    const badge = document.getElementById('onlineBadge');
    if (badge) {
        db.ref(`rooms/${window.roomId}/online`).on('value', snap => {
            const count = snap.numChildren();
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    }
}

window.toggleQuickTools = function() {
    const qt = document.getElementById('quickTools');
    if(qt) qt.style.display = (qt.style.display === 'flex' ? 'none' : 'flex');
};

window.fixAvatar = function(url) { 
    return (!url || typeof url !== 'string' || url.length < 10) ? "https://ui-avatars.com/api/?background=random&color=fff&name=User" : url; 
};

// --- [ 11. وظائف الـسطوة الـبرمجية ] ---
window.ImperialEngine = {
    sanitize: (text) => { const d = document.createElement('div'); d.textContent = text; return d.innerHTML; },
    format: (n) => new Intl.NumberFormat('ar-EG').format(n),
    getRankColor: (r) => { 
        const c = { 'مبرمج المملكة': '#ff4757', 'مالك': 'gold', 'وزير': 'orange' };
        return c[r] || '#eee';
    }
};

console.log(`%c [SUCCESS] IMPERIAL CORE v${KINGDOM_CORE.VER} IS NOW MASTER OF THE REALM. `, "color: #2ed573; font-weight: bold;");
// ==========================================
// نـهاية الـمخطوطة الـبرمجية - بـأمر الـسيادة
// ==========================================
