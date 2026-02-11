// ================================================
// محرك المقاعد الصوتية المطور (النسخة الماسية) - ابن هادي بجدارة
// ================================================

// إعدادات Agora - التوكن والمعرف واسم القناة
window.AGORA_CONFIG = {
    appId: "3abb1d2430924874aa0f3e18e71d6546",
    channelName: "kkkk",
    token: "007eJxTYHhSIZJxafamuuB9Cu8lVoj9vfRtysOOM2+mfbRkiA6SajJTYDBOTEoyTDEyMTawNDKxMDdJTDRIM041tEg1N0wxMzUxe3u6J7MhkJFh3sdHLIwMEAjiszBkAwEDAwD0CyI2",
    uid: null,
    client: null,
    localTracks: null
};

// تهيئة المقاعد الصوتية
window.initVoiceSeats = function() {
    if (!window.roomId) {
        console.log("❌ لا يوجد roomId - تأخير التهيئة");
        setTimeout(window.initVoiceSeats, 1000);
        return;
    }
    
    console.log("✅ تهيئة المقاعد الصوتية الماسية...");
    
    // إنشاء 6 مقاعد صوتية في الـDOM إذا لم تكن موجودة
    const seatsContainer = document.getElementById('voiceSeatsBar');
    if (!seatsContainer) {
        console.log("❌ voiceSeatsBar غير موجود");
        return;
    }
    
    if (seatsContainer.children.length === 0) {
        seatsContainer.innerHTML = '';
        for (let i = 1; i <= 6; i++) {
            const seatDiv = document.createElement('div');
            seatDiv.className = 'voice-seat vacant';
            seatDiv.id = `voiceSeat${i}`;
            seatDiv.setAttribute('onclick', `window.handleSeatClick(${i})`);
            seatDiv.innerHTML = `
                <div class="seat-number">${i}</div>
                <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" class="seat-avatar" alt="مقعد شاغر">
                <div class="seat-name">مقاعد الصوت</div>
                <div class="seat-status muted" id="seatStatus${i}"><i class="fas fa-volume-mute"></i></div>
                <div class="seat-controls">
                    <button class="seat-btn join-btn" onclick="event.stopPropagation(); window.joinVoiceSeat(${i})"><i class="fas fa-microphone"></i></button>
                    <button class="seat-btn leave-btn" onclick="event.stopPropagation(); window.leaveVoiceSeat(${i})" style="display:none;"><i class="fas fa-sign-out-alt"></i></button>
                    <button class="seat-btn mute-btn" onclick="event.stopPropagation(); window.toggleMuteSeat(${i})"><i class="fas fa-volume-mute"></i></button>
                </div>
            `;
            seatsContainer.appendChild(seatDiv);
        }
        console.log("✅ تم إنشاء 6 مقاعد صوتية");
    }
    
    // الاستماع لتغييرات المقاعد في Firebase
    db.ref(`rooms/${window.roomId}/voiceSeats`).on('value', snap => {
        const seats = snap.val() || {};
        const seatElements = document.querySelectorAll('.voice-seat');
        let mySeatIndex = null;

        // تحديد عدد المقاعد بـ 6 فقط
        const maxSeats = 6;
        
        seatElements.forEach((seatEl, index) => {
            const seatNum = index + 1;
            if (seatNum > maxSeats) {
                seatEl.style.display = 'none';
                return;
            }
            seatEl.style.display = 'flex';
            
            const data = seats[seatNum];

            if (data && data.uid) {
                seatEl.classList.remove('vacant');
                seatEl.classList.add('occupied');
                if (window.currentUser && data.uid === window.currentUser.uid) {
                    mySeatIndex = seatNum;
                    window.currentMySeat = seatNum;
                }

                // تحديث حالة الوميض والـكتم بـدقة
                if (data.isSpeaking) {
                    seatEl.classList.add('is-speaking');
                } else {
                    seatEl.classList.remove('is-speaking');
                }

                if (data.muted) {
                    seatEl.classList.add('muted-active');
                } else {
                    seatEl.classList.remove('muted-active');
                }

                // تحديث محتوى المقعد
                const avatarImg = seatEl.querySelector('.seat-avatar');
                const nameDiv = seatEl.querySelector('.seat-name');
                const statusDiv = seatEl.querySelector('.seat-status');
                
                if (avatarImg) avatarImg.src = window.fixAvatar(data.avatar);
                if (nameDiv) {
                    nameDiv.textContent = data.username || "رعية";
                    nameDiv.style.background = 'rgba(0, 100, 0, 0.5)';
                }
                if (statusDiv) {
                    statusDiv.className = `seat-status ${data.muted ? 'muted' : ''}`;
                    statusDiv.innerHTML = `<i class="fas ${data.muted ? 'fa-volume-mute' : 'fa-volume-up'}"></i>`;
                }
                
                // تحديث أزرار التحكم
                const joinBtn = seatEl.querySelector('.join-btn');
                const leaveBtn = seatEl.querySelector('.leave-btn');
                
                if (joinBtn && leaveBtn) {
                    if (window.currentUser && data.uid === window.currentUser.uid) {
                        joinBtn.style.display = 'none';
                        leaveBtn.style.display = 'flex';
                    } else {
                        joinBtn.style.display = 'flex';
                        leaveBtn.style.display = 'none';
                    }
                }
            } else {
                // مقعد شاغر
                seatEl.classList.remove('occupied', 'is-speaking', 'muted-active');
                seatEl.classList.add('vacant');
                
                const avatarImg = seatEl.querySelector('.seat-avatar');
                const nameDiv = seatEl.querySelector('.seat-name');
                const statusDiv = seatEl.querySelector('.seat-status');
                const joinBtn = seatEl.querySelector('.join-btn');
                const leaveBtn = seatEl.querySelector('.leave-btn');
                
                if (avatarImg) avatarImg.src = 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
                if (nameDiv) {
                    nameDiv.textContent = 'مقاعد الصوت';
                    nameDiv.style.background = 'rgba(0, 0, 0, 0.5)';
                }
                if (statusDiv) {
                    statusDiv.className = 'seat-status muted';
                    statusDiv.innerHTML = '<i class="fas fa-volume-mute"></i>';
                }
                if (joinBtn) joinBtn.style.display = 'flex';
                if (leaveBtn) leaveBtn.style.display = 'none';
            }
        });

        // تحديث زر التحكم الرئيسي
        const mainBtn = document.getElementById('mainSeatControl');
        if (mainBtn) {
            if (mySeatIndex) {
                mainBtn.classList.add('on-seat');
                mainBtn.innerHTML = `<i class="fas fa-sign-out-alt"></i>`;
                window.currentMySeat = mySeatIndex;
            } else {
                mainBtn.classList.remove('on-seat');
                mainBtn.innerHTML = `<i class="fas fa-chair"></i>`;
                window.currentMySeat = null;
            }
        }
    });
};

// الانضمام التلقائي للمقعد
window.toggleAutoSeat = function() {
    if (!window.currentUser || !window.userData) {
        alert("❌ يجب تسجيل الدخول أولاً");
        return;
    }
    
    if (window.currentMySeat) {
        // مغادرة المقعد الحالي
        window.leaveVoiceSeat(window.currentMySeat);
    } else {
        // البحث عن مقعد شاغر
        db.ref(`rooms/${window.roomId}/voiceSeats`).once('value').then(snap => {
            const seats = snap.val() || {};
            const maxSeats = 6;
            let targetIndex = null;
            
            for (let i = 1; i <= maxSeats; i++) {
                if (!seats[i]) {
                    targetIndex = i;
                    break;
                }
            }
            
            if (targetIndex) {
                window.joinVoiceSeat(targetIndex);
            } else {
                alert("❌ ديوان الصوت مـكتمل! (6 مقاعد فقط)");
            }
        });
    }
};

// الانضمام إلى مقعد صوتي
window.joinVoiceSeat = function(seatNumber) {
    if (!window.currentUser || !window.userData) {
        alert('❌ يجب تسجيل الدخول أولاً');
        return;
    }
    
    if (seatNumber > 6) {
        alert('❌ رقم المقعد غير صحيح');
        return;
    }
    
    console.log(`🎤 محاولة الانضمام إلى المقعد ${seatNumber}`);
    
    // التحقق إذا كان المقعد شاغر
    db.ref(`rooms/${window.roomId}/voiceSeats/${seatNumber}`).once('value').then(snap => {
        const data = snap.val();
        
        if (data && data.uid) {
            alert('❌ هذا المقعد مشغول');
            return;
        }
        
        // الانضمام إلى المقعد
        db.ref(`rooms/${window.roomId}/voiceSeats/${seatNumber}`).set({
            uid: window.currentUser.uid,
            username: window.userData.username,
            avatar: window.userData.avatar || "",
            muted: false,
            isSpeaking: false,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        }).then(() => {
            console.log(`✅ تم الانضمام إلى المقعد ${seatNumber}`);
            
            // تهيئة Agora عند الانضمام لأول مرة
            if (!window.AGORA_CONFIG.client) {
                window.initAgora();
            }
            
            window.showNotification(`✨ تم الانضمام إلى المقعد ${seatNumber}`, 'success');
        });
    });
};

// مغادرة المقعد الصوتي
window.leaveVoiceSeat = function(seatNumber) {
    if (!seatNumber) return;
    
    console.log(`🚪 مغادرة المقعد ${seatNumber}`);
    
    db.ref(`rooms/${window.roomId}/voiceSeats/${seatNumber}`).once('value').then(snap => {
        const data = snap.val();
        
        if (data && window.currentUser && data.uid === window.currentUser.uid) {
            db.ref(`rooms/${window.roomId}/voiceSeats/${seatNumber}`).remove().then(() => {
                console.log(`✅ تم مغادرة المقعد ${seatNumber}`);
                
                // إيقاف Agora إذا كان آخر مقعد
                if (window.AGORA_CONFIG.client && window.AGORA_CONFIG.localTracks) {
                    window.leaveAgoraChannel();
                }
                
                window.showNotification(`🚪 تم مغادرة المقعد ${seatNumber}`, 'info');
            });
        }
    });
};

// تبديل كتم الصوت
window.toggleMuteSeat = function(seatNumber) {
    if (!window.currentUser) return;
    
    const seatRef = db.ref(`rooms/${window.roomId}/voiceSeats/${seatNumber}`);
    
    seatRef.once('value').then(snap => {
        const data = snap.val();
        
        if (data && data.uid === window.currentUser.uid) {
            const newMutedState = !data.muted;
            seatRef.update({ muted: newMutedState }).then(() => {
                console.log(`🎤 ${newMutedState ? 'كتم' : 'تفعيل'} الصوت للمقعد ${seatNumber}`);
                
                // كتم/تفعيل الصوت في Agora
                if (window.AGORA_CONFIG.localTracks) {
                    window.AGORA_CONFIG.localTracks[0].setEnabled(!newMutedState);
                }
                
                window.showNotification(
                    newMutedState ? '🔇 تم كتم الصوت' : '🔊 تم تفعيل الصوت',
                    newMutedState ? 'warning' : 'success'
                );
            });
        }
    });
};

// التعامل مع النقر على المقعد
window.handleSeatClick = function(index) {
    if (!window.currentUser || !window.userData) {
        alert('❌ يجب تسجيل الدخول أولاً');
        return;
    }
    
    if (index > 6) return;
    
    const seatRef = db.ref(`rooms/${window.roomId}/voiceSeats/${index}`);
    
    seatRef.once('value').then(snap => {
        const data = snap.val();
        
        if (data && data.uid === window.currentUser.uid) {
            // إذا كان المستخدم جالس في هذا المقعد - كتم/تفعيل
            window.toggleMuteSeat(index);
        } else if (!data) {
            // مقعد شاغر - انضمام
            window.joinVoiceSeat(index);
        } else {
            // مقعد مشغول بمستخدم آخر
            alert('👤 هذا المقعد مشغول بمستخدم آخر');
        }
    });
};

// تهيئة Agora
window.initAgora = async function() {
    if (!window.AGORA_CONFIG.appId) {
        console.error('❌ Agora App ID غير موجود');
        return;
    }
    
    try {
        console.log('🎥 تهيئة Agora...');
        
        // إنشاء عميل Agora
        window.AGORA_CONFIG.client = AgoraRTC.createClient({ 
            mode: 'rtc', 
            codec: 'vp8' 
        });
        
        // الاستماع لأحداث المستخدمين
        window.AGORA_CONFIG.client.on('user-published', async (user, mediaType) => {
            await window.AGORA_CONFIG.client.subscribe(user, mediaType);
            
            if (mediaType === 'audio') {
                user.audioTrack.play();
            }
        });
        
        // الانضمام إلى القناة
        window.AGORA_CONFIG.uid = await window.AGORA_CONFIG.client.join(
            window.AGORA_CONFIG.appId,
            window.AGORA_CONFIG.channelName,
            window.AGORA_CONFIG.token,
            null
        );
        
        console.log(`✅ تم الانضمام إلى قناة Agora: ${window.AGORA_CONFIG.channelName}`);
        
        // إنشاء المسارات المحلية
        window.AGORA_CONFIG.localTracks = await AgoraRTC.createMicrophoneAudioTrack();
        
        // نشر المسار المحلي
        await window.AGORA_CONFIG.client.publish(window.AGORA_CONFIG.localTracks);
        
        console.log('✅ تم نشر الصوت في Agora');
        
        // تحديث حالة التحدث
        setInterval(() => {
            if (window.currentMySeat && window.AGORA_CONFIG.localTracks) {
                const volume = window.AGORA_CONFIG.localTracks.getVolumeLevel();
                const isSpeaking = volume > 0.01;
                
                if (isSpeaking) {
                    db.ref(`rooms/${window.roomId}/voiceSeats/${window.currentMySeat}`).update({
                        isSpeaking: true
                    });
                } else {
                    db.ref(`rooms/${window.roomId}/voiceSeats/${window.currentMySeat}`).update({
                        isSpeaking: false
                    });
                }
            }
        }, 500);
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة Agora:', error);
    }
};

// مغادرة قناة Agora
window.leaveAgoraChannel = async function() {
    if (window.AGORA_CONFIG.localTracks) {
        window.AGORA_CONFIG.localTracks.forEach(track => {
            track.stop();
            track.close();
        });
        window.AGORA_CONFIG.localTracks = null;
    }
    
    if (window.AGORA_CONFIG.client) {
        await window.AGORA_CONFIG.client.leave();
        console.log('✅ تم مغادرة قناة Agora');
    }
};

// عرض الإشعارات
window.showNotification = function(message, type = 'info') {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${type === 'success' ? '#2ed573' : type === 'warning' ? '#ffa502' : '#3742fa'};
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        z-index: 10000;
        font-weight: 700;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        animation: slideInRight 0.3s ease;
        border-right: 5px solid gold;
    `;
    notif.textContent = message;
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
};

// تهيئة كل شيء عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 بدء تشغيل نظام المقاعد الصوتية الماسي");
    console.log(`📱 Agora App ID: ${window.AGORA_CONFIG.appId}`);
    console.log(`📺 قناة Agora: ${window.AGORA_CONFIG.channelName}`);
    
    // تهيئة المقاعد الصوتية
    setTimeout(window.initVoiceSeats, 1500);
});

// ================================================
// تم التفعيل - المقاعد الصوتية جاهزة للاستخدام الماسي
// ================================================