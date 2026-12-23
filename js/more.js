/* رَكِّز — المزيد: عن التطبيق، الإعدادات، الخصوصية، المساعدة */
(function () {
  'use strict';
  var R = window.RAK, C = window.CONTENT;
  var esc = R.esc, S = R.getState;
  var header = window.RAK_UI.header, card = window.RAK_UI.card;

  function moreHub() {
    return header('المزيد') +
      '<div class="tool-grid two">' +
      '<button class="tool-card" data-go="more/about"><span class="tool-ico">ℹ</span><span class="tool-t">عن التطبيق</span><span class="tool-d">الإعداد والإشراف</span></button>' +
      '<button class="tool-card" data-go="more/settings"><span class="tool-ico">⚙</span><span class="tool-t">الإعدادات</span><span class="tool-d">الشعار والصوت</span></button>' +
      '<button class="tool-card" data-go="more/privacy"><span class="tool-ico">🔒</span><span class="tool-t">الخصوصية</span><span class="tool-d">بياناتك ومسحها</span></button>' +
      '<button class="tool-card" data-go="more/help"><span class="tool-ico">!</span><span class="tool-t">لو حسّيت بخطر</span><span class="tool-d">مساعدة فورية</span></button>' +
      '<button class="tool-card" data-go="more/sources"><span class="tool-ico">▤</span><span class="tool-t">المحتوى مبني على إيه</span><span class="tool-d">المراجع المنهجية</span></button>' +
      '<button class="tool-card" data-go="more/disclaimer"><span class="tool-ico">§</span><span class="tool-t">تنبيه مهم</span><span class="tool-d">حدود التطبيق</span></button>' +
      '</div>';
  }

  function about() {
    return header('عن التطبيق') +
      card('<div class="logo-box"><img class="brand-logo big" src="' + R.logoSource() + '" alt="شعار مركز الكلمة"></div>' +
        C.about.credits.map(function (c) {
          return '<div class="credit"><span class="credit-l">' + esc(c.label) + '</span><span class="credit-v">' + esc(c.value) + '</span></div>';
        }).join('') +
        '<p class="muted small center">الإصدار ' + esc(C.about.version) + '</p>') +
      card(C.about.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')) +
      '<div class="note-box">' + esc(C.disclaimer.short) + '</div>' +
      '<button class="btn btn-soft block" data-go="more/disclaimer">اقرا التنبيه الكامل</button>';
  }

  function settings() {
    var st = S();
    var tts = R.ttsStatus();
    var ttsMsg = tts === 'ok' ? 'الصوت العربي متاح على الجهاز.'
      : tts === 'no_ar' ? 'مفيش صوت عربي على الجهاز. تقدر تنزّله من إعدادات النظام ← اللغة والإدخال ← تحويل النص لكلام.'
        : tts === 'browser' ? 'الصوت بيشتغل في التطبيق على التليفون.' : 'خدمة الكلام مش متاحة دلوقتي.';
    return header('الإعدادات') +
      card('<div class="card-head"><h2>شعار المركز</h2></div>' +
        '<div class="logo-box small-box"><img class="brand-logo" src="' + R.logoSource() + '" alt="الشعار الحالي"></div>' +
        '<p class="muted small">' + (st.settings.customLogo ? 'الشعار الحالي من صورتك.' : 'الشعار الحالي هو شعار المركز الأساسي.') + '</p>' +
        '<button class="btn btn-soft block" data-act="logo-pick">اختار صورة من الجهاز</button>' +
        '<button class="btn btn-ghost block" data-act="logo-remove">رجّع شعار المركز</button>') +
      card('<div class="card-head"><h2>الصوت</h2></div>' +
        '<p class="muted small">' + esc(ttsMsg) + '</p>' +
        '<div class="slider-row"><span class="small">سرعة القراية</span><input id="tts-rate" type="range" min="0.6" max="1.4" step="0.1" value="' + (st.settings.ttsRate || 1) + '"><span class="val" id="tts-rate-val">' + (st.settings.ttsRate || 1).toFixed(1) + '</span></div>' +
        '<button class="btn btn-soft block" data-act="tts-test">جرّب الصوت</button>') +
      card('<div class="card-head"><h2>البيانات</h2></div>' +
        '<p class="muted small">كل حاجة متخزنة على التليفون بس.</p>' +
        '<button class="btn btn-ghost block" data-go="more/privacy">الخصوصية ومسح البيانات</button>') +
      card('<div class="card-head"><h2>التنبيهات</h2></div>' +
        '<p class="muted small">' + (R.bridge && R.bridge.hasNotifPermission && R.bridge.hasNotifPermission() ? 'الإشعارات مسموحة.' : 'الإشعارات مش مسموحة. لازم تسمح بيها عشان التذكيرات توصلك.') + '</p>' +
        '<button class="btn btn-soft block" data-act="notif-perm">اسمح بالإشعارات</button>');
  }

  function privacy() {
    return header(C.privacy.title) +
      card('<ul class="steps">' + C.privacy.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>') +
      card('<div class="card-head"><h2>' + esc(C.privacy.deleteTitle) + '</h2></div>' +
        '<p class="muted small">' + esc(C.privacy.deleteWarn) + '</p>' +
        '<button class="btn btn-danger block" data-act="delete-all">امسح كل البيانات</button>');
  }

  function help() {
    return header(C.crisis.title) +
      card('<p>' + esc(C.crisis.intro) + '</p>' +
        '<ol class="steps strong-steps">' + C.crisis.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
        '<p class="muted small">' + esc(C.crisis.localNote) + '</p>', 'warn-card') +
      card('<p>' + esc(C.crisis.after) + '</p>') +
      card('<div class="card-head"><h2>لو مش حالة طارئة</h2></div><p class="muted small">لو الضيق مستمر ومأثر على يومك، احجز مع أخصائي نفسي أو طبيب نفسي. التطبيق مش بديل عن التقييم أو العلاج.</p>');
  }

  function sources() {
    return header(C.sources.title) + card(C.sources.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''));
  }

  function disclaimer() {
    return header(C.disclaimer.title) + card(C.disclaimer.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')) +
      '<button class="btn btn-primary block" data-go="home">تمام، فهمت</button>';
  }

  /* ---------- شاشة البداية ---------- */
  window.RAK_ONBOARD = function () {
    var st = S();
    if (st.onboarded) return;
    var root = document.getElementById('onboard');
    root.innerHTML = '<div class="onboard-card">' +
      '<img class="brand-logo big" src="img/logo.png" alt="شعار مركز الكلمة">' +
      '<h1>رَكِّز</h1>' +
      '<p class="muted">مساحة تدريبية للتركيز وتنظيم الذات</p>' +
      '<div class="onboard-text">' +
      C.disclaimer.body.slice(0, 3).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '</div>' +
      '<button class="btn btn-primary block" data-act="onboard-ok">فهمت، ابدأ</button>' +
      '</div>';
    root.classList.add('open');
  };

  window.RAK_REGISTER('more', function (parts) {
    var p = parts[0];
    if (!p) return moreHub();
    if (p === 'about') return about();
    if (p === 'settings') return settings();
    if (p === 'privacy') return privacy();
    if (p === 'help') return help();
    if (p === 'sources') return sources();
    if (p === 'disclaimer') return disclaimer();
    return moreHub();
  });
})();
