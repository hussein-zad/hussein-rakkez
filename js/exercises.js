/* رَكِّز — التمارين التفاعلية */
(function () {
  'use strict';
  var R = window.RAK, esc = R.esc, S = R.getState;
  var header = window.RAK_UI.header, card = window.RAK_UI.card;

  var LIST = [
    {
      id: 'attention', title: 'الانتباه الانتقائي', tag: 'انتباه',
      why: 'بتدرب قدرتك تلاقي هدف وسط حاجات شبهه.',
      instructions: ['هيظهرلك شبكة حروف.', 'فيه حرف مطلوب هيقولك عليه فوق.', 'دوس على كل الحروف دي بس.', 'عندك 40 ثانية. الدوس الغلط بيتخصم.']
    },
    {
      id: 'memory', title: 'الذاكرة العاملة', tag: 'ذاكرة',
      why: 'بتدرب حملك العقلي على تذكر معلومات قصيرة.',
      instructions: ['هيظهرلك أرقام واحد ورا التاني.', 'افتكرهم بالترتيب.', 'اكتبهم في الخانة بنفس الترتيب.', 'كل مستوى بيطول رقم.']
    },
    {
      id: 'flexibility', title: 'المرونة المعرفية', tag: 'مرونة',
      why: 'بتدرب التنقل بين قاعدتين من غير ما تتلخبط.',
      instructions: ['هيظهرلك رقم بلون.', 'القاعدة بتتغير بين «فردي/زوجي» و«اللون».', 'اقرا القاعدة في كل مرة قبل ما تجاوب.', '20 محاولة.']
    },
    {
      id: 'inhibition', title: 'مقاومة التشتت', tag: 'كف الاستجابة',
      why: 'بتدرب إنك تمسك نفسك عن الاستجابة السريعة.',
      instructions: ['هيظهرلك شكل في النص.', 'دوس «اضغط» لو الشكل دايرة خضرا.', 'متدوسش خالص لو الشكل مربع أحمر.', '20 محاولة. الدوس في المربع الأحمر غلط.']
    },
    {
      id: 'planning', title: 'التخطيط والترتيب', tag: 'تخطيط',
      why: 'بتدرب ترتيب خطوات مهمة قبل ما تبدأ.',
      instructions: ['هيظهرلك خطوات مبعترة لمهمة.', 'دوس عليها بالترتيب الصح.', 'الترتيب الغلط بيتعلم أحمر.', 'تقدر تعيد التمرين.']
    }
  ];
  window.EXERCISE_LIST = LIST;

  function meta(id) { return LIST.filter(function (x) { return x.id === id; })[0]; }

  function hub() {
    var st = S();
    var html = header('تمارين تفاعلية', 'تمارين قصيرة للتدريب، مش اختبار تشخيصي');
    html += LIST.map(function (ex) {
      var runs = st.exercises.filter(function (e) { return e.id === ex.id; });
      var best = runs.length ? Math.max.apply(null, runs.map(function (r) { return r.total ? Math.round(r.score / r.total * 100) : 0; })) : null;
      return '<button class="list-row" data-go="tools/exercise/' + ex.id + '">' +
        '<span class="row-main"><b>' + esc(ex.title) + '</b><small class="muted">' + esc(ex.why) + '</small></span>' +
        '<span class="pill">' + (best != null ? best + '%' : 'جديد') + '</span></button>';
    }).join('');
    html += '<div class="note-box">النتايج بتتأثر بالنوم والتعب والمكان. التمرين للتدريب والمتابعة، ومش بيقول إن عندك اضطراب أو لأ.</div>';
    return html;
  }

  function run(id) {
    var ex = meta(id);
    if (!ex) return header('التمرين مش موجود');
    return header(ex.title, ex.tag) +
      card('<ul class="steps">' + ex.instructions.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' +
        '<button class="btn btn-primary block" data-ex-act="begin" data-ex="' + id + '">ابدأ التمرين</button>') +
      '<div id="ex-stage"></div>';
  }

  /* ---------- محرّك مشترك ---------- */
  var current = null;

  function stage() { return document.getElementById('ex-stage'); }

  function finish(id, score, total, note) {
    var st = S();
    var ex = meta(id);
    st.exercises.unshift({ id: id, name: ex.title, ts: Date.now(), score: score, total: total, note: note });
    st.exercises = st.exercises.slice(0, 200);
    R.achievement('خلصت تمرين ' + ex.title + ' — ' + score + ' من ' + total);
    R.saveNow();
    var pct = total ? Math.round(score / total * 100) : 0;
    var fb = feedback(pct);
    stage().innerHTML = '<div class="card result-card">' +
      '<h2>نتيجتك</h2>' +
      '<p class="big-score">' + score + ' / ' + total + '</p>' +
      '<p class="muted small">' + esc(note || '') + '</p>' +
      '<p>' + esc(fb) + '</p>' +
      '<button class="btn btn-soft block" data-ex-act="begin" data-ex="' + id + '">أعد التمرين</button>' +
      '<button class="btn btn-ghost block" data-go="tools/exercises">كل التمارين</button></div>';
  }
  function feedback(pct) {
    if (pct >= 85) return 'أداء عالي في الجلسة دي. لو حسيت إنه سهل، جرّب تمرين تاني أو زوّد الصعوبة.';
    if (pct >= 60) return 'أداء متوسط. ده طبيعي، والأهم إنك تلاحظ الفرق لما تكون مرتاح.';
    return 'النتيجة قليلة في الجلسة دي. غالبًا التعب أو التشتت بيفرق. جرّب تاني وإنت مرتاح، ومتقيسش نفسك بالنتيجة دي.';
  }

  /* ---------- 1. الانتباه الانتقائي ---------- */
  function beginAttention() {
    var letters = ['ب', 'ت', 'ث', 'ن', 'ي', 'س', 'ش'];
    var target = letters[Math.floor(Math.random() * letters.length)];
    var cells = [];
    for (var i = 0; i < 48; i++) cells.push({ ch: letters[Math.floor(Math.random() * letters.length)], hit: false });
    var targets = 10, placed = 0;
    while (placed < targets) {
      var idx = Math.floor(Math.random() * cells.length);
      if (cells[idx].ch !== target) { cells[idx].ch = target; cells[idx].isTarget = true; placed++; }
    }
    var picked = {};
    var left = 40;
    stage().innerHTML = '<div class="card tight"><div class="card-head"><h3>دوس على حرف «' + target + '»</h3><span class="pill" id="att-timer">40</span></div>' +
      '<div class="grid-ex" id="att-grid">' + cells.map(function (c, i) {
        return '<button class="ex-cell" data-ex-act="att-tap" data-i="' + i + '">' + c.ch + '</button>';
      }).join('') + '</div>' +
      '<button class="btn btn-soft block" data-ex-act="att-finish">خلصت</button></div>';
    var timer = setInterval(function () {
      left--;
      var el = document.getElementById('att-timer');
      if (el) el.textContent = left;
      if (left <= 0) { clearInterval(timer); endAttention(); }
    }, 1000);
    current = { timer: timer, cells: cells, picked: picked, target: target };

    stage().addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ex-act="att-tap"]');
      if (!b || !current) return;
      var i = +b.getAttribute('data-i');
      current.picked[i] = !current.picked[i];
      b.classList.toggle('sel', current.picked[i]);
    });

    function endAttention() {
      if (!current) return;
      clearInterval(current.timer);
      var correct = 0, wrong = 0, missed = 0;
      current.cells.forEach(function (c, i) {
        var p = !!current.picked[i];
        if (c.isTarget && p) correct++;
        else if (c.isTarget && !p) missed++;
        else if (!c.isTarget && p) wrong++;
      });
      var score = Math.max(0, correct - wrong);
      current = null;
      finish('attention', score, targets, 'صح ' + correct + ' · غلط ' + wrong + ' · فاتك ' + missed);
    }
    window.__attEnd = endAttention;
  }

  /* ---------- 2. الذاكرة العاملة ---------- */
  function beginMemory() {
    var span = 3, maxSpan = 0;
    var root = stage();
    function round() {
      var seq = [];
      for (var i = 0; i < span; i++) seq.push(Math.floor(Math.random() * 10));
      root.innerHTML = '<div class="card tight center"><p class="muted small">المستوى ' + span + ' أرقام</p>' +
        '<p class="big-seq" id="mem-seq">•</p><p class="muted small">استعد...</p></div>';
      var i = 0;
      var show = setInterval(function () {
        var el = document.getElementById('mem-seq');
        if (i < seq.length) { el.textContent = seq[i]; i++; }
        else {
          clearInterval(show);
          el.textContent = '؟';
          root.querySelector('.card').insertAdjacentHTML('beforeend',
            '<div class="add-row"><input id="mem-input" class="input" type="text" inputmode="numeric" placeholder="اكتب الأرقام بالترتيب"><button class="btn btn-primary btn-sm" data-ex-act="mem-submit">تأكيد</button></div>');
          window.__memSeq = seq;
        }
      }, 1100);
    }
    function submit() {
      var inp = document.getElementById('mem-input');
      if (!inp) return;
      var val = inp.value.replace(/\D/g, '');
      var seq = window.__memSeq || [];
      if (val === seq.join('')) {
        maxSpan = span;
        span++;
        if (span > 9) return done();
        R.toast('صح! نكبر المستوى.');
        setTimeout(round, 400);
      } else {
        return done();
      }
    }
    function done() {
      var score = maxSpan, total = 9;
      current = null;
      finish('memory', score, total, 'أطول تسلسل افتكرته صح: ' + (maxSpan || 0) + ' أرقام');
    }
    current = { mem: true };
    round();
    window.__memSubmit = submit;
  }

  /* ---------- 3. المرونة المعرفية ---------- */
  function beginFlex() {
    var trials = 20, i = 0, correct = 0;
    var root = stage();
    function next() {
      if (i >= trials) return finish('flexibility', correct, trials, 'جبت ' + correct + ' من ' + trials + ' صح');
      var n = 1 + Math.floor(Math.random() * 9);
      var blue = Math.random() < 0.5;
      var rule = (i % 2 === 0) ? 'parity' : 'color';
      var q = rule === 'parity' ? 'الرقم فردي؟' : 'اللون أزرق؟';
      var answer = rule === 'parity' ? (n % 2 === 1) : blue;
      root.innerHTML = '<div class="card tight center"><p class="muted small">محاولة ' + (i + 1) + ' من ' + trials + '</p>' +
        '<p class="flex-num" style="color:' + (blue ? '#2f6ea8' : '#c0492b') + '">' + n + '</p>' +
        '<p class="flex-q">' + q + '</p>' +
        '<div class="row-btns"><button class="btn btn-primary" data-ex-act="flex-ans" data-v="1">أيوه</button>' +
        '<button class="btn btn-ghost" data-ex-act="flex-ans" data-v="0">لأ</button></div>' +
        '<p class="muted small" id="flex-fb"></p></div>';
      current = { answer: answer };
      window.__flexAns = function (v) {
        var ok = (v === '1') === current.answer;
        if (ok) correct++;
        var fb = document.getElementById('flex-fb');
        if (fb) { fb.textContent = ok ? 'صح' : 'غلط — الصح كان ' + (current.answer ? 'أيوه' : 'لأ'); fb.className = ok ? 'ok small' : 'bad small'; }
        i++;
        setTimeout(next, 450);
      };
    }
    current = {};
    next();
  }

  /* ---------- 4. مقاومة التشتت (Go/No-Go) ---------- */
  function beginInhibition() {
    var trials = 20, i = 0, hits = 0, falseAlarms = 0, missed = 0;
    var root = stage();
    var answered = false;
    function next() {
      if (i >= trials) {
        var score = hits;
        return finish('inhibition', score, Math.max(1, hits + falseAlarms + missed),
          'استجابات صح ' + hits + ' · دوس في الممنوع ' + falseAlarms + ' · فاتك ' + missed);
      }
      var go = Math.random() < 0.6;
      answered = false;
      root.innerHTML = '<div class="card tight center"><p class="muted small">محاولة ' + (i + 1) + ' من ' + trials + '</p>' +
        '<div class="go-shape ' + (go ? 'go' : 'nogo') + '"></div>' +
        '<p class="muted small">' + (go ? 'دايرة خضرا — دوس' : 'مربع أحمر — متدوسش') + '</p>' +
        '<button class="btn btn-primary block" data-ex-act="inh-press">اضغط</button></div>';
      var to = setTimeout(function () {
        if (!answered) { if (go) missed++; i++; next(); }
      }, 1500);
      window.__inhPress = function () {
        if (answered) return;
        answered = true;
        clearTimeout(to);
        if (go) hits++; else falseAlarms++;
        i++;
        next();
      };
    }
    next();
  }

  /* ---------- 5. التخطيط ---------- */
  var PLANS = [
    { title: 'تخرج من البيت الصبح', steps: ['أصحى من المنبه', 'أغسل وشي وألبس', 'أراجع قايمة اليوم', 'آخد المفاتيح والمحفظة', 'أخرج وأقفل الباب'] },
    { title: 'تجهز تقرير شغل', steps: ['أفتح الملف وأقرا المطلوب', 'أكتب العناوين الرئيسية', 'أكتب المسودة', 'أراجع وأصحح', 'أبعت التقرير'] },
    { title: 'تبدأ جلسة تركيز', steps: ['أحدد المهمة الواحدة', 'أشيل التليفون من الطاولة', 'أظبط المؤقت', 'أشتغل لحد ما المؤقت يخلص', 'أسجل اللي خلصته'] }
  ];
  function beginPlanning() {
    var plan = PLANS[Math.floor(Math.random() * PLANS.length)];
    var order = plan.steps.map(function (s, i) { return i; });
    var shuffled = order.slice().sort(function () { return Math.random() - 0.5; });
    var picked = [];
    var root = stage();
    function draw() {
      root.innerHTML = '<div class="card tight"><h3>' + esc(plan.title) + '</h3>' +
        '<p class="muted small">دوس على الخطوات بالترتيب الصح.</p>' +
        '<div class="plan-steps">' + shuffled.map(function (idx) {
          var pos = picked.indexOf(idx);
          var cls = pos === -1 ? '' : (pos === idx ? 'ok' : 'bad');
          return '<button class="plan-step ' + cls + '" data-ex-act="plan-pick" data-i="' + idx + '"' + (pos !== -1 ? ' disabled' : '') + '>' +
            (pos !== -1 ? (pos + 1) + '. ' : '') + esc(plan.steps[idx]) + '</button>';
        }).join('') + '</div>' +
        '<button class="btn btn-soft block" data-ex-act="plan-done">تأكيد الترتيب</button></div>';
    }
    draw();
    window.__planPick = function (i) {
      if (picked.indexOf(i) !== -1) return;
      picked.push(+i);
      if (picked.length === plan.steps.length) return;
      draw();
    };
    window.__planDone = function () {
      var correct = picked.filter(function (v, k) { return v === k; }).length;
      finish('planning', correct, plan.steps.length, 'ترتيبك: ' + picked.length + ' خطوة');
    };
  }

  window.RAK_EXERCISES_HUB = hub;
  window.RAK_EXERCISE_RUN = run;

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ex-act]');
    if (!b) return;
    var act = b.getAttribute('data-ex-act');
    if (act === 'begin') {
      var id = b.getAttribute('data-ex');
      if (id === 'attention') beginAttention();
      else if (id === 'memory') beginMemory();
      else if (id === 'flexibility') beginFlex();
      else if (id === 'inhibition') beginInhibition();
      else if (id === 'planning') beginPlanning();
      return;
    }
    if (act === 'att-finish' && window.__attEnd) return window.__attEnd();
    if (act === 'mem-submit' && window.__memSubmit) return window.__memSubmit();
    if (act === 'flex-ans' && window.__flexAns) return window.__flexAns(b.getAttribute('data-v'));
    if (act === 'inh-press' && window.__inhPress) return window.__inhPress();
    if (act === 'plan-pick' && window.__planPick) return window.__planPick(b.getAttribute('data-i'));
    if (act === 'plan-done' && window.__planDone) return window.__planDone();
  });
})();
