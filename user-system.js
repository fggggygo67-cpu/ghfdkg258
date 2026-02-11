// محرك الرعايا والسيادة - نسخة الترميم السيادي بجدارة

window.listenForOnlineUsers = function() {
    if (!window.roomId) return;
    const adminList = document.getElementById('adminList');
    const userList = document.getElementById('userList');
    const onlineBadge = document.getElementById('onlineBadge');

    const myStatusRef = db.ref(`rooms/${window.roomId}/online/${window.currentUser.uid}`);
    
    myStatusRef.set({
        uid: window.currentUser.uid,
        username: window.userData.username,
        avatar: window.userData.avatar || "",
        rank: window.userData.rank || "رعية",
        nation: window.userData.nation || "العراق",
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    myStatusRef.onDisconnect().remove();

    db.ref(`rooms/${window.roomId}/online`).on('value', snap => {
        if (!adminList || !userList) return;
        adminList.innerHTML = '';
        userList.innerHTML = '';
        let count = 0;

        snap.forEach(child => {
            count++;
            const u = child.val();
            const isAdmin = ['مبرمج المملكة', 'مبرمج التطبيق', 'سمو الأمير', 'وزير', 'مالك', 'المالك', 'مدير'].includes(u.rank);
            const flag = (window.NATION_FLAGS && window.NATION_FLAGS[u.nation]) ? window.NATION_FLAGS[u.nation] : '🇮🇶';
            
            const item = document.createElement('div');
            item.className = 'user-online-item';
            item.style = "display:flex; align-items:center; gap:10px; padding:10px; cursor:pointer; border-radius:12px; transition:0.3s;";
            item.onclick = () => window.showUserOptions(u.uid);
            
            item.innerHTML = `
                <div style="position:relative;">
                    <img src="${window.fixAvatar(u.avatar)}" style="width:35px; height:35px; border-radius:10px; border:1.5px solid ${isAdmin ? 'gold' : '#333'}; object-fit:cover;">
                    <div style="position:absolute; bottom:-2px; right:-2px; width:10px; height:10px; background:#2ed573; border-radius:50%; border:2px solid #000;"></div>
                </div>
                <div style="flex:1;">
                    <div style="font-size:12px; font-weight:900; color:${isAdmin ? 'gold' : '#fff'};">${flag} ${u.username}</div>
                    <div style="font-size:8px; color:#888;">${u.rank || 'رعية'}</div>
                </div>
            `;
            if (isAdmin) adminList.appendChild(item); else userList.appendChild(item);
        });
        if (onlineBadge) onlineBadge.textContent = count;
    });

    db.ref(`rooms/${window.roomId}/kickedUsers/${window.currentUser.uid}`).on('value', snap => {
        if(snap.exists()) {
            const kickTime = snap.val();
            if (Date.now() - kickTime < 86400000) { 
                alert("تـم طردك مـن الغرفة! يـمكنك العودة بعد 24 ساعة.");
                window.location.replace("rooms.html");
            }
        }
    });
};

// تـعريف وظيفة الـتـبديل بـشكل عالمـي بجدارة
window.toggleUsersList = function() {
    const sidebar = document.getElementById('usersSidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
};

window.showUserOptions = function(targetUid) {
    if(!window.currentUser) return;
    
    db.ref(`users/${targetUid}`).once('value', async snap => {
        const u = snap.val();
        if (!u) return;
        
        const modal = document.getElementById('userOptionsModal');
        const content = document.getElementById('userModalContent');
        if(!modal || !content) return;
        modal.style.display = 'flex';

        const myRank = window.userData.rank;
        const roomRef = await db.ref(`rooms/${window.roomId}`).once('value');
        const roomData = roomRef.val() || {};
        
        const isTargetOwner = (u.rank === 'مالك' || roomData.ownerId === targetUid);
        const isTargetMaster = ['مبرمج المملكة', 'مبرمج التطبيق', 'مالك'].includes(u.rank);
        
        const isMeProgrammer = (myRank === 'مبرمج المملكة' || myRank === 'مبرمج التطبيق');
        const isMeOwner = (roomData.ownerId === window.currentUser.uid || myRank === 'مالك');
        const isMeMinister = (myRank === 'الوزير');
        const flag = (window.NATION_FLAGS && window.NATION_FLAGS[u.nation]) ? window.NATION_FLAGS[u.nation] : '🇮🇶';

        content.innerHTML = `
            <div style="background:rgba(10,10,10,0.95); border:2px solid gold; border-radius:40px; padding:30px; text-align:center;">
                <img src="${window.fixAvatar(u.avatar)}" style="width:90px; height:90px; border-radius:25px; border:2px solid gold; margin-bottom:15px; object-fit:cover;">
                <h2 style="color:#fff; font-weight:900;">${flag} ${u.username}</h2>
                <p style="color:gold; font-size:11px; font-weight:900;">[ ${isTargetOwner ? 'الـمالـك 👑' : (u.rank || 'رعية')} ]</p>
                
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:25px;">
                    <button class="btn-royal-mini" onclick="window.location.href='profile.html?uid=${targetUid}'">البروفايل</button>
                    <button class="btn-royal-mini" onclick="openPrivateChat('${targetUid}', '${u.username}')">خاص</button>
                    <button class="btn-royal-mini" onclick="window.sendGiftTo('${targetUid}', '${u.username}')">هدية</button>
                    <button class="btn-royal-mini" onclick="window.startPKWithUser('${targetUid}', '${u.username}')">تحدي PK</button>
                </div>

                ${!isTargetMaster ? `
                    <div style="margin-top:20px; border-top:1px solid #222; padding-top:20px; display:grid; grid-template-columns:1fr; gap:10px;">
                        ${(isMeOwner || isMeProgrammer) ? `
                            <button class="btn-royal-admin" style="background:orange;" onclick="promoteUser('${targetUid}', '${u.username}', 'الوزير')">منح رتبة وزير 🎖️</button>
                            ${(u.rank && u.rank !== 'رعية') ? `<button class="btn-royal-admin" style="background:#333; color:gold;" onclick="promoteUser('${targetUid}', '${u.username}', 'رعية')">سحب الرتبة ⚖️</button>` : ''}
                        ` : ''}

                        ${(isMeMinister || isMeOwner || isMeProgrammer) ? `
                            <button class="btn-royal-admin" style="background:#ff4757; color:#fff;" onclick="executeRoomKick('${targetUid}', '${u.username}')">طرد (24 ساعة) 🚪</button>
                        ` : ''}
                    </div>
                ` : '<p style="color:#555; font-size:10px; margin-top:20px;">لا يـمكن مـمارسة السلطة عـلى الـمقامات العليا 🏛️</p>'}
            </div>
            <style>
                .btn-royal-mini { background: #1a1a1a; color: #fff; border: 1px solid #333; padding: 12px; border-radius: 15px; font-weight: 900; font-size: 11px; cursor: pointer; transition: 0.3s; }
                .btn-royal-admin { width: 100%; padding: 12px; border-radius: 15px; border: none; font-weight: 900; font-size: 12px; color: #000; cursor: pointer; transition: 0.3s; }
            </style>
        `;
    });
};

window.promoteUser = async function(uid, name, rank) {
    if(confirm(`تأكيد الإجراء لـ [ ${name} ]؟`)) {
        await db.ref(`users/${uid}/rank`).set(rank);
        alert("تـم تـحديث الـديوان بـأمر السيادة.");
    }
};

window.executeRoomKick = function(uid, name) {
    if(confirm(`طرد [ ${name} ] لـمدة 24 ساعة؟`)) {
        db.ref(`rooms/${window.roomId}/kickedUsers/${uid}`).set(Date.now());
        alert("تـم تنفيذ الـطرد الـلحظي.");
        document.getElementById('userOptionsModal').style.display = 'none';
    }
};
