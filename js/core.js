/* رَكِّز — النواة: الحالة، التخزين، التنقل، الأدوات المشتركة */
(function () {
  'use strict';

  var STORE_KEY = 'rakkez.v1';

  function defaultState() {
    return {
      v: 1,
      onboarded: false,
      route: 'home',
      settings: { ttsRate: 1.0, logo: null, customLogo: false },
      tasks: {},
      focus: { settings: { focus: 25, short: 5, long: 15, rounds: 4 }, sessions: [], timer: null },
      thoughtRecords: [],
      abc: [],
      exposures: [],
      habits: [],
      timeBlocks: {},
      week: {},
      priorities: { q1: [], q2: [], q3: [], q4: [] },
      sleep: { target: { sleep: '23:30', wake: '07:00' }, log: {} },
      reminders: [],
      exercises: [],
      program: { done: {}, notes: {} },
      journal: [],
      practices: [],
      achievements: []
    };
  }

  var state = defaultState();
  var bridge = window.RakkezAndroid || null;

  function deepMerge(base, extra) {
    if (!extra || typeof extra !== 'object') return base;
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        deepMerge(base[k], v);
      } else if (v !== undefined) {
        base[k] = v;
      }
    });
    return base;
  }

  function load() {
    var raw = null;
    try {
      if (bridge && bridge.getStore) raw = bridge.getStore();
      if (!raw) raw = window.localStorage.getItem(STORE_KEY);
    } catch (e) { raw = null; }
    var fresh = defaultState();
    if (raw) {
      try { deepMerge(fresh, JSON.parse(raw)); } catch (e) { fresh = defaultState(); }
    }
    // نسخ في نفس الكائن حتى تفضل المراجع شغالة
    Object.keys(state).forEach(function (k) { delete state[k]; });
    Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
  }

  var saveTimer = null;
  var wiping = false;
  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 120);
  }
  function saveNow() {
    if (wiping) return;
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    var raw = JSON.stringify(state);
    try { window.localStorage.setItem(STORE_KEY, raw); } catch (e) {}
    try { if (bridge && bridge.setStore) bridge.setStore(raw); } catch (e) {}
  }

  /* ---------- أدوات ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function iso(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function fmtDate(d) { d = d || new Date(); return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()]; }
  function fmtShort(s) { var d = parseISO(s); return d.getDate() + ' ' + AR_MONTHS[d.getMonth()].slice(0, 3); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function hmToMin(hm) { var p = String(hm || '00:00').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function minToHM(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- مودال ---------- */
  function modal(opts) {
    var root = $('#modal');
    root.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
      (opts.title ? '<h3 class="modal-title">' + esc(opts.title) + '</h3>' : '') +
      '<div class="modal-body">' + (opts.bodyHtml || '') + '</div>' +
      '<div class="modal-actions">' +
      (opts.cancelText === null ? '' : '<button class="btn btn-ghost" data-modal="cancel">' + esc(opts.cancelText || 'إلغاء') + '</button>') +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-modal="ok">' + esc(opts.okText || 'تمام') + '</button>' +
      '</div></div>';
    root.classList.add('open');
    var done = false;
    function close() { root.classList.remove('open'); root.innerHTML = ''; }
    root.querySelector('[data-modal="ok"]').onclick = function () {
      if (done) return; done = true;
      var ok = opts.onOk ? opts.onOk(root) : true;
      if (ok !== false) close();
    };
    var c = root.querySelector('[data-modal="cancel"]');
    if (c) c.onclick = close;
    if (opts.onOpen) opts.onOpen(root);
    return { close: close, root: root };
  }

  function confirmBox(title, msg, onYes, okText) {
    modal({ title: title, bodyHtml: '<p class="muted">' + esc(msg) + '</p>', okText: okText || 'أيوه', danger: true, onOk: onYes });
  }

  /* ---------- التنقل ---------- */
  var stack = [];
  function go(route, opts) {
    opts = opts || {};
    if (state.route !== route && !opts.replace) stack.push(state.route);
    if (stack.length > 40) stack.shift();
    state.route = route;
    render();
    var v = $('#view');
    if (v) v.scrollTop = 0;
    window.scrollTo(0, 0);
    save();
  }
  function back() {
    if (!stack.length) return false;
    state.route = stack.pop();
    render();
    window.scrollTo(0, 0);
    return true;
  }
  window.__rakkezBack = function () {
    var m = $('#modal');
    if (m && m.classList.contains('open')) { m.classList.remove('open'); m.innerHTML = ''; return 'true'; }
    if (back()) return 'true';
    return 'false';
  };

  /* ---------- الرسوم ---------- */
  function drawBars(canvas, labels, values, opts) {
    if (!canvas || !canvas.getContext) return;
    opts = opts || {};
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 140;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var max = Math.max.apply(null, values.concat([opts.minMax || 1]));
    var padB = 22, padT = 12;
    var plotH = h - padB - padT;
    var n = values.length || 1;
    var gap = 8;
    var bw = Math.max(6, (w - gap * (n + 1)) / n);
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    for (var i = 0; i < n; i++) {
      var v = values[i] || 0;
      var bh = max ? (v / max) * plotH : 0;
      var x = w - (gap + (i + 1) * bw + i * gap);
      var y = padT + (plotH - bh);
      ctx.fillStyle = v ? (opts.color || '#2f6ea8') : '#e3ecf6';
      roundRect(ctx, x, v ? y : padT + plotH - 3, bw, v ? bh : 3, 4);
      ctx.fill();
      ctx.fillStyle = '#6b7f93';
      ctx.fillText(labels[i] || '', x + bw / 2, h - 6);
      if (v && opts.showValues) {
        ctx.fillStyle = '#1c3b57';
        ctx.fillText(String(v), x + bw / 2, y - 4);
      }
    }
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawRing(canvas, pct, label) {
    if (!canvas || !canvas.getContext) return;
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || 120, h = canvas.clientHeight || 120;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 8;
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#e3ecf6';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2f6ea8';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, pct)));
    ctx.stroke();
    ctx.fillStyle = '#1c3b57';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy);
  }

  /* ---------- الصوت ---------- */
  var speaking = false;
  function ttsStatus() {
    if (!bridge || !bridge.ttsStatus) return 'browser';
    try { return bridge.ttsStatus(); } catch (e) { return 'missing'; }
  }
  function speak(text, btn) {
    if (!bridge || !bridge.speak) { toast('الصوت شغال في التطبيق على التليفون بس.'); return; }
    var st = ttsStatus();
    if (st === 'no_ar') { toast('جهازك مفيش عليه صوت عربي. تقدر تنزّل صوت عربي من إعدادات النظام ← اللغة والإدخال ← تحويل النص لكلام.'); return; }
    if (st !== 'ok') { toast('خدمة الكلام مش متاحة على الجهاز دلوقتي.'); return; }
    bridge.speak(text, state.settings.ttsRate || 1.0);
    speaking = true;
    updateSpeakButtons(true);
  }
  function stopSpeak() {
    if (bridge && bridge.stopSpeaking) bridge.stopSpeaking();
    speaking = false;
    updateSpeakButtons(false);
  }
  function updateSpeakButtons(on) {
    $$('.tts-btn').forEach(function (b) {
      b.classList.toggle('playing', on);
      var lbl = b.querySelector('.tts-label');
      if (lbl) lbl.textContent = on ? 'إيقاف' : 'اسمع';
    });
  }

  /* ---------- حساب التقدم ---------- */
  function activityDates() {
    var set = {};
    Object.keys(state.tasks).forEach(function (d) {
      if ((state.tasks[d] || []).some(function (t) { return t.done; })) set[d] = 1;
    });
    state.focus.sessions.forEach(function (s) { set[iso(new Date(s.ts))] = 1; });
    state.exercises.forEach(function (e) { set[iso(new Date(e.ts))] = 1; });
    state.thoughtRecords.forEach(function (r) { set[iso(new Date(r.ts))] = 1; });
    state.abc.forEach(function (r) { set[iso(new Date(r.ts))] = 1; });
    state.exposures.forEach(function (r) { if (r.done) set[iso(new Date(r.ts))] = 1; });
    state.habits.forEach(function (h) { Object.keys(h.done || {}).forEach(function (d) { if (h.done[d]) set[d] = 1; }); });
    Object.keys(state.program.done).forEach(function (d) { if (state.program.done[d]) set[iso(new Date(state.program.done[d]))] = 1; });
    state.journal.forEach(function (j) { set[iso(new Date(j.ts))] = 1; });
    return set;
  }
  function streak() {
    var set = activityDates();
    var d = new Date(), n = 0;
    if (!set[iso(d)]) d = addDays(d, -1);
    while (set[iso(d)]) { n++; d = addDays(d, -1); }
    return n;
  }
  function focusMinutesOn(dateStr) {
    return state.focus.sessions.filter(function (s) { return iso(new Date(s.ts)) === dateStr; })
      .reduce(function (a, s) { return a + (s.min || 0); }, 0);
  }
  function tasksDoneOn(dateStr) {
    return (state.tasks[dateStr] || []).filter(function (t) { return t.done; }).length;
  }
  function programDoneCount() { return Object.keys(state.program.done).filter(function (k) { return state.program.done[k]; }).length; }
  function achievement(text) {
    state.achievements.unshift({ id: uid('ach'), ts: Date.now(), text: text });
    state.achievements = state.achievements.slice(0, 60);
  }

  /* ---------- الشعار ---------- */
  function logoSource() {
    if (state.settings.customLogo && state.settings.logo) return state.settings.logo;
    return 'img/logo.png';
  }
  function pickLogo() {
    if (!bridge || !bridge.pickLogo) { toast('اختيار الصورة متاح في التطبيق على التليفون.'); return; }
    bridge.pickLogo();
  }
  window.__rakkezOnLogo = function (dataUrl) {
    if (!dataUrl) { toast('مقدرناش نقرا الصورة دي. جرّب صورة تانية.'); return; }
    state.settings.logo = dataUrl;
    state.settings.customLogo = true;
    saveNow();
    render();
    toast('تم تغيير الشعار.');
  };
  function removeLogo() {
    state.settings.customLogo = false;
    state.settings.logo = null;
    saveNow();
    if (bridge && bridge.removeLogo) bridge.removeLogo();
    render();
    toast('رجّعنا شعار المركز.');
  }

  function wipeAll() {
    wiping = true;
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    try { window.localStorage.removeItem(STORE_KEY); window.localStorage.clear(); } catch (e) {}
    try { if (bridge && bridge.clearAll) bridge.clearAll(); } catch (e) {}
    try { if (bridge && bridge.removeLogo) bridge.removeLogo(); } catch (e) {}
    try { if (bridge && bridge.stopSpeaking) bridge.stopSpeaking(); } catch (e) {}
  }

  window.RAK = {
    state: state, getState: function () { return state; }, save: save, saveNow: saveNow,
    load: load, go: go, back: back, render: function () { render(); }, toast: toast, modal: modal,
    confirmBox: confirmBox, esc: esc, uid: uid, iso: iso, addDays: addDays, fmtDate: fmtDate, fmtShort: fmtShort,
    hmToMin: hmToMin, minToHM: minToHM, nowMin: nowMin, parseISO: parseISO, pad: pad, drawBars: drawBars, drawRing: drawRing,
    speak: speak, stopSpeak: stopSpeak, ttsStatus: ttsStatus, logoSource: logoSource, pickLogo: pickLogo,
    removeLogo: removeLogo, wipeAll: wipeAll, streak: streak, focusMinutesOn: focusMinutesOn, tasksDoneOn: tasksDoneOn,
    programDoneCount: programDoneCount, achievement: achievement, activityDates: activityDates,
    bridge: bridge, AR_DAYS: AR_DAYS, AR_MONTHS: AR_MONTHS, $: $, $$: $$
  };

  /* ---------- الراوتر ---------- */
  var screens = {};
  function registerScreen(prefix, fn) { screens[prefix] = fn; }

  function render() {
    var host = document.getElementById('view');
    if (!host) return;
    var route = state.route || 'home';
    var parts = route.split('/');
    var key = parts[0];
    var fn = screens[key] || screens.home;
    var html = '';
    try {
      html = fn(parts.slice(1), route) || '';
    } catch (e) {
      html = '<div class="card"><h2>حصلت مشكلة في الشاشة دي</h2><p class="muted">' + esc(e.message) + '</p></div>';
    }
    host.innerHTML = html;
    updateChrome(route);
    if (window.RAK_AFTER && window.RAK_AFTER[route]) {
      try { window.RAK_AFTER[route](); } catch (e) {}
    }
    var gen = window.RAK_AFTER_GENERIC;
    if (gen) { try { gen(route); } catch (e) {} }
  }

  function updateChrome(route) {
    var tab = route.split('/')[0];
    var map = { home: 'home', program: 'program', learn: 'learn', tools: 'tools', more: 'more' };
    var active = map[tab] || 'home';
    $$('.tabbar [data-tab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === active);
    });
    var titleEl = document.getElementById('bar-title');
    if (titleEl) {
      var h1 = document.querySelector('#view .page-head h1');
      var t = h1 && h1.textContent ? h1.textContent.trim() : '';
      titleEl.textContent = t || titleFor(route);
    }
    var backBtn = document.getElementById('bar-back');
    if (backBtn) backBtn.style.visibility = stack.length ? 'visible' : 'hidden';
  }

  function titleFor(route) {
    var t = {
      home: 'رَكِّز', program: 'برنامج 30 يوم', learn: 'تعلّم', tools: 'الأدوات', more: 'المزيد'
    };
    var k = route.split('/');
    if (t[k[0]]) return t[k[0]];
    return 'رَكِّز';
  }

  window.RAK_REGISTER = registerScreen;
  window.RAK_RENDER = render;
  window.RAK_TITLE = titleFor;

  /* ---------- الأحداث العامة ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go]');
    if (t) { ev.preventDefault(); go(t.getAttribute('data-go')); return; }
    var b = ev.target.closest('[data-back]');
    if (b) { ev.preventDefault(); if (!back()) go('home'); return; }
    var tb = ev.target.closest('[data-tab]');
    if (tb) { ev.preventDefault(); go(tb.getAttribute('data-tab')); return; }
  });

  load();
})();
