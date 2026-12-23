/* رَكِّز — الشاشات */
(function () {
  'use strict';
  var R = window.RAK, C = window.CONTENT;
  var esc = R.esc, S = R.getState;

  function header(title, sub) {
    return '<div class="page-head"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '">' + inner + '</div>'; }
  function emptyState(text) { return '<div class="empty"><span class="empty-ico">•</span><p>' + esc(text) + '</p></div>'; }

  /* ================= الرئيسية ================= */
  function home() {
    var st = S();
    var today = R.iso();
    var tasks = st.tasks[today] || [];
    var doneTasks = tasks.filter(function (t) { return t.done; }).length;
    var prog = R.programDoneCount();
    var focusToday = R.focusMinutesOn(today);
    var stk = R.streak();
    var nextDay = 1;
    for (var i = 1; i <= 30; i++) { if (!st.program.done[i]) { nextDay = i; break; } }

    var sug = suggestExercise(st);

    return '' +
      '<div class="home-top">' +
      '<div><p class="muted small">' + esc(R.fmtDate()) + '</p><h1 class="home-title">أهلًا بيك</h1></div>' +
      '<div class="streak-chip" title="أيام متتابعة فيها نشاط"><span class="flame">◆</span><b>' + stk + '</b><span class="small">يوم</span></div>' +
      '</div>' +

      card('<div class="logo-row"><img class="brand-logo" src="' + R.logoSource() + '" alt="شعار مركز الكلمة"><div><p class="brand-name">مركز الكلمة</p><p class="muted small">للصحة النفسية والإرشاد النفسي والأسري</p></div></div>', 'logo-card') +

      '<div class="stat-grid">' +
      '<div class="stat-card"><span class="stat-num">' + prog + '<small>/30</small></span><span class="stat-lbl">يوم في البرنامج</span></div>' +
      '<div class="stat-card"><span class="stat-num">' + focusToday + '<small> د</small></span><span class="stat-lbl">تركيز النهارده</span></div>' +
      '<div class="stat-card"><span class="stat-num">' + doneTasks + '<small>/' + tasks.length + '</small></span><span class="stat-lbl">مهام خلصتها</span></div>' +
      '</div>' +

      card(
        '<div class="card-head"><h2>مهام النهارده</h2><button class="link-btn" data-go="tools/tasks">الكل</button></div>' +
        '<div class="add-row"><input id="home-task-input" class="input" type="text" placeholder="اكتب مهمة صغيرة..." maxlength="140"><button class="btn btn-primary btn-sm" data-act="task-add" data-src="home">إضافة</button></div>' +
        (tasks.length ? '<ul class="check-list">' + tasks.map(function (t) {
          return '<li class="' + (t.done ? 'done' : '') + '"><button class="check" data-act="task-toggle" data-id="' + t.id + '">' + (t.done ? '✓' : '') + '</button><span>' + esc(t.text) + '</span></li>';
        }).join('') + '</ul>' : '<p class="muted small">لسه مفيش مهام. ابدأ بمهمة واحدة صغيرة.</p>')
      ) +

      card(
        '<div class="card-head"><h2>التمرين المقترح</h2><span class="pill">' + esc(sug.tag) + '</span></div>' +
        '<p class="ex-name">' + esc(sug.title) + '</p>' +
        '<p class="muted small">' + esc(sug.why) + '</p>' +
        '<button class="btn btn-primary block" data-go="tools/exercise/' + sug.id + '">ابدأ التمرين</button>'
      ) +

      card(
        '<div class="card-head"><h2>البرنامج</h2><button class="link-btn" data-go="program">البرنامج كامل</button></div>' +
        '<p class="muted small">اليوم الجاي: يوم ' + nextDay + ' — ' + esc(dayTitle(nextDay)) + '</p>' +
        '<button class="btn btn-soft block" data-go="program/day/' + nextDay + '">افتح يوم ' + nextDay + '</button>'
      ) +

      card(
        '<div class="card-head"><h2>ابدأ جلسة تركيز</h2></div>' +
        '<div class="quick-presets">' + [5, 15, 25, 45].map(function (m) {
          return '<button class="chip" data-act="quick-focus" data-min="' + m + '">' + m + ' دقيقة</button>';
        }).join('') + '</div>'
      ) +

      (st.achievements.length ? card('<div class="card-head"><h2>آخر إنجاز</h2></div><p class="small">' + esc(st.achievements[0].text) + '</p>', 'soft') : '');
  }

  function dayTitle(n) {
    var all = [];
    C.program.forEach(function (w) { w.days.forEach(function (d) { all.push(d); }); });
    var d = all[n - 1];
    return d ? d.title : '';
  }

  function suggestExercise(st) {
    var list = window.EXERCISE_LIST || [];
    if (!list.length) return { id: 'attention', title: 'تمرين الانتباه', tag: 'تمرين', why: '' };
    var counts = {};
    st.exercises.forEach(function (e) { counts[e.id] = (counts[e.id] || 0) + 1; });
    var best = list[0], bestN = 1e9;
    list.forEach(function (ex) {
      var n = counts[ex.id] || 0;
      if (n < bestN) { bestN = n; best = ex; }
    });
    return { id: best.id, title: best.title, tag: best.tag, why: best.why };
  }

  /* ================= البرنامج ================= */
  function program() {
    var st = S();
    var total = R.programDoneCount();
    var html = header('برنامج 30 يوم', 'أربع أسابيع، خطوة صغيرة كل يوم');
    html += card(
      '<div class="prog-top"><canvas id="prog-ring" class="ring"></canvas>' +
      '<div><p class="stat-num">' + total + '<small>/30</small></p><p class="muted small">يوم مكتمل</p></div></div>' +
      '<p class="muted small">مش لازم تكمّل كل يوم في يومه. لو فوّت يوم، كمّل من اللي بعده.</p>'
    );
    C.program.forEach(function (w) {
      var done = w.days.filter(function (d) { return st.program.done[d.d]; }).length;
      html += card(
        '<div class="card-head"><h2>' + esc(w.title) + '</h2><span class="pill">' + done + '/' + w.days.length + '</span></div>' +
        '<p class="muted small">' + esc(w.goal) + '</p>' +
        '<div class="day-list">' + w.days.map(function (d) {
          var isDone = !!st.program.done[d.d];
          return '<button class="day-row ' + (isDone ? 'done' : '') + '" data-go="program/day/' + d.d + '">' +
            '<span class="day-num">' + (isDone ? '✓' : d.d) + '</span>' +
            '<span class="day-t">' + esc(d.title) + '</span>' +
            '<span class="chev">‹</span></button>';
        }).join('') + '</div>'
      );
    });
    return html;
  }

  function programDay(parts) {
    var n = parseInt(parts[0], 10);
    var all = [];
    C.program.forEach(function (w, wi) { w.days.forEach(function (d) { all.push({ d: d, week: w }); }); });
    var item = all[n - 1];
    if (!item) return header('اليوم مش موجود');
    var d = item.d, st = S();
    var isDone = !!st.program.done[d.d];
    var note = st.program.notes[d.d] || '';
    return header('اليوم ' + d.d, item.week.title) +
      card(
        '<h2>' + esc(d.title) + '</h2>' +
        '<p class="goal"><b>الهدف:</b> ' + esc(d.goal) + '</p>' +
        '<div class="block"><span class="block-lbl">تعلّم</span><p>' + esc(d.learn) + '</p></div>' +
        '<div class="block"><span class="block-lbl">اعمل</span><p>' + esc(d.do) + '</p></div>' +
        '<button class="btn btn-soft block" data-go="' + toolRoute(d.tool) + '">افتح الأداة</button>' +
        '<div class="field"><label>ملاحظتك على اليوم</label><textarea id="day-note" class="input" rows="3" placeholder="إيه اللي لاحظته؟">' + esc(note) + '</textarea></div>' +
        '<button class="btn ' + (isDone ? 'btn-ghost' : 'btn-primary') + ' block" data-act="prog-done" data-day="' + d.d + '">' +
        (isDone ? '✓ مكتمل — اضغط للتراجع' : 'خلصت اليوم ده') + '</button>' +
        '<div class="nav-row">' +
        (n > 1 ? '<button class="btn btn-ghost" data-go="program/day/' + (n - 1) + '">‹ السابق</button>' : '<span></span>') +
        (n < 30 ? '<button class="btn btn-ghost" data-go="program/day/' + (n + 1) + '">التالي ›</button>' : '<span></span>') +
        '</div>'
      );
  }

  function toolRoute(tool) {
    var map = {
      tasks: 'tools/tasks', journal: 'tools/journal', focus: 'tools/focus', week: 'tools/week',
      priorities: 'tools/priorities', stats: 'tools/stats', thought: 'tools/thought',
      distortions: 'learn/distortions', abc: 'tools/abc', exposure: 'tools/exposure',
      habits: 'tools/habits', sleep: 'tools/sleep', time: 'tools/time', reminders: 'tools/reminders'
    };
    return map[tool] || 'tools';
  }

  /* ================= تعلّم ================= */
  function learn() {
    var st = S();
    return header('تعلّم', 'شرح مبسّط تسمعه أو تقراه') +
      card('<div class="card-head"><h2>أكاديمية ADHD</h2><span class="pill">' + C.articles.length + ' موضوع</span></div>' +
        '<p class="muted small">أعراض البالغين، الوظائف التنفيذية، الذاكرة العاملة، التشتت، الاندفاعية، التسويف، والفرق بين العرض والتشخيص.</p>' +
        '<button class="btn btn-soft block" data-go="learn/academy">افتح الأكاديمية</button>') +
      card('<div class="card-head"><h2>مهارات DBT</h2><span class="pill">' + C.dbt.length + ' مهارة</span></div>' +
        '<p class="muted small">اليقظة الذهنية، تنظيم الانفعال، تحمّل الضيق، مهارة STOP، التنفس، والقرار الواعي.</p>' +
        '<button class="btn btn-soft block" data-go="learn/dbt">افتح المهارات</button>') +
      card('<div class="card-head"><h2>التشوهات المعرفية</h2><span class="pill">' + C.distortions.length + '</span></div>' +
        '<p class="muted small">أشكال التفكير اللي بتضخم الضيق، مع مثال لكل واحد.</p>' +
        '<button class="btn btn-soft block" data-go="learn/distortions">افتح القايمة</button>') +
      card('<div class="card-head"><h2>معمل الأفكار</h2></div>' +
        '<p class="muted small">' + esc(C.cbtIntro.body[0]) + '</p>' +
        '<button class="btn btn-soft block" data-go="learn/cbt">اقرا المقدمة</button>') +
      (st.thoughtRecords.length ? '<p class="muted small center">سجلت ' + st.thoughtRecords.length + ' فكرة لحد دلوقتي.</p>' : '');
  }

  function academy() {
    return header('أكاديمية ADHD', 'اضغط على الموضوع، وتقدر تسمعه') +
      C.articles.map(function (a) {
        return '<button class="list-row" data-go="learn/article/' + a.id + '">' +
          '<span class="row-main"><b>' + esc(a.title) + '</b><small class="muted">' + a.minutes + ' دقايق قراية</small></span>' +
          '<span class="chev">‹</span></button>';
      }).join('');
  }

  function article(parts) {
    var a = C.articles.filter(function (x) { return x.id === parts[0]; })[0];
    if (!a) return header('الموضوع مش موجود');
    var text = a.body.map(function (p) { return p.indexOf('## ') === 0 ? p.slice(3) : p; }).join('\n');
    var html = header(a.title, a.minutes + ' دقايق قراية');
    html += '<div class="tts-bar">' +
      '<button class="btn btn-soft tts-btn" data-act="tts-play" data-id="' + a.id + '"><span class="tts-label">اسمع</span></button>' +
      '<button class="btn btn-ghost" data-act="tts-replay" data-id="' + a.id + '">أعيد</button>' +
      '<button class="btn btn-ghost" data-act="tts-stop">وقف</button>' +
      '</div>';
    html += '<article class="prose" id="article-body" data-text="' + esc(text) + '">';
    a.body.forEach(function (p) {
      if (p.indexOf('## ') === 0) html += '<h3>' + esc(p.slice(3)) + '</h3>';
      else html += '<p>' + esc(p) + '</p>';
    });
    html += '</article>';
    html += '<div class="note-box">' + esc(C.disclaimer.short) + '</div>';
    return html;
  }

  function distortions() {
    return header('التشوهات المعرفية', 'أشكال تفكير بتضخم الضيق') +
      C.distortions.map(function (d) {
        return '<button class="list-row" data-go="learn/distortion/' + d.id + '">' +
          '<span class="row-main"><b>' + esc(d.name) + '</b><small class="muted">' + esc(d.desc) + '</small></span>' +
          '<span class="chev">‹</span></button>';
      }).join('');
  }

  function distortion(parts) {
    var d = C.distortions.filter(function (x) { return x.id === parts[0]; })[0];
    if (!d) return header('مش موجود');
    return header(d.name) + card('<p>' + esc(d.desc) + '</p><div class="example"><span class="block-lbl">مثال</span><p>' + esc(d.example) + '</p></div>' +
      '<button class="btn btn-primary block" data-go="tools/thought">سجل فكرة دلوقتي</button>');
  }

  function cbtIntro() {
    return header(C.cbtIntro.title) + card(C.cbtIntro.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')) +
      '<button class="btn btn-primary block" data-go="tools/thought">افتح سجل الأفكار</button>';
  }

  function dbtList() {
    return header('مهارات DBT', 'مهارات عملية للحظات الصعبة') +
      C.dbt.map(function (s) {
        return '<button class="list-row" data-go="learn/dbt/' + s.id + '">' +
          '<span class="row-main"><b>' + esc(s.title) + '</b><small class="muted">' + esc(s.intro.slice(0, 60)) + '…</small></span>' +
          '<span class="chev">‹</span></button>';
      }).join('');
  }

  function dbtDetail(parts) {
    var s = C.dbt.filter(function (x) { return x.id === parts[0]; })[0];
    if (!s) return header('مش موجود');
    var html = header(s.title);
    html += '<div class="tts-bar"><button class="btn btn-soft tts-btn" data-act="tts-play" data-id="dbt-' + s.id + '"><span class="tts-label">اسمع</span></button>' +
      '<button class="btn btn-ghost" data-act="tts-stop">وقف</button></div>';
    html += card('<p>' + esc(s.intro) + '</p>' +
      '<ol class="steps">' + s.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      (s.note ? '<p class="muted small">' + esc(s.note) + '</p>' : ''));
    if (s.practice) {
      var label = s.practice.label || 'ابدأ التمرين';
      var route = 'tools/practice/' + s.id;
      html += '<button class="btn btn-primary block" data-go="' + route + '">' + esc(label) + '</button>';
    }
    html += '<div id="dbt-text" data-text="' + esc(s.intro + '\n' + s.steps.join('\n')) + '" hidden></div>';
    return html;
  }

  /* ================= الإحصائيات ================= */
  function stats() {
    var st = S();
    var days = [], labels = [];
    for (var i = 6; i >= 0; i--) { var d = R.addDays(new Date(), -i); days.push(R.iso(d)); labels.push(R.fmtShort(R.iso(d))); }
    var focusVals = days.map(function (d) { return R.focusMinutesOn(d); });
    var taskVals = days.map(function (d) { return R.tasksDoneOn(d); });
    var totalFocus = st.focus.sessions.reduce(function (a, s) { return a + (s.min || 0); }, 0);
    var ex = st.exercises.slice(0, 6).reverse();

    var html = header('الإحصائيات', 'كل رقم هنا من اللي إنت سجلته');
    html += '<div class="stat-grid">' +
      '<div class="stat-card"><span class="stat-num">' + R.streak() + '</span><span class="stat-lbl">أيام متتابعة</span></div>' +
      '<div class="stat-card"><span class="stat-num">' + totalFocus + '<small> د</small></span><span class="stat-lbl">إجمالي التركيز</span></div>' +
      '<div class="stat-card"><span class="stat-num">' + R.programDoneCount() + '<small>/30</small></span><span class="stat-lbl">البرنامج</span></div>' +
      '</div>';

    html += card('<div class="card-head"><h2>دقايق التركيز — 7 أيام</h2></div>' +
      (totalFocus ? '<canvas class="chart" id="chart-focus"></canvas>' : emptyState('لسه مفيش جلسات تركيز مسجلة. ابدأ جلسة 5 دقايق.')));
    html += card('<div class="card-head"><h2>مهام خلصتها — 7 أيام</h2></div>' +
      (taskVals.some(function (v) { return v; }) ? '<canvas class="chart" id="chart-tasks"></canvas>' : emptyState('لسه مفيش مهام مكتملة.')));
    html += card('<div class="card-head"><h2>نتايج التمارين</h2></div>' +
      (ex.length ? '<canvas class="chart" id="chart-ex"></canvas><p class="muted small">آخر ' + ex.length + ' تمارين (نسبة الإجابات الصح).</p>' : emptyState('لسه مفيش تمارين مسجلة.')));

    html += card('<div class="card-head"><h2>سجلاتك</h2></div><ul class="plain-list">' +
      '<li><span>سجلات الأفكار</span><b>' + st.thoughtRecords.length + '</b></li>' +
      '<li><span>تحليل مواقف</span><b>' + st.abc.length + '</b></li>' +
      '<li><span>خطوات تعرض</span><b>' + st.exposures.filter(function (e) { return e.done; }).length + '</b></li>' +
      '<li><span>عادات بتتابعها</span><b>' + st.habits.length + '</b></li>' +
      '<li><span>ملاحظات</span><b>' + st.journal.length + '</b></li>' +
      '</ul>');
    return html;
  }

  window.RAK_AFTER = window.RAK_AFTER || {};
  window.RAK_AFTER['tools/stats'] = function () {
    var st = S();
    var days = [], labels = [], focusVals = [], taskVals = [];
    for (var i = 6; i >= 0; i--) {
      var d = R.addDays(new Date(), -i), k = R.iso(d);
      days.push(k); labels.push(String(d.getDate()));
      focusVals.push(R.focusMinutesOn(k)); taskVals.push(R.tasksDoneOn(k));
    }
    var f = document.getElementById('chart-focus');
    if (f) R.drawBars(f, labels, focusVals, { showValues: true });
    var t = document.getElementById('chart-tasks');
    if (t) R.drawBars(t, labels, taskVals, { color: '#3f8f7a', showValues: true });
    var e = document.getElementById('chart-ex');
    if (e) {
      var ex = st.exercises.slice(0, 6).reverse();
      R.drawBars(e, ex.map(function (x) { return (x.name || '').slice(0, 6); }),
        ex.map(function (x) { return x.total ? Math.round((x.score / x.total) * 100) : 0; }),
        { color: '#c0492b', showValues: true, minMax: 100 });
    }
  };
  window.RAK_AFTER['program'] = function () {
    var c = document.getElementById('prog-ring');
    if (c) R.drawRing(c, R.programDoneCount() / 30, Math.round(R.programDoneCount() / 30 * 100) + '%');
  };

  /* ================= الأكواد ================= */
  window.RAK_REGISTER('home', home);
  window.RAK_REGISTER('program', function (parts) {
    if (!parts.length) return program();
    if (parts[0] === 'day') return programDay(parts.slice(1));
    if (parts[0] === 'week') return program();
    return program();
  });
  window.RAK_REGISTER('learn', function (parts) {
    if (!parts.length) return learn();
    if (parts[0] === 'academy') return academy();
    if (parts[0] === 'article') return article(parts.slice(1));
    if (parts[0] === 'distortions') return distortions();
    if (parts[0] === 'distortion') return distortion(parts.slice(1));
    if (parts[0] === 'cbt') return cbtIntro();
    if (parts[0] === 'dbt') return parts[1] ? dbtDetail(parts.slice(1)) : dbtList();
    return learn();
  });
  window.RAK_STATS_FN = stats;
})();