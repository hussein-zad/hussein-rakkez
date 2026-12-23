/* رَكِّز — الأحداث والمنطق */
(function () {
  'use strict';
  var R = window.RAK, C = window.CONTENT;
  var esc = R.esc, S = R.getState;

  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function num(id, d) { var v = parseInt(val(id), 10); return isNaN(v) ? d : v; }
  function todayKey() { return R.iso(); }
  function todayTasks() {
    var st = S(), k = todayKey();
    if (!st.tasks[k]) st.tasks[k] = [];
    return st.tasks[k];
  }
  function chipsOn(containerId) {
    var c = document.getElementById(containerId);
    if (!c) return [];
    return R.$$('.chip.on', c).map(function (b) { return b.getAttribute('data-v'); });
  }

  /* ---------- المهام ---------- */
  function addTask(src) {
    var inputId = src === 'home' ? 'home-task-input' : 'task-input';
    var v = val(inputId);
    if (!v) { R.toast('اكتب المهمة الأول.'); return; }
    todayTasks().push({ id: R.uid('t'), text: v, done: false, steps: [] });
    R.saveNow(); R.render();
  }
  function toggleTask(id) {
    var t = todayTasks().filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    t.done = !t.done;
    if (t.done) { R.achievement('خلصت مهمة: ' + t.text); }
    R.saveNow(); R.render();
  }
  function delTask(id) {
    var st = S(), k = todayKey();
    st.tasks[k] = (st.tasks[k] || []).filter(function (x) { return x.id !== id; });
    R.saveNow(); R.render();
  }
  function stepsModal(id) {
    var t = todayTasks().filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var body = '<p class="muted small">اكتب كل خطوة في سطر. أول خطوة المفروض تاخد دقيقتين بس.</p>' +
      '<textarea id="steps-text" class="input" rows="5" placeholder="افتح الملف\nاكتب أول سطرين\nراجع\nابعت">' +
      esc((t.steps || []).map(function (s) { return s.text; }).join('\n')) + '</textarea>' +
      '<div class="chips" id="step-sugg">' +
      ['افتح الملف', 'اكتب أول سطرين', 'راجع', 'ابعت'].map(function (s) {
        return '<button class="chip" data-sugg="' + esc(s) + '">+ ' + esc(s) + '</button>';
      }).join('') + '</div>';
    var m = R.modal({
      title: 'خطوات: ' + t.text.slice(0, 40), bodyHtml: body, okText: 'احفظ الخطوات',
      onOk: function () {
        var txt = val('steps-text');
        t.steps = txt.split('\n').map(function (l) { return l.trim(); }).filter(Boolean)
          .map(function (l) { return { id: R.uid('s'), text: l, done: false }; });
        R.saveNow(); R.render();
      }
    });
    R.$$('#step-sugg .chip', m.root).forEach(function (b) {
      b.onclick = function () {
        var ta = document.getElementById('steps-text');
        ta.value = (ta.value ? ta.value.replace(/\s*$/, '') + '\n' : '') + b.getAttribute('data-sugg');
        ta.focus();
      };
    });
  }
  function toggleStep(taskId, stepId) {
    var t = todayTasks().filter(function (x) { return x.id === taskId; })[0];
    if (!t) return;
    (t.steps || []).forEach(function (s) { if (s.id === stepId) s.done = !s.done; });
    if (t.steps.length && t.steps.every(function (s) { return s.done; })) { t.done = true; R.achievement('خلصت كل خطوات: ' + t.text); }
    R.saveNow(); R.render();
  }

  /* ---------- التركيز ---------- */
  function startFocus() {
    var st = S(), t = st.focus.timer;
    if (t && t.running) {
      t.remaining = Math.max(0, Math.round((t.endsAt - Date.now()) / 1000));
      t.running = false; t.paused = true;
      R.saveNow(); R.render(); return;
    }
    if (t && t.paused) {
      t.endsAt = Date.now() + t.remaining * 1000;
      t.running = true; t.paused = false;
      R.saveNow(); R.render(); return;
    }
    var labelEl = document.getElementById('focus-task');
    var label = labelEl ? labelEl.value : '';
    var minutes = st.focus.settings.focus || 25;
    st.focus.timer = { mode: 'focus', minutes: minutes, endsAt: Date.now() + minutes * 60000, running: true, paused: false, label: label };
    R.saveNow(); R.render();
    R.toast('الجلسة بدأت. التليفون بعيد؟');
  }
  function resetFocus() {
    var st = S(); st.focus.timer = null; R.saveNow(); R.render();
  }
  function quickFocus(min) {
    var st = S();
    st.focus.settings.focus = min;
    st.focus.timer = null;
    R.saveNow();
    R.go('tools/focus');
  }
  function tick() {
    var st = S(), t = st.focus.timer;
    if (!t || !t.running) return;
    var left = Math.round((t.endsAt - Date.now()) / 1000);
    var el = document.getElementById('focus-time');
    var fm = document.getElementById('fm-time');
    if (el) el.textContent = fmt(left);
    if (fm) fm.textContent = fmt(left);
    var ring = document.getElementById('timer-ring');
    if (ring) R.drawRing(ring, 1 - Math.max(0, left) / (t.minutes * 60), '');
    if (left <= 0) completeTimer();
  }
  function fmt(sec) {
    sec = Math.max(0, sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }
  function completeTimer() {
    var st = S(), t = st.focus.timer;
    if (!t) return;
    if (t.mode === 'focus') {
      st.focus.sessions.unshift({ ts: Date.now(), min: t.minutes, label: t.label || '' });
      st.focus.sessions = st.focus.sessions.slice(0, 300);
      R.achievement('جلسة تركيز ' + t.minutes + ' دقيقة' + (t.label ? ': ' + t.label : ''));
      var brk = st.focus.settings.short || 5;
      st.focus.timer = { mode: 'break', minutes: brk, endsAt: Date.now() + brk * 60000, running: false, paused: true, remaining: brk * 60, label: t.label };
      R.saveNow();
      R.toast('خلصت ' + t.minutes + ' دقيقة تركيز. خد راحة ' + brk + ' دقايق.');
    } else {
      st.focus.timer = null;
      R.saveNow();
      R.toast('خلصت الراحة. جاهز لجلسة تانية؟');
    }
    if (document.getElementById('focus-time') || document.getElementById('fm-time')) R.render();
    else R.saveNow();
  }
  function focusFull() {
    var st = S(), t = st.focus.timer;
    var left = t && t.running ? Math.round((t.endsAt - Date.now()) / 1000) : (t ? t.remaining : (st.focus.settings.focus || 25) * 60);
    var root = document.getElementById('focusmode');
    root.innerHTML = '<div class="fm-inner">' +
      '<p class="fm-label">وضع التركيز</p>' +
      '<p class="fm-time" id="fm-time">' + fmt(left) + '</p>' +
      '<p class="fm-task">' + esc(t && t.label ? t.label : 'مهمة واحدة') + '</p>' +
      '<button class="btn btn-ghost" data-act="focus-exit">خروج</button></div>';
    root.classList.add('open');
    if (R.bridge && R.bridge.setImmersive) { try { R.bridge.setImmersive(true); } catch (e) {} }
  }
  function exitFocusMode() {
    var root = document.getElementById('focusmode');
    if (root) { root.classList.remove('open'); root.innerHTML = ''; }
    if (R.bridge && R.bridge.setImmersive) { try { R.bridge.setImmersive(false); } catch (e) {} }
  }

  /* ---------- سجل الأفكار ---------- */
  function saveThought() {
    var st = S();
    var thought = val('tr-thought');
    if (!thought) { R.toast('اكتب الفكرة التلقائية الأول.'); return; }
    var rec = {
      id: R.uid('tr'), ts: Date.now(),
      situation: val('tr-situation'), thought: thought,
      emotions: chipsOn('tr-emotions'),
      distortions: chipsOn('tr-distortions'),
      intensityBefore: num('tr-before', 50), intensityAfter: num('tr-after', 50),
      evidenceFor: val('tr-for'), evidenceAgainst: val('tr-against'),
      balanced: val('tr-balanced'), action: val('tr-action')
    };
    st.thoughtRecords.unshift(rec);
    R.achievement('سجلت فكرة وأعدت صياغتها');
    R.saveNow();
    R.toast('اتحفظ السجل.');
    R.go('tools/thought/' + rec.id);
  }

  /* ---------- التذكيرات ---------- */
  function syncReminders() {
    var st = S();
    if (R.bridge && R.bridge.syncReminders) {
      try { R.bridge.syncReminders(JSON.stringify(st.reminders.filter(function (r) { return r.enabled; }))); } catch (e) {}
    }
  }

  /* ---------- التمارين: تنفس / STOP ---------- */
  var breathTimer = null, breathLeft = 0, breathCycles = 0, breathTotal = 0;
  function breathStart(min) {
    breathTotal = (min || 3) * 60;
    breathLeft = breathTotal;
    breathCycles = 0;
    var saveBtn = document.getElementById('breath-save');
    if (saveBtn) saveBtn.disabled = true;
    if (breathTimer) clearInterval(breathTimer);
    var phase = 0;
    breathTimer = setInterval(function () {
      breathLeft--;
      var t = document.getElementById('breath-time');
      var ph = document.getElementById('breath-phase');
      var ring = document.getElementById('breath-ring');
      if (t) t.textContent = fmt(breathLeft);
      if (ring) R.drawRing(ring, 1 - breathLeft / breathTotal, '');
      var cycle = breathTotal - breathLeft;
      phase = Math.floor(cycle % 14);
      var label = phase < 4 ? 'شهيق' : phase < 8 ? 'احبس' : 'زفير';
      if (ph) ph.textContent = label;
      if (phase === 13) breathCycles++;
      if (breathLeft <= 0) {
        clearInterval(breathTimer); breathTimer = null;
        if (ph) ph.textContent = 'خلصت';
        if (saveBtn) saveBtn.disabled = false;
        R.toast('خلصت التمرين. لاحظ جسمك دلوقتي.');
      }
    }, 1000);
  }
  function breathStop() {
    if (breathTimer) { clearInterval(breathTimer); breathTimer = null; }
    var ph = document.getElementById('breath-phase');
    if (ph) ph.textContent = 'متوقف';
    var saveBtn = document.getElementById('breath-save');
    if (saveBtn) saveBtn.disabled = false;
  }
  function breathSave() {
    var st = S();
    st.practices.push({ id: R.uid('pr'), ts: Date.now(), type: 'breath', minutes: Math.round((breathTotal - Math.max(0, breathLeft)) / 60) || 1, cycles: breathCycles });
    R.achievement('تمرين تنفس');
    R.saveNow();
    R.toast('اتحفظ في سجلك.');
  }
  var stopIdx = 0;
  function stopNext() {
    var steps = R.$$('#stop-steps .stop-step');
    if (stopIdx < steps.length - 1) {
      steps[stopIdx].style.display = 'none';
      stopIdx++;
      steps[stopIdx].style.display = 'block';
      if (stopIdx === steps.length - 1) {
        var d = document.getElementById('stop-done');
        if (d) d.hidden = false;
      }
    } else {
      var d2 = document.getElementById('stop-done');
      if (d2) d2.hidden = false;
      R.achievement('استخدمت مهارة STOP');
      R.saveNow();
    }
  }

  /* ---------- الموزّع ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    var st = S();
    var id = b.getAttribute('data-id');

    switch (act) {
      /* مهام */
      case 'task-add': addTask(b.getAttribute('data-src')); break;
      case 'task-toggle': toggleTask(id); break;
      case 'task-del': delTask(id); break;
      case 'task-steps': stepsModal(id); break;
      case 'step-toggle': toggleStep(id, b.getAttribute('data-step')); break;
      /* تركيز */
      case 'focus-start': startFocus(); break;
      case 'focus-reset': resetFocus(); break;
      case 'focus-full': focusFull(); break;
      case 'focus-exit': exitFocusMode(); break;
      case 'quick-focus': quickFocus(+b.getAttribute('data-min')); break;
      case 'focus-preset':
        st.focus.settings.focus = +b.getAttribute('data-min');
        st.focus.timer = null; R.saveNow(); R.render(); break;
      case 'focus-save-settings':
        st.focus.settings.focus = Math.max(1, Math.min(120, num('focus-custom', 25)));
        st.focus.settings.short = Math.max(1, Math.min(30, num('focus-short', 5)));
        st.focus.timer = null; R.saveNow(); R.render(); R.toast('اتحفظت الإعدادات.'); break;
      /* سجل الأفكار */
      case 'pick-emo': case 'pick-dist':
        b.classList.toggle('on'); break;
      case 'thought-save': saveThought(); break;
      case 'thought-del':
        R.confirmBox('مسح السجل؟', 'مش هينفع ترجعه.', function () {
          st.thoughtRecords = st.thoughtRecords.filter(function (x) { return x.id !== id; });
          R.saveNow(); R.go('tools/thought');
        });
        break;
      /* تحليل موقف */
      case 'abc-save':
        if (!val('abc-situation')) { R.toast('اكتب الموقف الأول.'); return; }
        st.abc.unshift({
          id: R.uid('abc'), ts: Date.now(), situation: val('abc-situation'), thought: val('abc-thought'),
          emotion: val('abc-emotion'), behavior: val('abc-behavior'), short: val('abc-short'), long: val('abc-long')
        });
        R.achievement('حللت موقف كامل');
        R.saveNow(); R.render(); R.toast('اتحفظ التحليل.');
        break;
      case 'abc-del':
        st.abc = st.abc.filter(function (x) { return x.id !== id; });
        R.saveNow(); R.render(); break;
      /* تعرض */
      case 'exp-add':
        if (!val('exp-text')) { R.toast('اكتب المهمة.'); return; }
        st.exposures.push({ id: R.uid('ex'), ts: Date.now(), text: val('exp-text'), level: num('exp-level', 3), done: false, before: null, after: null });
        R.saveNow(); R.render(); break;
      case 'exp-done':
        var it = st.exposures.filter(function (x) { return x.id === id; })[0];
        if (it) {
          it.done = true; it.ts = Date.now();
          it.before = num('eb-' + id, null); it.after = num('ea-' + id, null);
          R.achievement('خطوة تعرض: ' + it.text);
        }
        R.saveNow(); R.render(); break;
      case 'exp-undo':
        var it2 = st.exposures.filter(function (x) { return x.id === id; })[0];
        if (it2) it2.done = false;
        R.saveNow(); R.render(); break;
      case 'exp-del':
        st.exposures = st.exposures.filter(function (x) { return x.id !== id; });
        R.saveNow(); R.render(); break;
      /* عادات */
      case 'habit-add':
        if (!val('habit-input')) { R.toast('اكتب اسم العادة.'); return; }
        st.habits.push({ id: R.uid('h'), name: val('habit-input'), done: {} });
        R.saveNow(); R.render(); break;
      case 'habit-toggle':
        var h = st.habits.filter(function (x) { return x.id === id; })[0];
        if (h) {
          var d = b.getAttribute('data-day');
          h.done = h.done || {};
          h.done[d] = !h.done[d];
          if (h.done[d]) R.achievement('عادة: ' + h.name);
        }
        R.saveNow(); R.render(); break;
      case 'habit-del':
        st.habits = st.habits.filter(function (x) { return x.id !== id; });
        R.saveNow(); R.render(); break;
      /* منظم الوقت */
      case 'tb-add':
        if (!val('tb-label')) { R.toast('اكتب المهمة.'); return; }
        var k = todayKey();
        if (!st.timeBlocks[k]) st.timeBlocks[k] = [];
        st.timeBlocks[k].push({ id: R.uid('tb'), start: val('tb-start') || '09:00', end: val('tb-end') || '10:00', label: val('tb-label') });
        R.saveNow(); R.render(); break;
      case 'tb-del':
        var kk = todayKey();
        st.timeBlocks[kk] = (st.timeBlocks[kk] || []).filter(function (x) { return x.id !== id; });
        R.saveNow(); R.render(); break;
      /* خطة الأسبوع */
      case 'week-save':
        var wk = weekKeyOf();
        var w = st.week[wk] || { priorities: ['', '', ''], days: {}, review: '' };
        w.priorities = [val('wk-p0'), val('wk-p1'), val('wk-p2')];
        w.days = w.days || {};
        for (var di = 0; di < 7; di++) { w.days[di] = val('wk-d' + di); }
        w.review = val('wk-review');
        st.week[wk] = w;
        R.saveNow(); R.render(); R.toast('اتحفظت خطة الأسبوع.');
        break;
      /* أولويات */
      case 'prio-add':
        if (!val('prio-input')) { R.toast('اكتب الحاجة الأول.'); return; }
        var q = val('prio-quad') || 'q1';
        st.priorities[q].push({ id: R.uid('p'), text: val('prio-input'), done: false });
        R.saveNow(); R.render(); break;
      case 'prio-toggle':
        var qq = b.getAttribute('data-q');
        st.priorities[qq].forEach(function (x) { if (x.id === id) x.done = !x.done; });
        R.saveNow(); R.render(); break;
      case 'prio-del':
        var q3 = b.getAttribute('data-q');
        st.priorities[q3] = st.priorities[q3].filter(function (x) { return x.id !== id; });
        R.saveNow(); R.render(); break;
      /* نوم */
      case 'sleep-target':
        st.sleep.target.sleep = val('sl-target-sleep') || '23:30';
        st.sleep.target.wake = val('sl-target-wake') || '07:00';
        R.saveNow(); R.toast('اتحفظت المواعيد.'); break;
      case 'sleep-log':
        st.sleep.log[todayKey()] = { sleep: val('sl-sleep'), wake: val('sl-wake'), quality: num('sl-quality', 3) };
        R.saveNow(); R.render(); R.toast('اتحفظ سجل النوم.'); break;
      /* تذكيرات */
      case 'rem-day': b.classList.toggle('on'); break;
      case 'rem-add':
        if (!val('rem-title')) { R.toast('اكتب عنوان التذكير.'); return; }
        var days = R.$$('#rem-days .chip.on').map(function (x) { return +x.getAttribute('data-d'); });
        if (!days.length) { R.toast('اختار يوم واحد على الأقل.'); return; }
        st.reminders.push({ id: R.uid('rem'), title: val('rem-title'), time: val('rem-time') || '09:00', days: days, enabled: true });
        R.saveNow(); syncReminders();
        if (R.bridge && R.bridge.requestNotifPermission) { try { R.bridge.requestNotifPermission(); } catch (e) {} }
        R.render(); R.toast('اتضاف التذكير.'); break;
      case 'rem-toggle':
        st.reminders.forEach(function (r) { if (r.id === id) r.enabled = !r.enabled; });
        R.saveNow(); syncReminders(); R.render(); break;
      case 'rem-del':
        st.reminders = st.reminders.filter(function (r) { return r.id !== id; });
        R.saveNow(); syncReminders(); R.render(); break;
      /* مذكرة */
      case 'jr-add':
        if (!val('jr-text')) { R.toast('اكتب حاجة الأول.'); return; }
        st.journal.unshift({ id: R.uid('j'), ts: Date.now(), text: val('jr-text') });
        R.saveNow(); R.render(); R.toast('اتحفظت الملاحظة.'); break;
      case 'jr-del':
        st.journal = st.journal.filter(function (j) { return j.id !== id; });
        R.saveNow(); R.render(); break;
      /* تمارين مهارات */
      case 'breath-start': breathStart(+b.getAttribute('data-min')); break;
      case 'breath-stop': breathStop(); break;
      case 'breath-save': breathSave(); break;
      case 'stop-next': stopNext(); break;
      case 'pc-save':
        if (!val('pc-decision')) { R.toast('اكتب القرار.'); return; }
        st.practices.push({ id: R.uid('pc'), ts: Date.now(), type: 'proscons', decision: val('pc-decision'),
          p1: val('pc-p1'), p2: val('pc-p2'), p3: val('pc-p3'), p4: val('pc-p4') });
        R.achievement('قرار واعي: ' + val('pc-decision'));
        R.saveNow(); R.render(); R.toast('اتحفظ القرار.'); break;
      /* البرنامج */
      case 'prog-done':
        var day = b.getAttribute('data-day');
        var note = val('day-note');
        if (note) st.program.notes[day] = note;
        if (st.program.done[day]) delete st.program.done[day];
        else { st.program.done[day] = Date.now(); R.achievement('خلصت يوم ' + day + ' من البرنامج'); }
        R.saveNow(); R.render(); break;
      /* صوت */
      case 'tts-play': {
        var art = document.getElementById('article-body');
        var txt = art ? art.getAttribute('data-text') : '';
        if (!txt) { var t2 = document.getElementById('dbt-text'); txt = t2 ? t2.getAttribute('data-text') : ''; }
        if (b.classList.contains('playing')) { R.stopSpeak(); }
        else { R.speak(txt, b); b.classList.add('playing'); var l = b.querySelector('.tts-label'); if (l) l.textContent = 'إيقاف'; }
        break;
      }
      case 'tts-replay':
        R.stopSpeak();
        var art2 = document.getElementById('article-body');
        R.speak(art2 ? art2.getAttribute('data-text') : '');
        break;
      case 'tts-stop': R.stopSpeak(); break;
      case 'tts-test': R.speak('ده اختبار للصوت في تطبيق رَكِّز.'); break;
      /* إعدادات */
      case 'logo-pick': R.pickLogo(); break;
      case 'logo-remove': R.removeLogo(); break;
      case 'notif-perm':
        if (R.bridge && R.bridge.requestNotifPermission) { R.bridge.requestNotifPermission(); R.toast('طلبنا إذن الإشعارات.'); }
        else R.toast('الإشعارات بتتظبط من إعدادات التطبيق على التليفون.');
        break;
      case 'delete-all':
        R.confirmBox('مسح كل البيانات؟', C.privacy.deleteWarn, function () {
          R.wipeAll();
          window.location.reload();
        }, 'امسح');
        break;
      case 'onboard-ok':
        st.onboarded = true; R.saveNow();
        document.getElementById('onboard').classList.remove('open');
        break;
    }
  });

  function weekKeyOf() {
    var d = new Date();
    var sat = R.addDays(d, -((d.getDay() + 1) % 7));
    return R.iso(sat);
  }

  /* ---------- شرائح القيم ---------- */
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'tr-before') { var a = document.getElementById('tr-before-val'); if (a) a.textContent = t.value; }
    if (t.id === 'tr-after') { var b2 = document.getElementById('tr-after-val'); if (b2) b2.textContent = t.value; }
    if (t.id === 'tts-rate') {
      var st = S();
      st.settings.ttsRate = parseFloat(t.value);
      var v = document.getElementById('tts-rate-val'); if (v) v.textContent = parseFloat(t.value).toFixed(1);
      R.save();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && (ev.target.id === 'home-task-input' || ev.target.id === 'task-input')) {
      ev.preventDefault();
      addTask(ev.target.id === 'home-task-input' ? 'home' : 'tasks');
    }
    if (ev.key === 'Enter' && ev.target.id === 'habit-input') { ev.preventDefault(); }
  });

  /* ---------- مؤقتات ---------- */
  setInterval(tick, 1000);

  /* تذكير داخل التطبيق */
  var notified = {};
  setInterval(function () {
    var st = S();
    var now = new Date();
    var hm = (now.getHours() < 10 ? '0' : '') + now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    st.reminders.forEach(function (r) {
      if (!r.enabled) return;
      if ((r.days || []).indexOf(now.getDay()) === -1) return;
      if (r.time !== hm) return;
      var key = r.id + todayKey() + hm;
      if (notified[key]) return;
      notified[key] = 1;
      R.toast('تذكير: ' + r.title);
    });
  }, 30000);

  window.RAK_AFTER_GENERIC = function (route) {
    if (route === 'tools/focus') tick();
  };
})();
