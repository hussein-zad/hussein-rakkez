/* رَكِّز — شاشات الأدوات (2) */
(function () {
  'use strict';
  var R = window.RAK, C = window.CONTENT;
  var esc = R.esc, S = R.getState;
  var header = window.RAK_UI.header, card = window.RAK_UI.card, emptyState = window.RAK_UI.emptyState;

  /* ================= التعرض للتسويف ================= */
  function exposure() {
    var st = S();
    var items = st.exposures.slice().sort(function (a, b) { return (a.level || 3) - (b.level || 3); });
    var html = header('التعرض للتسويف', 'ابدأ بأسهل خطوة، مش بأصعبها');
    html += card(
      '<div class="field"><label>مهمة بتأجلها</label><input id="exp-text" class="input" type="text" placeholder="مثال: أراجع فاتورة الكهرباء"></div>' +
      '<div class="field"><label>صعوبتها بالنسبة لك</label><select id="exp-level" class="input"><option value="1">سهلة جدًا</option><option value="2">سهلة</option><option value="3" selected>متوسطة</option><option value="4">صعبة</option><option value="5">صعبة جدًا</option></select></div>' +
      '<button class="btn btn-primary block" data-act="exp-add">ضيف للسلّم</button>'
    );
    if (!items.length) return html + card(emptyState('السلّم فاضي. ضيف 3 مهام مؤجلة، وابدأ بأسهل واحدة.'));

    html += '<h2 class="sec-title">السلّم</h2>';
    items.forEach(function (it) {
      var drop = (it.before != null && it.after != null) ? it.before - it.after : null;
      html += '<div class="card tight ' + (it.done ? 'done-card' : '') + '">' +
        '<div class="card-head"><b>' + esc(it.text) + '</b><span class="pill lvl">' + '●'.repeat(it.level || 3) + '</span></div>' +
        (it.done
          ? '<p class="small muted">خلصتها ' + esc(R.fmtDate(new Date(it.ts))) + (drop != null ? ' · القلق ' + it.before + '←' + it.after : '') + '</p>' +
          '<button class="btn btn-ghost btn-sm" data-act="exp-undo" data-id="' + it.id + '">تراجع</button>'
          : '<div class="inline-fields"><div class="field"><label>قلق قبل (0-100)</label><input id="eb-' + it.id + '" class="input" type="number" min="0" max="100" value="' + (it.before != null ? it.before : 60) + '"></div>' +
          '<div class="field"><label>قلق بعد (0-100)</label><input id="ea-' + it.id + '" class="input" type="number" min="0" max="100" value="' + (it.after != null ? it.after : 40) + '"></div></div>' +
          '<div class="row-btns"><button class="btn btn-primary btn-sm" data-act="exp-done" data-id="' + it.id + '">خلصتها</button>' +
          '<button class="btn btn-ghost btn-sm danger" data-act="exp-del" data-id="' + it.id + '">حذف</button></div>') +
        '</div>';
    });
    html += '<div class="note-box">التعرض هنا مش تعريض نفسك لخطر. المقصود إنك تبدأ الخطوة اللي بتتجنبها بحجم صغير، وتلاحظ إن القلق بينزل بعد ما تبدأ.</div>';
    return html;
  }

  /* ================= متتبع العادات ================= */
  function habits() {
    var st = S();
    var days = [];
    for (var i = 6; i >= 0; i--) days.push(R.iso(R.addDays(new Date(), -i)));
    var html = header('متتبع العادات', 'عادة صغيرة، كل يوم');
    html += card('<div class="add-row"><input id="habit-input" class="input" type="text" placeholder="مثال: 10 دقايق مشي" maxlength="60"><button class="btn btn-primary btn-sm" data-act="habit-add">إضافة</button></div>');
    if (!st.habits.length) return html + card(emptyState('مفيش عادات لسه. اختار عادة واحدة صغيرة تقدر تعملها في يوم وحش.'));

    st.habits.forEach(function (h) {
      var n = 0;
      for (var i = 0; i < 60; i++) { var k = R.iso(R.addDays(new Date(), -i)); if (h.done && h.done[k]) n++; else break; }
      html += '<div class="card tight"><div class="card-head"><b>' + esc(h.name) + '</b>' +
        '<button class="icon-btn danger" data-act="habit-del" data-id="' + h.id + '">×</button></div>' +
        '<div class="habit-grid">' + days.map(function (d) {
          var on = h.done && h.done[d];
          var dd = R.parseISO(d);
          return '<button class="habit-cell ' + (on ? 'on' : '') + '" data-act="habit-toggle" data-id="' + h.id + '" data-day="' + d + '">' +
            '<span class="hc-day">' + R.AR_DAYS[dd.getDay()].slice(0, 3) + '</span>' +
            '<span class="hc-num">' + dd.getDate() + '</span></button>';
        }).join('') + '</div>' +
        '<p class="muted small">' + (n ? 'متتابع ' + n + ' يوم' : 'لسه محتاج تبدأ') + '</p></div>';
    });
    return html;
  }

  /* ================= منظم الوقت ================= */
  function timeScreen() {
    var st = S();
    var today = R.iso();
    var blocks = (st.timeBlocks[today] || []).slice().sort(function (a, b) { return R.hmToMin(a.start) - R.hmToMin(b.start); });
    var html = header('منظم الوقت', 'بلوكات قليلة أفضل من جدول كامل');
    html += card(
      '<div class="inline-fields"><div class="field"><label>من</label><input id="tb-start" class="input" type="time" value="09:00"></div>' +
      '<div class="field"><label>لـ</label><input id="tb-end" class="input" type="time" value="10:00"></div></div>' +
      '<div class="field"><label>المهمة</label><input id="tb-label" class="input" type="text" placeholder="هتعمل إيه في البلوك ده؟"></div>' +
      '<button class="btn btn-primary block" data-act="tb-add">ضيف بلوك</button>'
    );
    if (!blocks.length) return html + card(emptyState('مفيش بلوكات النهارده. ابدأ ببلوكين أو تلاتة بس.'));

    html += '<h2 class="sec-title">النهارده — ' + esc(R.fmtDate()) + '</h2>';
    html += blocks.map(function (b) {
      var now = R.nowMin(), s = R.hmToMin(b.start), e = R.hmToMin(b.end);
      var cur = now >= s && now < e;
      return '<div class="card tight ' + (cur ? 'current-block' : '') + '">' +
        '<div class="card-head"><b>' + esc(b.start) + ' — ' + esc(b.end) + '</b>' +
        '<button class="icon-btn danger" data-act="tb-del" data-id="' + b.id + '">×</button></div>' +
        '<p>' + esc(b.label) + (cur ? ' <span class="pill">دلوقتي</span>' : '') + '</p></div>';
    }).join('');
    return html;
  }

  /* ================= خطة الأسبوع ================= */
  function weekKey() {
    var d = new Date();
    var sat = R.addDays(d, -((d.getDay() + 1) % 7));
    return R.iso(sat);
  }
  function weekScreen() {
    var st = S();
    var key = weekKey();
    var w = st.week[key] || { priorities: ['', '', ''], days: {}, review: '' };
    var start = R.parseISO(key);
    var html = header('خطة الأسبوع', 'من السبت ' + start.getDate() + ' ' + R.AR_MONTHS[start.getMonth()]);
    html += card('<div class="card-head"><h2>أهم 3 أولويات</h2></div>' +
      [0, 1, 2].map(function (i) {
        return '<div class="field"><label>أولوية ' + (i + 1) + '</label><input id="wk-p' + i + '" class="input" type="text" value="' + esc((w.priorities || [])[i] || '') + '"></div>';
      }).join(''));
    html += card('<div class="card-head"><h2>أهم مهمة كل يوم</h2></div>' +
      R.AR_DAYS.map(function (name, idx) {
        var order = [6, 0, 1, 2, 3, 4, 5][idx];
        var dateStr = R.iso(R.addDays(start, order === 6 ? 0 : order + 1));
        return '<div class="field"><label>' + R.AR_DAYS[order] + ' ' + R.parseISO(dateStr).getDate() + '</label>' +
          '<input id="wk-d' + order + '" class="input" type="text" value="' + esc((w.days || {})[order] || '') + '"></div>';
      }).join(''));
    html += card('<div class="field"><label>مراجعة الأسبوع (إيه اللي مشي، وإيه اللي محتاج تغيير)</label>' +
      '<textarea id="wk-review" class="input" rows="4">' + esc(w.review || '') + '</textarea></div>' +
      '<button class="btn btn-primary block" data-act="week-save">احفظ الخطة</button>');
    return html;
  }

  /* ================= ترتيب الأولويات ================= */
  function priorities() {
    var st = S();
    var qs = [
      { k: 'q1', t: 'مهم وعاجل', d: 'اعمله دلوقتي' },
      { k: 'q2', t: 'مهم مش عاجل', d: 'حدد له وقت' },
      { k: 'q3', t: 'عاجل مش مهم', d: 'قلله أو فوّضه' },
      { k: 'q4', t: 'مش مهم ومش عاجل', d: 'شيله' }
    ];
    var html = header('ترتيب الأولويات', 'مربع مهم/عاجل');
    html += '<div class="add-row"><input id="prio-input" class="input" type="text" placeholder="حاجة في دماغك..." maxlength="120">' +
      '<select id="prio-quad" class="input small-select">' + qs.map(function (q) { return '<option value="' + q.k + '">' + q.t + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" data-act="prio-add">ضيف</button></div>';
    qs.forEach(function (q) {
      var items = st.priorities[q.k] || [];
      html += '<div class="card tight quad"><div class="card-head"><h3>' + q.t + '</h3><span class="pill">' + items.length + '</span></div>' +
        '<p class="muted small">' + q.d + '</p>' +
        (items.length ? '<ul class="check-list">' + items.map(function (it) {
          return '<li class="' + (it.done ? 'done' : '') + '"><button class="check" data-act="prio-toggle" data-q="' + q.k + '" data-id="' + it.id + '">' + (it.done ? '✓' : '') + '</button>' +
            '<span>' + esc(it.text) + '</span><button class="icon-btn danger" data-act="prio-del" data-q="' + q.k + '" data-id="' + it.id + '">×</button></li>';
        }).join('') + '</ul>' : '<p class="muted small">فاضي</p>') +
        '</div>';
    });
    return html;
  }

  /* ================= النوم ================= */
  function sleepScreen() {
    var st = S();
    var today = R.iso();
    var log = st.sleep.log[today] || {};
    var days = [], labels = [], dur = [];
    for (var i = 6; i >= 0; i--) {
      var k = R.iso(R.addDays(new Date(), -i));
      days.push(k); labels.push(String(R.parseISO(k).getDate()));
      var l = st.sleep.log[k];
      dur.push(l && l.sleep && l.wake ? sleepDur(l.sleep, l.wake) : 0);
    }
    var html = header('النوم والاستيقاظ', 'الانتظام أهم من عدد الساعات');
    html += card('<div class="card-head"><h2>مواعيدك المستهدفة</h2></div>' +
      '<div class="inline-fields"><div class="field"><label>أنام</label><input id="sl-target-sleep" class="input" type="time" value="' + esc(st.sleep.target.sleep) + '"></div>' +
      '<div class="field"><label>أصحى</label><input id="sl-target-wake" class="input" type="time" value="' + esc(st.sleep.target.wake) + '"></div></div>' +
      '<button class="btn btn-soft block" data-act="sleep-target">احفظ المواعيد</button>');
    html += card('<div class="card-head"><h2>سجل النهارده</h2></div>' +
      '<div class="inline-fields"><div class="field"><label>نمت</label><input id="sl-sleep" class="input" type="time" value="' + esc(log.sleep || '') + '"></div>' +
      '<div class="field"><label>صحيت</label><input id="sl-wake" class="input" type="time" value="' + esc(log.wake || '') + '"></div></div>' +
      '<div class="field"><label>جودة النوم (1-5)</label><input id="sl-quality" class="input" type="number" min="1" max="5" value="' + (log.quality || 3) + '"></div>' +
      '<button class="btn btn-primary block" data-act="sleep-log">احفظ سجل النهارده</button>');
    html += card('<div class="card-head"><h2>ساعات النوم — 7 أيام</h2></div>' +
      (dur.some(function (x) { return x; }) ? '<canvas class="chart" id="chart-sleep"></canvas>' : emptyState('لسه مفيش سجل نوم.')));
    return html;
  }
  function sleepDur(a, b) {
    var d = R.hmToMin(b) - R.hmToMin(a);
    if (d <= 0) d += 1440;
    return Math.round(d / 60 * 10) / 10;
  }
  window.RAK_AFTER['tools/sleep'] = function () {
    var st = S(), labels = [], dur = [];
    for (var i = 6; i >= 0; i--) {
      var k = R.iso(R.addDays(new Date(), -i));
      labels.push(String(R.parseISO(k).getDate()));
      var l = st.sleep.log[k];
      dur.push(l && l.sleep && l.wake ? sleepDur(l.sleep, l.wake) : 0);
    }
    var c = document.getElementById('chart-sleep');
    if (c) R.drawBars(c, labels, dur, { color: '#3c5a8a', showValues: true });
  };

  /* ================= التذكيرات ================= */
  function reminders() {
    var st = S();
    var html = header('التذكيرات', 'التطبيق يفتكرلك بدالك');
    html += card('<div class="field"><label>عنوان التذكير</label><input id="rem-title" class="input" type="text" placeholder="مثال: جلسة تركيز 25 دقيقة" maxlength="80"></div>' +
      '<div class="field"><label>الوقت</label><input id="rem-time" class="input" type="time" value="09:00"></div>' +
      '<div class="field"><label>أيام</label><div class="chips" id="rem-days">' +
      R.AR_DAYS.map(function (d, i) { return '<button class="chip on" data-act="rem-day" data-d="' + i + '">' + d.slice(0, 3) + '</button>'; }).join('') +
      '</div></div>' +
      '<button class="btn btn-primary block" data-act="rem-add">ضيف التذكير</button>');
    if (!st.reminders.length) return html + card(emptyState('مفيش تذكيرات. تذكير واحد لخطوة مهمة كفاية.'));
    html += st.reminders.map(function (r) {
      return '<div class="card tight"><div class="card-head"><b>' + esc(r.title) + '</b>' +
        '<button class="icon-btn danger" data-act="rem-del" data-id="' + r.id + '">×</button></div>' +
        '<p class="small">' + esc(r.time) + ' · ' + (r.days || []).map(function (d) { return R.AR_DAYS[d].slice(0, 3); }).join('، ') + '</p>' +
        '<button class="btn btn-sm ' + (r.enabled ? 'btn-soft' : 'btn-ghost') + '" data-act="rem-toggle" data-id="' + r.id + '">' + (r.enabled ? 'مفعّل' : 'متوقف') + '</button>' +
        '</div>';
    }).join('');
    html += '<div class="note-box">التنبيهات بتشتغل على التليفون. لازم تسمح للتطبيق بالإشعارات عشان توصلك وإنت بره التطبيق.</div>';
    return html;
  }

  /* ================= مذكرة ================= */
  function journal() {
    var st = S();
    var html = header('مذكرة', 'ملاحظات حرة عن يومك');
    html += card('<div class="field"><textarea id="jr-text" class="input" rows="4" placeholder="إيه اللي لاحظته النهارده؟"></textarea></div>' +
      '<button class="btn btn-primary block" data-act="jr-add">احفظ الملاحظة</button>');
    if (!st.journal.length) return html + card(emptyState('مفيش ملاحظات. جملة واحدة كفاية.'));
    html += st.journal.slice(0, 40).map(function (j) {
      return '<div class="card tight"><div class="card-head"><b class="small">' + esc(R.fmtDate(new Date(j.ts))) + '</b>' +
        '<button class="icon-btn danger" data-act="jr-del" data-id="' + j.id + '">×</button></div>' +
        '<p class="small">' + esc(j.text).replace(/\n/g, '<br>') + '</p></div>';
    }).join('');
    return html;
  }

  /* ================= تمارين التنفس وSTOP وإيجابيات/سلبيات ================= */
  function practice(id) {
    if (id === 'stop') return practiceStop();
    if (id === 'impulsivity-decisions') return practiceProsCons();
    return practiceBreath(id);
  }
  function practiceBreath(id) {
    var s = C.dbt.filter(function (x) { return x.id === id; })[0] || C.dbt[0];
    var mins = (s.practice && s.practice.minutes) || 3;
    return header(s.title, 'تمرين تنفس موجّه') + card(
      '<div class="timer-wrap"><canvas id="breath-ring" class="ring big"></canvas>' +
      '<div class="timer-face"><span id="breath-time" class="timer-time">' + mins + ':00</span>' +
      '<span class="timer-mode" id="breath-phase">جاهز</span></div></div>' +
      '<p class="muted small center" id="breath-hint">شهيق 4 · احبس 4 · زفير 6. لو دوخت، ارجع للتنفس الطبيعي.</p>' +
      '<div class="timer-actions"><button class="btn btn-primary" data-act="breath-start" data-min="' + mins + '">ابدأ</button>' +
      '<button class="btn btn-ghost" data-act="breath-stop">وقف</button></div>' +
      '<button class="btn btn-soft block" data-act="breath-save" id="breath-save" disabled>احفظ التمرين في سجلك</button>'
    );
  }
  function practiceStop() {
    var steps = C.dbt.filter(function (x) { return x.id === 'stop'; })[0].steps;
    return header('مهارة STOP', 'خطوة واحدة في المرة') + card(
      '<div id="stop-steps">' + steps.map(function (s, i) {
        return '<div class="stop-step" data-i="' + i + '" style="display:' + (i === 0 ? 'block' : 'none') + '">' +
          '<p class="stop-num">خطوة ' + (i + 1) + ' من ' + steps.length + '</p><p class="stop-text">' + esc(s) + '</p></div>';
      }).join('') + '</div>' +
      '<button class="btn btn-primary block" data-act="stop-next">الخطوة اللي بعدها</button>' +
      '<p class="muted small center" id="stop-done" hidden>خلصت المهارة. جرّبها في موقف حقيقي النهارده.</p>'
    );
  }
  function practiceProsCons() {
    var st = S();
    var last = st.practices && st.practices.length ? st.practices[st.practices.length - 1] : null;
    return header('قرار واعي', 'إيجابيات وسلبيات التنفيذ والتأجيل') + card(
      '<div class="field"><label>القرار</label><input id="pc-decision" class="input" type="text" placeholder="مثال: أشتري الموبايل الجديد دلوقتي"></div>' +
      '<div class="field"><label>إيجابيات التنفيذ الآن</label><textarea id="pc-p1" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>سلبيات التنفيذ الآن</label><textarea id="pc-p2" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>إيجابيات التأجيل أسبوع</label><textarea id="pc-p3" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>سلبيات التأجيل أسبوع</label><textarea id="pc-p4" class="input" rows="2"></textarea></div>' +
      '<button class="btn btn-primary block" data-act="pc-save">احفظ</button>' +
      (last ? '<p class="muted small">آخر قرار سجلته: ' + esc(last.decision || '') + '</p>' : '')
    );
  }

  /* ================= ربط الشاشات ================= */
  window.RAK_EXPOSURE = exposure;
  window.RAK_HABITS = habits;
  window.RAK_TIME = timeScreen;
  window.RAK_WEEK = weekScreen;
  window.RAK_PRIORITIES = priorities;
  window.RAK_SLEEP = sleepScreen;
  window.RAK_REMINDERS = reminders;
  window.RAK_JOURNAL = journal;
  window.RAK_PRACTICE = practice;
})();
