/* رَكِّز — شاشات الأدوات (1) */
(function () {
  'use strict';
  var R = window.RAK, C = window.CONTENT;
  var esc = R.esc, S = R.getState;

  function header(title, sub) {
    return '<div class="page-head"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '">' + inner + '</div>'; }
  function emptyState(t) { return '<div class="empty"><p>' + esc(t) + '</p></div>'; }
  window.RAK_UI = { header: header, card: card, emptyState: emptyState };

  /* ================= مركز الأدوات ================= */
  function toolsHub() {
    var items = [
      { r: 'tools/focus', t: 'غرفة التركيز', d: 'مؤقت بومودورو، جلسات، ووضع تركيز', ico: '◷' },
      { r: 'tools/tasks', t: 'قائمة المهام', d: 'مهام النهارده وتقسيمها لخطوات', ico: '☑' },
      { r: 'tools/thought', t: 'سجل الأفكار', d: 'فكرة تلقائية ← إعادة صياغة', ico: '✎' },
      { r: 'tools/abc', t: 'تحليل موقف', d: 'موقف، فكرة، شعور، سلوك', ico: '◈' },
      { r: 'tools/exposure', t: 'التعرض للتسويف', d: 'سلّم خطوات للمهام المؤجلة', ico: '↗' },
      { r: 'tools/habits', t: 'متتبع العادات', d: 'عادة صغيرة كل يوم', ico: '◎' },
      { r: 'tools/time', t: 'منظم الوقت', d: 'بلوكات اليوم', ico: '▤' },
      { r: 'tools/week', t: 'خطة الأسبوع', d: 'أولويات وأهم مهمة كل يوم', ico: '▦' },
      { r: 'tools/priorities', t: 'ترتيب الأولويات', d: 'مهم/عاجل', ico: '⊞' },
      { r: 'tools/sleep', t: 'النوم والاستيقاظ', d: 'مواعيد وسجل نوم', ico: '☾' },
      { r: 'tools/reminders', t: 'التذكيرات', d: 'تنبيهات بمواعيد', ico: '⏰' },
      { r: 'tools/exercises', t: 'تمارين تفاعلية', d: 'انتباه، ذاكرة، مرونة، تخطيط', ico: '◇' },
      { r: 'tools/journal', t: 'مذكرة', d: 'ملاحظات حرة', ico: '✐' },
      { r: 'tools/stats', t: 'الإحصائيات', d: 'تقدمك بالأرقام', ico: '▮' }
    ];
    return header('الأدوات', 'اختار أداة واحدة، متفتحش كله') +
      '<div class="tool-grid">' + items.map(function (i) {
        return '<button class="tool-card" data-go="' + i.r + '"><span class="tool-ico">' + i.ico + '</span>' +
          '<span class="tool-t">' + esc(i.t) + '</span><span class="tool-d">' + esc(i.d) + '</span></button>';
      }).join('') + '</div>';
  }

  /* ================= غرفة التركيز ================= */
  function focusScreen() {
    var st = S();
    var t = st.focus.timer;
    var set = st.focus.settings;
    var today = st.tasks[R.iso()] || [];
    var html = header('غرفة التركيز', 'جلسة واحدة، مهمة واحدة');

    html += card(
      '<div class="timer-wrap"><canvas id="timer-ring" class="ring big"></canvas>' +
      '<div class="timer-face"><span id="focus-time" class="timer-time">' + fmtTimer(remainingSec(t, set)) + '</span>' +
      '<span id="focus-mode-label" class="timer-mode">' + modeLabel(t) + '</span></div></div>' +
      '<div class="timer-actions">' +
      '<button class="btn btn-primary" data-act="focus-start">' + (t && t.running ? 'إيقاف مؤقت' : (t ? 'كمّل' : 'ابدأ')) + '</button>' +
      '<button class="btn btn-ghost" data-act="focus-reset">تصفير</button>' +
      '<button class="btn btn-ghost" data-act="focus-full">وضع التركيز</button>' +
      '</div>' +
      '<p class="muted small center" id="focus-hint">' + (t && t.running ? 'الجلسة شغالة. التليفون بعيد؟' : 'اختار المدة والمهمة قبل ما تبدأ.') + '</p>'
    );

    html += card('<div class="card-head"><h2>المدة</h2><span class="pill">دقايق</span></div>' +
      '<div class="quick-presets">' + [5, 15, 25, 45].map(function (m) {
        return '<button class="chip ' + (set.focus === m ? 'on' : '') + '" data-act="focus-preset" data-min="' + m + '">' + m + '</button>';
      }).join('') + '</div>' +
      '<div class="inline-fields"><div class="field"><label>مخصص</label><input id="focus-custom" class="input" type="number" min="1" max="120" value="' + set.focus + '"></div>' +
      '<div class="field"><label>راحة قصيرة</label><input id="focus-short" class="input" type="number" min="1" max="30" value="' + set.short + '"></div></div>' +
      '<button class="btn btn-soft block" data-act="focus-save-settings">حفظ الإعدادات</button>');

    html += card('<div class="card-head"><h2>المهمة</h2></div>' +
      '<div class="field"><label>هتشتغل على إيه؟</label>' +
      (today.length ? '<select id="focus-task" class="input"><option value="">— من غير مهمة —</option>' + today.map(function (x) {
        return '<option value="' + esc(x.text) + '"' + (t && t.label === x.text ? ' selected' : '') + '>' + esc(x.text) + '</option>';
      }).join('') + '</select>' : '<input id="focus-task" class="input" type="text" placeholder="اسم المهمة" value="' + esc(t && t.label || '') + '">') +
      '</div></card>');

    var sessions = st.focus.sessions.slice(0, 8);
    html += card('<div class="card-head"><h2>آخر الجلسات</h2><span class="pill">' + R.focusMinutesOn(R.iso()) + ' د النهارده</span></div>' +
      (sessions.length ? '<ul class="plain-list">' + sessions.map(function (s) {
        return '<li><span>' + esc(s.label || 'جلسة تركيز') + '</span><b>' + s.min + ' د</b></li>';
      }).join('') + '</ul>' : emptyState('لسه مفيش جلسات. ابدأ بـ5 دقايق.')));

    html += '<div class="note-box">وضع التركيز بيخفي الشريط والتنقل ويسيب المؤقت بس. التطبيق مش بيقفل إشعارات النظام، لكنه بيقلل اللي قدامك.</div>';
    return html;
  }

  function fmtTimer(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }
  function remainingSec(t, set) {
    if (!t) return (set.focus || 25) * 60;
    if (t.paused) return t.remaining;
    var left = Math.round((t.endsAt - Date.now()) / 1000);
    return Math.max(0, left);
  }
  function modeLabel(t) {
    if (!t) return 'جاهز';
    if (t.mode === 'break') return 'راحة';
    return t.running ? 'تركيز' : 'متوقف';
  }

  window.RAK_AFTER['tools/focus'] = function () {
    var st = S();
    var c = document.getElementById('timer-ring');
    if (c) {
      var t = st.focus.timer, set = st.focus.settings;
      var total = (t ? t.minutes : set.focus) * 60;
      var left = remainingSec(t, set);
      R.drawRing(c, total ? 1 - left / total : 0, '');
    }
  };

  /* ================= قائمة المهام ================= */
  function tasksScreen() {
    var st = S();
    var today = R.iso();
    var list = st.tasks[today] || [];
    var done = list.filter(function (t) { return t.done; }).length;
    var html = header('قائمة المهام', done + ' من ' + list.length + ' خلصت النهارده');
    html += card(
      '<div class="add-row"><input id="task-input" class="input" type="text" placeholder="مهمة صغيرة وواضحة" maxlength="140">' +
      '<button class="btn btn-primary btn-sm" data-act="task-add" data-src="tasks">إضافة</button></div>' +
      (list.length ? '<ul class="task-list">' + list.map(function (t) {
        var steps = t.steps || [];
        var doneSteps = steps.filter(function (s) { return s.done; }).length;
        return '<li class="task-item ' + (t.done ? 'done' : '') + '">' +
          '<div class="task-row"><button class="check" data-act="task-toggle" data-id="' + t.id + '">' + (t.done ? '✓' : '') + '</button>' +
          '<span class="task-text">' + esc(t.text) + '</span>' +
          '<button class="icon-btn" data-act="task-steps" data-id="' + t.id + '" title="خطوات">⋮</button>' +
          '<button class="icon-btn danger" data-act="task-del" data-id="' + t.id + '" title="حذف">×</button></div>' +
          (steps.length ? '<div class="steps-box">' + steps.map(function (s) {
            return '<button class="step ' + (s.done ? 'done' : '') + '" data-act="step-toggle" data-id="' + t.id + '" data-step="' + s.id + '">' +
              (s.done ? '✓ ' : '○ ') + esc(s.text) + '</button>';
          }).join('') + '<span class="muted small">' + doneSteps + '/' + steps.length + ' خطوة</span></div>' : '') +
          '</li>';
      }).join('') + '</ul>' : emptyState('مفيش مهام النهارده. مهمة واحدة كفاية للبداية.'))
    );
    html += card('<div class="card-head"><h2>مهمة كبيرة؟</h2></div><p class="muted small">لو مهمة بقالها أيام مش بتتحرك، اضغط ⋮ جانبها وقسّمها لخطوات صغيرة. أول خطوة المفروض تاخد دقيقتين بس.</p>', 'soft');
    return html;
  }

  /* ================= سجل الأفكار ================= */
  function thoughtList() {
    var st = S();
    var html = header('سجل الأفكار', 'موقف ← فكرة ← إحساس ← فكرة متوازنة');
    html += '<button class="btn btn-primary block" data-go="tools/thought/new">سجل فكرة جديدة</button>';
    if (!st.thoughtRecords.length) return html + card(emptyState('لسه مفيش سجلات. ابدأ بموقف بسيط من النهارده.'));
    html += st.thoughtRecords.map(function (r) {
      var drop = (r.intensityAfter != null && r.intensityBefore != null) ? (r.intensityBefore - r.intensityAfter) : null;
      return '<button class="list-row" data-go="tools/thought/' + r.id + '">' +
        '<span class="row-main"><b>' + esc(r.thought.slice(0, 60)) + '</b>' +
        '<small class="muted">' + esc(R.fmtDate(new Date(r.ts))) + (drop != null ? ' · الإحساس ' + r.intensityBefore + '←' + r.intensityAfter : '') + '</small></span>' +
        '<span class="chev">‹</span></button>';
    }).join('');
    return html;
  }

  function thoughtForm() {
    var emos = ['قلق', 'إحباط', 'حزن', 'غضب', 'ذنب', 'خوف', 'إحساس بالفشل', 'ضغط'];
    return header('سجل فكرة جديد') + card(
      '<div class="field"><label>الموقف (إيه اللي حصل بالظبط؟)</label><textarea id="tr-situation" class="input" rows="2" placeholder="مثال: كنت بجهز تقرير، وقعدت ساعة من غير ما أكتب سطر."></textarea></div>' +
      '<div class="field"><label>الفكرة التلقائية (إيه اللي عدّى في دماغك؟)</label><textarea id="tr-thought" class="input" rows="2" placeholder="مثال: أنا مش قادر أركز في أي حاجة، ومش هعرف أخلص."></textarea></div>' +
      '<div class="field"><label>الإحساس وشدته</label><div class="chips" id="tr-emotions">' +
      emos.map(function (e) { return '<button class="chip" data-act="pick-emo" data-v="' + e + '">' + e + '</button>'; }).join('') +
      '</div><div class="slider-row"><span class="small">الشدة قبل</span><input id="tr-before" type="range" min="0" max="100" value="60"><span id="tr-before-val" class="val">60</span></div></div>' +
      '<div class="field"><label>فيها تشويه؟ (اختار اللي ينطبق)</label><div class="chips" id="tr-distortions">' +
      C.distortions.map(function (d) { return '<button class="chip" data-act="pick-dist" data-v="' + esc(d.name) + '">' + esc(d.name) + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><label>أدلة بتدعم الفكرة</label><textarea id="tr-for" class="input" rows="2" placeholder="حقائق بس، مش إحساس"></textarea></div>' +
      '<div class="field"><label>أدلة ضد الفكرة</label><textarea id="tr-against" class="input" rows="2" placeholder="مواقف حصلت فعلًا بتقول حاجة تانية"></textarea></div>' +
      '<div class="field"><label>فكرة متوازنة (واقعية مش متفائلة)</label><textarea id="tr-balanced" class="input" rows="2" placeholder="مثال: المهمة صعبة ومحتاجة وقت، وعملت حاجات صعبة قبل كده."></textarea></div>' +
      '<div class="field"><label>الشدة بعد ما كتبت</label><div class="slider-row"><span class="small">الشدة بعد</span><input id="tr-after" type="range" min="0" max="100" value="40"><span id="tr-after-val" class="val">40</span></div></div>' +
      '<div class="field"><label>هتعمل إيه دلوقتي؟</label><textarea id="tr-action" class="input" rows="2" placeholder="خطوة صغيرة واحدة"></textarea></div>' +
      '<button class="btn btn-primary block" data-act="thought-save">احفظ السجل</button>'
    );
  }

  function thoughtDetail(parts) {
    var st = S();
    var r = st.thoughtRecords.filter(function (x) { return x.id === parts[0]; })[0];
    if (!r) return header('السجل مش موجود');
    var drop = (r.intensityBefore || 0) - (r.intensityAfter || 0);
    return header('سجل فكرة', R.fmtDate(new Date(r.ts))) + card(
      '<div class="block"><span class="block-lbl">الموقف</span><p>' + esc(r.situation) + '</p></div>' +
      '<div class="block"><span class="block-lbl">الفكرة التلقائية</span><p>' + esc(r.thought) + '</p></div>' +
      '<div class="block"><span class="block-lbl">الإحساس</span><p>' + esc((r.emotions || []).join('، ') || '—') + '</p></div>' +
      (r.distortions && r.distortions.length ? '<div class="block"><span class="block-lbl">تشويهات</span><p>' + esc(r.distortions.join('، ')) + '</p></div>' : '') +
      (r.evidenceFor ? '<div class="block"><span class="block-lbl">أدلة مع</span><p>' + esc(r.evidenceFor) + '</p></div>' : '') +
      (r.evidenceAgainst ? '<div class="block"><span class="block-lbl">أدلة ضد</span><p>' + esc(r.evidenceAgainst) + '</p></div>' : '') +
      (r.balanced ? '<div class="block good"><span class="block-lbl">فكرة متوازنة</span><p>' + esc(r.balanced) + '</p></div>' : '') +
      '<div class="compare">' +
      '<div class="cmp"><span class="small">قبل</span><div class="bar"><i style="width:' + (r.intensityBefore || 0) + '%"></i></div><b>' + (r.intensityBefore || 0) + '</b></div>' +
      '<div class="cmp"><span class="small">بعد</span><div class="bar after"><i style="width:' + (r.intensityAfter || 0) + '%"></i></div><b>' + (r.intensityAfter || 0) + '</b></div>' +
      '</div>' +
      (drop > 0 ? '<p class="muted small">الإحساس قل ' + drop + ' نقطة. لو محصلش تغيير، ده مش فشل: كرر السجل على نفس الفكرة أكتر من مرة.</p>' : '<p class="muted small">لو الشدة ما نزلتش، جرّب أدلة أقوى أو راجع التشويه تاني.</p>') +
      (r.action ? '<div class="block"><span class="block-lbl">الخطوة</span><p>' + esc(r.action) + '</p></div>' : '') +
      '<button class="btn btn-danger block" data-act="thought-del" data-id="' + r.id + '">امسح السجل</button>'
    );
  }

  /* ================= تحليل موقف ================= */
  function abcScreen() {
    var st = S();
    var html = header('تحليل موقف', 'موقف ← فكرة ← شعور ← سلوك');
    html += card(
      '<div class="field"><label>الموقف</label><textarea id="abc-situation" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>الفكرة</label><textarea id="abc-thought" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>الشعور وشدته (0-100)</label><input id="abc-emotion" class="input" type="text" placeholder="مثال: إحباط 70"></div>' +
      '<div class="field"><label>السلوك اللي عملته</label><textarea id="abc-behavior" class="input" rows="2"></textarea></div>' +
      '<div class="field"><label>نتيجة قصيرة المدى</label><input id="abc-short" class="input" type="text"></div>' +
      '<div class="field"><label>نتيجة طويلة المدى</label><input id="abc-long" class="input" type="text"></div>' +
      '<button class="btn btn-primary block" data-act="abc-save">احفظ التحليل</button>'
    );
    if (st.abc.length) {
      html += '<h2 class="sec-title">تحليلات سابقة</h2>' + st.abc.map(function (a) {
        return '<div class="card tight"><div class="card-head"><b>' + esc(a.situation.slice(0, 50)) + '</b>' +
          '<button class="icon-btn danger" data-act="abc-del" data-id="' + a.id + '">×</button></div>' +
          '<p class="small muted">' + esc(R.fmtDate(new Date(a.ts))) + '</p>' +
          '<p class="small">فكرة: ' + esc(a.thought) + '</p>' +
          '<p class="small">شعور: ' + esc(a.emotion || '—') + '</p>' +
          '<p class="small">سلوك: ' + esc(a.behavior || '—') + '</p>' +
          (a.short ? '<p class="small">قصير المدى: ' + esc(a.short) + '</p>' : '') +
          (a.long ? '<p class="small">طويل المدى: ' + esc(a.long) + '</p>' : '') +
          '</div>';
      }).join('');
    }
    return html;
  }

  window.RAK_REGISTER('tools', function (parts) {
    var p = parts[0];
    if (!p) return toolsHub();
    if (p === 'stats') return (window.RAK_STATS || function () { return ''; })();
    if (p === 'focus') return focusScreen();
    if (p === 'tasks') return tasksScreen();
    if (p === 'thought') {
      if (!parts[1]) return thoughtList();
      if (parts[1] === 'new') return thoughtForm();
      return thoughtDetail(parts.slice(1));
    }
    if (p === 'abc') return abcScreen();
    if (p === 'journal') return (window.RAK_JOURNAL || function () { return ''; })();
    if (p === 'exposure') return (window.RAK_EXPOSURE || function () { return ''; })();
    if (p === 'habits') return (window.RAK_HABITS || function () { return ''; })();
    if (p === 'time') return (window.RAK_TIME || function () { return ''; })();
    if (p === 'week') return (window.RAK_WEEK || function () { return ''; })();
    if (p === 'priorities') return (window.RAK_PRIORITIES || function () { return ''; })();
    if (p === 'sleep') return (window.RAK_SLEEP || function () { return ''; })();
    if (p === 'reminders') return (window.RAK_REMINDERS || function () { return ''; })();
    if (p === 'exercises') return (window.RAK_EXERCISES_HUB || function () { return ''; })();
    if (p === 'exercise') return (window.RAK_EXERCISE_RUN || function () { return ''; })(parts[1]);
    if (p === 'practice') return (window.RAK_PRACTICE || function () { return ''; })(parts[1]);
    return toolsHub();
  });
  window.RAK_STATS = (function () {
    return function () {
      var fn = window.RAK_STATS_FN;
      return fn ? fn() : '';
    };
  })();
})();
