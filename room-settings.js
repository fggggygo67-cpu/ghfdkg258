// نظام إدارة إعدادات الغرفة - نسخة السيادة والاستجابة الفورية بجدارة

const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('roomId') || 'general';

// التحقق من الصلاحيات وتحميل البيانات
firebase.auth().onAuthStateChanged(user => {
    if (user) {
        db.ref(`users/${user.uid}`).once('value').then(snap => {
            const u = snap.val();
            db.ref(`rooms/${roomId}/staff/${user.uid}`).once('value').then(sSnap => {
                if (u.rank === 'مالك' || sSnap.val() === 'مدير') {
                    loadInitialRoomData();
                } else {
                    alert("🛡️ عذراً، لا تملك صلاحية تعديل هذا الديوان!");
                    window.location.href = 'rooms.html';
                }
            });
        });
    } else { window.location.href = 'login.html'; }
});

function loadInitialRoomData() {
    db.ref(`rooms/${roomId}`).once('value', snap => {
        const d = snap.val();
        if (d) {
            const nameEl = document.getElementById('roomName');
            const welcomeEl = document.getElementById('roomWelcome');
            const passEl = document.getElementById('roomPassword');
            const imgPreview = document.getElementById('roomImgPreview');

            if (nameEl) nameEl.value = d.name || "";
            if (welcomeEl) welcomeEl.value = d.welcomeTitle || "";
            if (passEl) passEl.value = d.password || "";
            if (imgPreview && d.image) {
                imgPreview.src = d.image;
                imgPreview.style.display = 'inline-block';
            }
        }
    });
}

window.saveSettings = function() {
    const updates = {
        name: document.getElementById('roomName').value.trim(),
        welcomeTitle: document.getElementById('roomWelcome').value.trim(),
        password: document.getElementById('roomPassword').value.trim()
    };

    if (window.tempRoomImg) updates.image = window.tempRoomImg;

    db.ref(`rooms/${roomId}`).update(updates).then(() => {
        alert("تم حفظ المرسوم الملكي لتعديل الغرفة! ✨");
    });
};

window.clearRoomChat = function() {
    if (confirm("🛡️ سيتم هدم سجل الرسائل بالكامل.. هل أنت متأكد؟")) {
        db.ref(`messages/${roomId}`).remove().then(() => {
            alert("تم تنظيف الشات بنجاح 🧹");
        });
    }
};

window.handleRoomImg = function(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            window.tempRoomImg = e.target.result;
            const img = document.getElementById('roomImgPreview');
            if (img) {
                img.src = window.tempRoomImg;
                img.style.display = 'inline-block';
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
};
