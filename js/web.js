/* رَكِّز (نسخة الويب) — بديل الجسر الأصلي للمتصفح */
(function () {
  'use strict';
  if (window.RakkezAndroid) return; // جوّه التطبيق فيه جسر أصلي بالفعل

  var KEY = 'rakkez.v1';

  /* ---------- الصوت ---------- */
  var synth = window.speechSynthesis || null;
  var voices = [];

  function refreshVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }
  refreshVoices();
  if (synth && typeof synth.onvoiceschanged !== 'undefined') {
    synth.onvoiceschanged = refreshVoices;
  }

  function arabicVoice() {
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      if (v && v.lang && v.lang.toLowerCase().indexOf('ar') === 0) return v;
    }
    return null;
  }

  function ttsStatus() {
    if (!synth) return 'missing';
    if (!voices.length) return 'ok'; // لسه بتتحمّل — نجرّب
    return arabicVoice() ? 'ok' : 'no_ar';
  }

  function speak(text, rate) {
    if (!synth || !text) return;
    try { synth.cancel(); } catch (e) {}
    var chunks = [];
    var max = 220;
    var rest = String(text);
    while (rest.length > max) {
      var cut = rest.lastIndexOf('.', max);
      if (cut < 60) cut = rest.lastIndexOf('\n', max);
      if (cut < 60) cut = rest.lastIndexOf(' ', max);
      if (cut < 60) cut = max;
      chunks.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1);
    }
    if (rest.trim()) chunks.push(rest);
    var v = arabicVoice();
    chunks.forEach(function (c) {
      var u = new SpeechSynthesisUtterance(c);
      u.lang = v ? v.lang : 'ar-EG';
      if (v) u.voice = v;
      u.rate = rate > 0 ? rate : 1;
      synth.speak(u);
    });
  }

  /* ---------- الشعار من الجهاز ---------- */
  var input = null;
  function pickLogo() {
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.style.display = 'none';
      document.body.appendChild(input);
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () {
            var side = Math.max(img.width, img.height);
            var scale = side > 400 ? 400 / side : 1;
            var c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var url = c.toDataURL('image/png');
            if (window.__rakkezOnLogo) window.__rakkezOnLogo(url);
          };
          img.onerror = function () {
            if (window.RAK && window.RAK.toast) window.RAK.toast('مقدرناش نقرا الصورة دي.');
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(f);
        input.value = '';
      });
    }
    input.click();
  }

  window.RakkezAndroid = {
    getStore: function () {
      try { return window.localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
    },
    setStore: function (s) {
      try { window.localStorage.setItem(KEY, s); } catch (e) {}
    },
    clearAll: function () {
      try { window.localStorage.removeItem(KEY); window.localStorage.clear(); } catch (e) {}
    },
    ttsStatus: ttsStatus,
    speak: speak,
    stopSpeaking: function () { try { if (synth) synth.cancel(); } catch (e) {} },
    pickLogo: pickLogo,
    removeLogo: function () {},
    setImmersive: function () {},
    requestNotifPermission: function () {
      try {
        if (window.Notification && Notification.permission === 'default') {
          Notification.requestPermission();
        }
      } catch (e) {}
    },
    hasNotifPermission: function () {
      try { return !!(window.Notification && Notification.permission === 'granted'); } catch (e) { return false; }
    },
    syncReminders: function () {},
    toast: function (m) { if (window.RAK && window.RAK.toast) window.RAK.toast(m); },
    exitApp: function () {}
  };
})();
