// المحرك المركزي الموحد - نسخة الدردشة والسيادة الصوتية بجدارة
const firebaseConfig = {
    apiKey: "AIzaSyAvZtrZrmBi3GL7KKEGbVQMn6zDRPcZ5To",
    authDomain: "jhjpkj-89934.firebaseapp.com",
    databaseURL: "https://jhjpkj-89934-default-rtdb.firebaseio.com",
    projectId: "jhjpkj-89934",
    storageBucket: "jhjpkj-89934.firebasestorage.app",
    messagingSenderId: "785432262326",
    appId: "1:785432262326:web:e3756a1ffebbdef4d4d817",
    measurementId: "G-YPG0CKTVFX"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

// إعدادات محرك الصوت الإمبراطوري (Agora) بجدارة
window.agoraConfig = {
    appId: "45500298673145fdaaf0854c645e9c79",
    token: "007eJxTYFjw5caKmQyBwuY/MvtmRd73ndEWMcXsvNCbO1Mv3fzQovtNgcHE1NTAwMjSwszc2NDENC0lMTHNwMLUJNnMxDTVMtnc8kd3dWZDICODyD4vVkYGCATx2RiK8vNzi40YGAAtqSIA",
    channelName: "rooms12345"
};

// محرك إصلاح الصور الشخصية
window.fixAvatar = function(u) { 
    return (!u || typeof u !== 'string' || u.length < 10) ? "https://ui-avatars.com/api/?background=random&color=fff&name=User" : u; 
};
