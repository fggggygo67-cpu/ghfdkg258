// محرك الدردشة الملكي المطور - نسخة التنسيق الموحد واليوتيوب - ابن هادي بجدارة
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const roomId = new URLSearchParams(window.location.search).get('roomId') || 'general';

let currentPlayingAudio = null;
let currentPlayingBtn = null;

const NATION_FLAGS = {
    'العراق': '🇮🇶', 'السعودية': '🇸🇦', 'سوريا': '🇸🇾', 'فلسطين': '🇵🇸', 'الأردن': '🇯🇴',
    'مصر': '🇪🇬', 'الكويت': '🇰🇼', 'الإمارات': '🇦🇪', 'قطر': '🇶🇦', 'عمان': '🇴🇲',
    'البحرين': '🇧🇭', 'لبنان': '🇱🇧', 'اليمن': '🇾🇪', 'المغرب': '🇲🇦', 'الجزائر': '🇩🇿', 'تونس': '🇹🇳'
};

const COMPANION_MAP = {
    'p1': 'رفيق الشخصي/Cat Love Sticker by TutoTOONS - Find & Share on GIPHY.gif',
    'p2': 'رفيق الشخصي/Happy Dog Sticker by TutoTOONS - Find & Share on GIPHY.gif',
    'p3': 'رفيق الشخصي/Play Time Dog Sticker by Little Tikes - Find & Share on GIPHY.gif',
    'p4': 'رفيق الشخصي/Im Here Hello Sticker - Find & Share on GIPHY.gif',
    'p5': 'رفيق الشخصي/White Cat Love Sticker by TutoTOONS - Find & Share on GIPHY.gif',
    'p6': 'رفيق الشخصي/Happy Tom And Jerry Sticker by Cartoon Network Asia - Find & Share on GIPHY.gif',
    'p7': 'رفيق الشخصي/Mimmo Paper Higiênico Folha Dupla e Tripla.gif',
    'p8': 'رفيق الشخصي/تنزيل (10).gif',
    'p9': 'رفيق الشخصي/تنزيل (11).gif',
    'p10': 'رفيق الشخصي/Лисенок - Анимационные картинكي - Красивые картинки анимации - Открытки لـلتهنئة.gif',
    'p11': 'رفيق الشخصي/15404186_gif (500×500).gif',
    'p12': 'رفيق الشخصي/تنزيل (13).gif',
    'p13': 'رفيق الشخصي/تنزيل (14).gif'
};

const getLvl = (xp) => Math.floor(Math.sqrt((xp || 0) / 100)) + 1;

window.mentionUser = function(name) {
    if(!messageInput) return;
    const currentText = messageInput.value;
    messageInput.value = currentText + `@${name} `;
    messageInput.focus();
};

function processMessageContent(text) {
    // 1. تـلوين الـمنشن الـياقوتـي
    text = text.replace(/@(\S+)/g, '<span class="mention-tag" onclick="window.mentionUser(\'$1\')">@$1</span>');
    
    // 2. محرك اليوتيوب الشامل
    const ytRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const ytMatch = text.match(ytRegex);
    if (ytMatch) {
        const videoId = ytMatch[1];
        text = text.replace(ytRegex, `<div class="yt-embed-container"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`);
    }
    return text;
}

window.sendMessage = function() {
    const text = messageInput.value.trim();
    if (!text || !window.currentUser || !window.userData) return;
    const myLvl = getLvl(window.userData.xp || 0);

    db.ref(`messages/${roomId}`).push({
        senderId: window.currentUser.uid,
        senderName: window.userData.username,
        senderAvatar: window.userData.avatar || "",
        senderLvl: myLvl,
        senderNation: window.userData.nation || "العراق",
        rank: window.userData.rank || "رعية",
        companion: window.userData.activeCompanion || null,
        msgBar: window.userData.activeMsgBar || null,
        activeFrame: window.userData.activeFrame || null,
        content: text,
        type: 'text',
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    db.ref(`users/${window.currentUser.uid}/xp`).transaction(xp => (xp || 0) + 10);
    messageInput.value = '';
};

db.ref(`messages/${roomId}`).limitToLast(25).on('child_added', snap => {
    const msg = snap.val();
    const isMe = msg.senderId === window.currentUser?.uid;
    const div = document.createElement('div');
    div.className = `message-wrapper ${isMe ? 'my-msg' : ''}`;

    // تـنسيق الـهوية الـموحد بجدارة
    const companionImg = msg.companion && COMPANION_MAP[msg.companion] ? `<img src="${encodeURI(COMPANION_MAP[msg.companion])}" class="msg-companion-icon" loading="lazy">` : '';
    const lvlTag = `<span class="user-lvl-badge">Lv.${msg.senderLvl || 1}</span>`;
    const nationFlag = `<span class="nation-flag-tag">${NATION_FLAGS[msg.senderNation] || '🇮🇶'}</span>`;
    const nameHTML = `<span class="msg-name" onclick="window.mentionUser('${msg.senderName}')">${lvlTag}${nationFlag} <span class="u-display-name">${msg.senderName}</span> ${companionImg}</span>`;
    const separator = `<div class="royal-v-line"></div>`;
    
    let avatarHTML = `<img src="${window.fixAvatar(msg.senderAvatar)}" class="sender-avatar" loading="lazy" onclick="window.showUserOptions('${msg.senderId}')">`;
    if(msg.activeFrame) {
        avatarHTML = `<div class="avatar-frame-container"><img src="${msg.activeFrame}" class="user-frame frame-anim" loading="lazy"><img src="${window.fixAvatar(msg.senderAvatar)}" class="sender-avatar framed" loading="lazy" onclick="window.showUserOptions('${msg.senderId}')"></div>`;
    }

    if (msg.type === 'magic-scroll') {
        div.innerHTML = `<div class="message scroll-message-box"><div class="msg-header">${avatarHTML}${separator}${nameHTML}</div><div class="scroll-body"><img src="${msg.imageUrl}" class="scroll-img-main" loading="lazy" onclick="window.open(this.src)"><div class="scroll-footer">📜 نُقش في ديوان المملكة</div></div></div>`;
    } else if (msg.type === 'voice-note') {
        div.innerHTML = `<div class="message voice-note-box"><div class="msg-header">${avatarHTML}${separator}${nameHTML}</div><div class="voice-player-ui"><button class="play-voice-btn" onclick="handleVoiceAction('${msg.voiceData}', this)"><i class="fas fa-play"></i></button><div class="voice-wave-anim"><span></span><span></span><span></span><span></span><span></span></div><span style="font-size:9px; color:gold; margin-right:10px; font-weight:900;">بصمة صوتية ✨</span></div></div>`;
    } else {
        div.innerHTML = `<div class="message ${msg.msgBar || ''}"><div class="msg-header" style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">${avatarHTML}${separator}${nameHTML}</div><div class="msg-content-wrapper" style="background:transparent; border:none; padding:0;"><div class="msg-text" style="font-size:14px; font-weight:700;">${processMessageContent(msg.content)}</div></div></div>`;
    }

    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
});

window.handleVoiceAction = function(base64, btn) {
    if (currentPlayingAudio && currentPlayingBtn === btn) { stopCurrentVoice(); return; }
    if (currentPlayingAudio) stopCurrentVoice();
    currentPlayingAudio = new Audio(base64);
    currentPlayingBtn = btn;
    btn.querySelector('i').className = 'fas fa-stop';
    btn.parentElement.querySelector('.voice-wave-anim').classList.add('active');
    currentPlayingAudio.play();
    currentPlayingAudio.onended = () => stopCurrentVoice();
};

function stopCurrentVoice() {
    if (currentPlayingAudio) { currentPlayingAudio.pause(); currentPlayingAudio = null; }
    if (currentPlayingBtn) {
        currentPlayingBtn.querySelector('i').className = 'fas fa-play';
        currentPlayingBtn.parentElement.querySelector('.voice-wave-anim').classList.remove('active');
        currentPlayingBtn = null;
    }
}

const style = document.createElement('style');
style.textContent = `
    .msg-name { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; transition: 0.2s; white-space: nowrap; }
    .u-display-name { font-weight: 900; color: inherit; font-size: 13px; }
    .user-lvl-badge { background: linear-gradient(135deg, #ffd700, #b8860b); color: #000; font-size: 8px; font-weight: 900; padding: 2px 6px; border-radius: 6px; box-shadow: 0 0 8px gold; border: 0.5px solid #fff; flex-shrink: 0; }
    .nation-flag-tag { font-size: 14px; filter: drop-shadow(0 0 5px rgba(255,255,255,0.2)); flex-shrink: 0; }
    .msg-companion-icon { width: 30px; height: 30px; object-fit: contain; filter: drop-shadow(0 0 5px gold); flex-shrink: 0; }
    .royal-v-line { width: 1.5px; height: 25px; background: linear-gradient(to bottom, transparent, gold, transparent); margin: 0 5px; opacity: 0.6; flex-shrink: 0; }
    .sender-avatar { width: 40px; height: 40px; border-radius: 10px; border: 1.5px solid gold; object-fit: cover; flex-shrink: 0; }
    .avatar-frame-container { position: relative; width: 45px; height: 45px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .user-frame { position: absolute; inset: -10px; width: 65px; height: 65px; z-index: 2; pointer-events: none; }
    .sender-avatar.framed { width: 36px; height: 36px; border: none; z-index: 1; border-radius: 8px; }
    .yt-embed-container { position: relative; width: 100%; max-width: 320px; padding-bottom: 56.25%; height: 0; margin-top: 15px; border-radius: 20px; overflow: hidden; border: 2px solid gold; }
    .yt-embed-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
    .mention-tag { color: #ff4757 !important; font-weight: 900; cursor: pointer; text-shadow: 0 0 10px rgba(255, 71, 87, 0.5); }
`;
document.head.appendChild(style);
