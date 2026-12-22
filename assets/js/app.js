/* 내 비밀 서랍: 화면 전환, 상호작용, 움직임.
   답은 sessionStorage(이 탭 안)에만 두고 어디로도 보내지 않습니다.

   이야기 순서 (괄호는 상단 진행 표시의 단계)
   hook      (비밀)   봉투: 휴대폰으로 보내는 것은 자물쇠가 달린 택배 상자에 담겨서 간다
   gil       (비밀)   배달길: 편지는 나른 회사의 서랍에도 남는다 → 이번에는 내가 맡는 쪽
   pyeonji   (비밀)   우리 회사에 도착한 편지 3통의 비밀 유통기한을 고른다
   jamulsoe  (자물쇠) 복사본 선반: 자물쇠에도 수명이 있다 → 교체 공사는 하루에 끝나지 않는다
   gyeongbo  (자물쇠) 훈련 경보: 공사가 늦어지면 관리자 출입증이 베껴지고, 침입자가 서랍을 잠그거나 비운다
   jeomgeom  (점검)   우리 회사 서랍 점검 (질문 5개)
   card      (점검)   서랍과 우리 회사 서랍 카드
   gongsa    (교체)   편지를 맡은 곳들이 자물쇠를 바꾸는 중 → 우리 회사

   움직임의 원칙
   - 끝 상태는 CSS 클래스가 정합니다. 움직임은 그 상태로 "들어오는" 과정만 그립니다.
   - 그래서 움직임을 끈 기기에서도 같은 결과가 보입니다. */
(function () {
  'use strict';
  var S = window.SEORAP, C = S.config, T = S.content, I = S.illust;
  var root = document.documentElement, body = document.body;
  var $stage = document.getElementById('stage');
  var $toast = document.getElementById('toast');
  var $road = document.getElementById('road');
  var $lock = document.getElementById('roadlock');
  var $fill = document.getElementById('roadfill');
  var $theme = document.querySelector('meta[name="theme-color"]');
  var N = T.quiz.questions.length;
  var LETTERS = T.letters.length;
  var ROAD_BEATS = T.road.beats.length;
  var BEATS = T.shelf.beats.length;
  var ALARM_BEATS = T.alarm.beats.length;
  var KEY = 'seorap.answers';
  var MOTION_KEY = 'seorap.motion';

  /* 움직임 설정. 기기의 '동작 줄이기'를 기본값으로 따릅니다.
     방문자가 바닥글 버튼이나 주소의 ?motion=on|off 로 고르면 그 선택을 이 브라우저에 기억합니다. */
  (function () {
    var m = new URLSearchParams(location.search).get('motion');
    if (m === 'on' || m === 'off') { try { localStorage.setItem(MOTION_KEY, m); } catch (e) {} }
    else { try { m = localStorage.getItem(MOTION_KEY); } catch (e) { m = null; } }
    if (m !== 'on' && m !== 'off') {
      m = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on';
    }
    root.setAttribute('data-motion', m);
  })();
  function still() { return root.getAttribute('data-motion') === 'off'; }

  var sharedCard = (function () {
    var q = new URLSearchParams(location.search).get('card');
    var id = q || root.getAttribute('data-card');
    return T.personas[id] ? id : null;
  })();

  var store = {
    get: function () {
      try {
        var v = JSON.parse(sessionStorage.getItem(KEY));
        return Array.isArray(v) && v.length === N ? v : null;
      } catch (e) { return null; }
    },
    set: function (v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} },
    clear: function () { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  };

  var state = {
    answers: store.get() || [],
    qi: 0,
    hookOpen: false,
    roadBeat: 1,  // 배달길 장면의 단계
    opened: {},   // 연 편지 번호
    guesses: {},  // 편지 번호 → 고른 비밀 유통기한
    beat: 1,      // 선반 장면의 단계
    alarmBeat: 1, // 훈련 경보 장면의 단계
    tried: {},    // 훈련 경보에서 눌러 본 서랍 번호
    guest: false, // "저는 맡기는 쪽이에요"를 고른 방문자
    lot: null,
    first: true,
    busy: false,
    route: null
  };
  if (state.answers.length === N) state.qi = N - 1;

  /* ---------- 도우미 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function say(lines) {
    return '<p class="say">' + lines.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</p>';
  }
  function more(textValue) {
    return '<details class="more"><summary>' + esc(T.moreLabel) + '</summary><p>' + esc(textValue) + '</p></details>';
  }
  function termOf(id) {
    for (var i = 0; i < T.terms.length; i++) if (T.terms[i].id === id) return T.terms[i];
    return T.terms[0];
  }
  function termIndex(id) {
    for (var i = 0; i < T.terms.length; i++) if (T.terms[i].id === id) return i;
    return 0;
  }
  function complete() {
    if (state.answers.length !== N) return false;
    for (var i = 0; i < N; i++) if (typeof state.answers[i] !== 'boolean') return false;
    return true;
  }
  /* 서랍 유형 판정. 등급이 아니라 먼저 할 일을 가릅니다.
     질문 순서: 0 인증번호·알림, 1 계약·거래 기록, 2 신분증·주민등록번호, 3 자물쇠 목록, 4 교체 담당자.
     오래 가는 비밀(1, 2)이 없으면 하루 서랍.
     오래 가는 비밀이 있고 목록(3)과 담당자(4)가 모두 있으면 정리 서랍, 하나라도 없으면 묵은 서랍. */
  function persona(a) {
    if (!a[1] && !a[2]) return 'light';
    return a[3] && a[4] ? 'sorted' : 'aged';
  }
  function drawerItems(a) {
    var out = {};
    T.terms.forEach(function (d) { out[d.id] = []; });
    T.quiz.questions.forEach(function (q, i) { if (q.drawer && a[i] === true) out[q.drawer].push(q.item); });
    return out;
  }
  function baseUrl() {
    var b = C.siteUrl || new URL('.', document.baseURI.split('#')[0].split('?')[0]).href;
    return b.replace(/\/?$/, '/');
  }
  function shareUrl(id) { return baseUrl() + 'c/' + id + '/'; }
  function shareText(id) {
    var p = T.personas[id];
    return T.result.shareLead + ' 「' + p.pre + ' ' + p.name + '」이에요. ' + T.result.compare;
  }
  function cardAlt(id) {
    var p = T.personas[id];
    return T.result.cardTitle + ': ' + p.pre + ' ' + p.name + '. ' + p.desc + ' ' + T.result.firstLabel + ': ' + p.first + '. ' + T.fixedLine;
  }

  var toastTimer;
  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $toast.classList.remove('is-on'); }, 2200);
  }

  function copy(textValue) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(textValue).then(function () { return true; }, function () { return legacyCopy(textValue); });
    }
    return Promise.resolve(legacyCopy(textValue));
  }
  function legacyCopy(textValue) {
    try {
      var ta = document.createElement('textarea');
      ta.value = textValue;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function copyOrPrompt(url) {
    return copy(url).then(function (ok) {
      if (ok) toast(T.toast.copied);
      else window.prompt('아래 주소를 복사해 주세요.', url);
    });
  }

  /* 계측: 답과 유형은 보내지 않고, 단계 이벤트 이름만 내보냅니다. */
  function track(name, props) {
    try {
      var data = { event: 'seorap_' + name };
      if (props) Object.keys(props).forEach(function (k) { data[k] = props[k]; });
      if (Array.isArray(window.dataLayer)) window.dataLayer.push(data);
      if (typeof window.plausible === 'function') window.plausible(name, props ? { props: props } : undefined);
      if (C.debug && window.console) console.log('[track]', name, props || '');
      document.dispatchEvent(new CustomEvent('seorap:track', { detail: { name: name, props: props || null } }));
    } catch (e) {}
  }

  /* ---------- 움직임 도우미 ---------- */
  function anim(el, frames, opts) {
    if (!el || still() || !el.animate) return null;
    try { return el.animate(frames, opts); } catch (e) { return null; }
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  /* CSS 움직임을 처음부터 다시 틉니다. */
  function replay(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  /* ---------- 상단 진행 표시: 비밀 → 자물쇠 → 점검 → 교체 ----------
     자물쇠 표시가 단계를 따라 움직이고, 마지막 단계에서 새 자물쇠(노랑)로 바뀝니다.
     time은 장면별 배경색 이름입니다. */
  var THEME = { morning: '#CFE6FF', road: '#D9E4FF', day1: '#FFF0B3', day2: '#CDF2DF', day3: '#FFD9C7', sunset: '#F6C9D8', dusk: '#DDD4FF', alarm: '#5A1230', night: '#17153F' };
  var STOPS = [20, 60, 100, 140]; // 4단계 점의 가로 위치(px)
  function stepOf(r) {
    if (r.name === 'gil') return { time: 'road', x: STOPS[0] + 6, i: 0 };
    if (r.name === 'pyeonji') return { time: 'day' + r.n, x: STOPS[0] + 6 + r.n * 7, i: 0 };
    if (r.name === 'jamulsoe') return { time: 'sunset', x: STOPS[1], i: 1 };
    /* 경보가 울리는 2, 3단계에서만 화면이 붉어집니다. */
    if (r.name === 'gyeongbo') return { time: alarmOn(state.alarmBeat) ? 'alarm' : 'dusk', x: STOPS[1] + 16, i: 1 };
    if (r.name === 'jeomgeom') return { time: 'dusk', x: STOPS[2], i: 2 };
    if (r.name === 'card') return { time: 'dusk', x: STOPS[2] + 14, i: 2 };
    if (r.name === 'gongsa') return { time: 'night', x: STOPS[3], i: 3 };
    if (r.name === 'shared') return { time: 'dusk', x: STOPS[0], i: 0 };
    return { time: 'morning', x: STOPS[0], i: 0 };
  }
  function alarmOn(b) { return b === 2 || b === 3; }
  function setStep(t) {
    $lock.style.transform = 'translateX(' + (t.x - 12) + 'px)';
    $fill.style.width = (t.x - STOPS[0]) + 'px';
    $road.setAttribute('aria-label', T.stepsLabel + ' 중 ' + (t.i + 1) + '단계, ' + T.steps[t.i]);
    if ($road.getAttribute('data-now') !== String(t.i)) {
      $road.setAttribute('data-now', t.i);
      if (!state.first) replay($lock, 'is-pop');
    }
    body.setAttribute('data-time', t.time);
    if ($theme) $theme.setAttribute('content', THEME[t.time]);
  }

  /* ---------- 경로 ---------- */
  var ORDER = ['shared', 'hook', 'gil', 'pyeonji', 'jamulsoe', 'gyeongbo', 'jeomgeom', 'card', 'gongsa'];
  function rank(r) { return ORDER.indexOf(r.name) * 10 + (r.n || 0); }
  function parse() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var name = parts[0];
    if (!name) return sharedCard ? { name: 'shared' } : { name: 'hook' };
    if (name === 'gil') return { name: 'gil' };
    if (name === 'pyeonji') {
      var n = Math.min(Math.max(parseInt(parts[1], 10) || 1, 1), LETTERS);
      return { name: 'pyeonji', n: n };
    }
    if (name === 'jamulsoe') return { name: 'jamulsoe' };
    if (name === 'gyeongbo') return { name: 'gyeongbo' };
    if (name === 'jeomgeom') return { name: 'jeomgeom' };
    if (name === 'card') return complete() ? { name: 'card' } : { name: 'jeomgeom' };
    if (name === 'gongsa') return { name: 'gongsa' };
    return { name: 'hook' };
  }
  function go(path) {
    var h = '#/' + path;
    if (location.hash === h) render();
    else location.hash = h;
  }

  /* ---------- 화면 조각 ---------- */
  function chest(full) {
    var items = drawerItems(state.answers);
    return (
      '<ol class="chest' + (full ? ' chest--full' : '') + '" aria-label="' + esc(T.termLabel) + '별 우리 회사 서랍">' +
      T.terms.map(function (d) {
        var its = items[d.id];
        return (
          '<li class="drawer drawer--' + d.id + '" data-drawer="' + d.id + '">' +
          '<span class="drawer__label">' + esc(d.label) + '</span>' +
          (full ? '<span class="drawer__hint">' + esc(d.hint) + '</span>' : '') +
          '<span class="drawer__items">' +
          its.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') +
          (full && !its.length ? '<span class="drawer__empty">' + esc(T.drawerEmpty) + '</span>' : '') +
          '</span><i class="drawer__knob" aria-hidden="true"></i></li>'
        );
      }).join('') +
      '</ol>'
    );
  }

  /* 교체 준비 2칸: 자물쇠 목록, 교체 담당자 */
  function readyRow() {
    var q = T.quiz;
    return (
      '<ul class="ready" aria-label="' + esc(q.readyLabel) + '">' +
      q.questions.map(function (x, i) {
        if (!x.ready) return '';
        var a = state.answers[i];
        var cls = a === true ? ' is-yes' : a === false ? ' is-no' : '';
        return (
          '<li class="ready__it' + cls + '" data-ready="' + x.ready + '"><i aria-hidden="true"></i>' + esc(x.item) +
          '<span class="ready__none">' + (a === false ? ' ' + esc(q.readyNone) : '') + '</span></li>'
        );
      }).join('') +
      '</ul>'
    );
  }

  function cardFigure(id) {
    return (
      '<figure class="cardfig">' +
      '<img class="cardimg" data-card-img="' + id + '" alt="' + esc(cardAlt(id)) + '" width="1080" height="1350" style="background:' + T.personas[id].bg + '">' +
      '</figure>'
    );
  }

  function verdict(n) {
    var p = T.letters[n - 1], t = termOf(p.term);
    var same = state.guesses[n] === p.term;
    return (
      '<p class="verdict"><span class="verdict__k">' + esc(T.termLabel) + '</span><b class="verdict__v">' + esc(t.label) + '</b>' +
      (same ? '<i class="verdict__same">' + esc(T.letterSame) + '</i>' : '') + '</p>'
    );
  }

  /* 장면 맨 위 줄: 이전 버튼과 순번. 첫 화면과 공유 착지에는 넣지 않습니다. */
  function topRow(count) {
    return (
      '<div class="scenetop">' +
      '<button type="button" class="back" data-act="back" aria-label="' + esc(T.backHint) + '">' +
      '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M8 1.5L3 6l5 4.5"/></svg>' + esc(T.backLabel) + '</button>' +
      (count || '') + '</div>'
    );
  }

  function roadBeatHtml(b) {
    var x = T.road.beats[b - 1], last = b === ROAD_BEATS;
    return (
      say(x.say) + (x.more ? more(x.more) : '') +
      (last
        ? '<button type="button" class="btn" data-act="go" data-to="pyeonji/1">' + esc(x.next) + '</button>' +
          '<button type="button" class="link" data-act="guest">' + esc(x.guest) + '</button>'
        : '<button type="button" class="btn" data-act="nextRoad">' + esc(x.next) + '</button>')
    );
  }

  function beatHtml(b) {
    var x = T.shelf.beats[b - 1], last = b === BEATS;
    var lines = state.guest && x.sayGuest ? x.sayGuest : x.say;
    var btn = last
      ? '<button type="button" class="btn" data-act="go" data-to="gyeongbo">' + esc(x.next) + '</button>'
      : '<button type="button" class="btn" data-act="nextBeat">' + esc(x.next) + '</button>';
    return say(lines) + (x.more ? more(x.more) : '') + btn;
  }

  /* 훈련 경보의 단계. 3단계는 서랍을 눌러 본 뒤에 두 문장이 나옵니다. */
  function alarmBeatHtml(b) {
    var A = T.alarm, x = A.beats[b - 1], last = b === ALARM_BEATS;
    var lines = state.guest && x.sayGuest ? x.sayGuest : x.say;
    var btn;
    if (!last) btn = '<button type="button" class="btn" data-act="nextAlarm">' + esc(x.next) + '</button>';
    else if (state.guest) btn = '<button type="button" class="btn" data-act="go" data-to="gongsa">' + esc(x.nextGuest) + '</button>';
    else btn = '<button type="button" class="btn" data-act="startQuiz">' + esc(x.next) + '</button>';
    var text = say(lines) + (x.more ? more(x.more) : '') + btn;
    if (b !== 3) return text;
    var any = false, lastTried = -1;
    A.drawers.forEach(function (d, i) { if (state.tried[i]) { any = true; lastTried = Math.max(lastTried, i); } });
    return (
      '<p class="ask alarm__ask" id="alarmask" role="status">' + esc(any ? A.drawers[lastTried].result : A.tryAsk) + '</p>' +
      '<div class="chips" role="group" aria-label="' + esc(A.tryLabel) + '">' +
      A.drawers.map(function (d, i) {
        return (
          '<button type="button" class="chip chip--try chip--' + d.term + (state.tried[i] ? ' is-tried' : '') + '" data-act="tryDrawer" data-i="' + i + '">' +
          esc(termOf(d.term).label) + '<b class="chip__st">' + esc(d.status) + '</b></button>'
        );
      }).join('') +
      '</div>' +
      '<div class="alarm__after' + (any ? '' : ' is-off') + '" id="alarmafter">' + text + '</div>'
    );
  }

  function panel() {
    var s = T.site, b = null;
    s.buildings.forEach(function (x) { if (x.id === state.lot) b = x; });
    if (!b) return '';
    if (b.id === 'ours') {
      return (
        '<h2 tabindex="-1">' + esc(b.name) + '</h2>' + say(b.say) +
        '<a class="btn" href="' + esc(C.diagnosisUrl) + '" target="_blank" rel="noopener" data-act="diagnosis">' + esc(b.cta) + '</a>' +
        more(s.more)
      );
    }
    return (
      '<h2 tabindex="-1">' + esc(b.name) + '</h2>' + say(b.say) +
      '<button type="button" class="btn" data-act="lot" data-id="ours">' + esc(s.ask) + '</button>'
    );
  }

  /* ---------- 화면 ---------- */
  var views = {
    hook: function () {
      var h = T.hook, open = state.hookOpen;
      return (
        '<section class="scene hook' + (open ? ' is-open' : '') + '">' +
        '<button type="button" class="illbtn" tabindex="-1" aria-hidden="true" data-act="openEnvelope">' + I.envelope() + '</button>' +
        '<p class="sr">' + esc(h.illLabel) + '</p>' +
        '<h1>' + h.title.map(esc).join('<br>') + '</h1>' +
        '<div class="swap"><div class="before' + (open ? ' is-off' : '') + '">' +
        '<p class="promise">' + h.promise.map(esc).join('<br>') + '</p>' +
        '<button type="button" class="btn" data-act="openEnvelope">' + esc(h.open) + '</button></div>' +
        '<div class="after' + (open ? '' : ' is-off') + '">' + say(h.say) + more(h.more) +
        '<button type="button" class="btn" data-act="go" data-to="gil">' + esc(h.next) + '</button></div></div>' +
        '</section>'
      );
    },

    gil: function () {
      var g = T.road, b = state.roadBeat;
      return (
        '<section class="scene gil" data-beat="' + b + '">' +
        topRow() +
        '<h1 id="roadtitle">' + esc(g.beats[b - 1].title) + '</h1>' +
        '<div class="illwrap illwrap--clip" aria-hidden="true">' + I.road(g.labels) + '</div>' +
        '<p class="sr">' + esc(g.illLabel) + '</p>' +
        '<div class="beats" id="beats">' + roadBeatHtml(b) + '</div>' +
        '</section>'
      );
    },

    pyeonji: function (r) {
      var p = T.letters[r.n - 1], open = !!state.opened[r.n], last = r.n === LETTERS;
      var dots = T.letters.map(function (_, i) { return '<i' + (i === r.n - 1 ? ' class="is-now"' : '') + '></i>'; }).join('');
      var chips = T.terms.map(function (t) {
        return '<button type="button" class="chip" data-act="guess" data-term="' + t.id + '">' + esc(t.label) + '</button>';
      }).join('');
      /* 이미 연 편지는 그 유통기한의 서랍에 꽂혀 있습니다. */
      var filed = T.terms.map(function (t) {
        for (var k = 1; k <= LETTERS; k++) if (state.opened[k] && T.letters[k - 1].term === t.id) return true;
        return false;
      });
      return (
        '<section class="scene pyeonji' + (open ? ' is-open' : '') + '">' +
        topRow('<p class="count"><span class="dots" aria-hidden="true">' + dots + '</span>' + esc(T.letterCount) + ' ' + r.n + ' / ' + LETTERS + '</p>') +
        '<h1>' + esc(p.title) + '</h1>' +
        '<p class="sceneline">' + esc(p.scene) + '</p>' +
        '<div class="illwrap" aria-hidden="true">' + I.letter(p, termOf(p.term).label, T.termLabel, T.terms, filed) + '</div>' +
        '<p class="sr">' + esc(p.illLabel) + '</p>' +
        '<div class="swap"><div class="before' + (open ? ' is-off' : '') + '">' +
        '<p class="ask" id="ask">' + esc(T.letterAsk) + '</p>' +
        '<div class="chips" role="group" aria-labelledby="ask">' + chips + '</div></div>' +
        '<div class="after' + (open ? '' : ' is-off') + '">' +
        '<div id="verdict">' + (open ? verdict(r.n) : '') + '</div>' +
        say(p.say) + more(p.more) +
        '<button type="button" class="btn" data-act="go" data-to="' + (last ? 'jamulsoe' : 'pyeonji/' + (r.n + 1)) + '">' + esc(last ? T.lettersDone : T.letterNext) + '</button>' +
        '<button type="button" class="link" data-act="copyScene">' + esc(T.letterCopy) + '</button></div></div>' +
        '</section>'
      );
    },

    jamulsoe: function () {
      var s = T.shelf;
      return (
        '<section class="scene jamulsoe" data-beat="' + state.beat + '">' +
        topRow() +
        '<h1>' + esc(s.title) + '</h1>' +
        '<div class="illwrap" aria-hidden="true">' + I.shelf(T.terms, s.workLabel) + '</div>' +
        '<p class="sr">' + esc(s.illLabel) + '</p>' +
        '<div class="beats" id="beats">' + beatHtml(state.beat) + '</div>' +
        '</section>'
      );
    },

    gyeongbo: function () {
      var A = T.alarm, b = state.alarmBeat;
      return (
        '<section class="scene gyeongbo" data-beat="' + b + '">' +
        topRow() +
        '<h1 id="alarmtitle">' + esc(A.beats[b - 1].title) + '</h1>' +
        '<div class="illwrap" aria-hidden="true">' + I.alarm(T.terms, A.labels) + '</div>' +
        '<p class="sr">' + esc(A.illLabel) + '</p>' +
        '<div class="beats" id="beats">' + alarmBeatHtml(b) + '</div>' +
        '</section>'
      );
    },

    jeomgeom: function () {
      var q = T.quiz, i = Math.min(state.qi, N - 1), cur = q.questions[i];
      return (
        '<section class="scene quiz">' +
        topRow('<p class="count">질문 ' + (i + 1) + ' / ' + N + '</p>') +
        (i === 0 ? '<p class="lead">' + esc(q.lead) + '</p>' : '') +
        chest(false) +
        readyRow() +
        '<div class="quiz__body" id="quizbody">' +
        '<p class="kicker"><b>' + esc(cur.drawer ? termOf(cur.drawer).label : q.readyLabel) + '</b>' + esc(cur.like) + '</p>' +
        '<h1 class="quiz__q">' + esc(cur.q) + '</h1>' +
        '</div>' +
        '<div class="quiz__ans">' +
        '<button type="button" class="btn" data-act="answer" data-v="1">' + esc(q.yes) + '</button>' +
        '<button type="button" class="btn btn--plain" data-act="answer" data-v="0">' + esc(q.no) + '</button>' +
        '</div>' +
        '<p class="note">' + esc(q.note) + '</p>' +
        '</section>'
      );
    },

    card: function () {
      var id = persona(state.answers), p = T.personas[id], R = T.result;
      return (
        '<section class="scene result">' +
        topRow() +
        '<h1>' + esc(R.title) + '</h1>' +
        chest(true) +
        readyRow() +
        '<p class="line">' + esc(R.line) + '</p>' +
        '<p class="tip"><b>' + esc(R.tipLabel) + '</b><span>' + esc(p.tip) + '</span></p>' +
        cardFigure(id) +
        '<div class="row">' +
        '<button type="button" class="btn" data-act="saveCard">' + esc(R.save) + '</button>' +
        '<button type="button" class="btn btn--plain" data-act="shareLink">' + esc(R.share) + '</button>' +
        '</div>' +
        '<p class="note">' + esc(R.saveHint) + '</p>' +
        '<div class="exit"><p>' + esc(R.exitLead) + '</p>' +
        '<button type="button" class="btn btn--ink" data-act="go" data-to="gongsa">' + esc(R.exitBtn) + '</button></div>' +
        '<button type="button" class="link" data-act="restart">' + esc(R.restart) + '</button>' +
        '</section>'
      );
    },

    shared: function () {
      var s = T.shared;
      return (
        '<section class="scene result result--shared">' +
        '<h1>' + esc(s.title) + '</h1>' +
        cardFigure(sharedCard) +
        '<p class="lead">' + esc(s.lead) + '</p>' +
        '<button type="button" class="btn" data-act="go" data-to="hook">' + esc(s.start) + '</button>' +
        '<button type="button" class="link" data-act="startQuiz">' + esc(s.skip) + '</button>' +
        '</section>'
      );
    },

    gongsa: function () {
      var s = T.site;
      return (
        '<section class="scene site">' +
        topRow() +
        '<h1>' + esc(s.title) + '</h1>' +
        '<p class="lead">' + esc(state.guest ? s.leadGuest : s.lead) + '</p>' +
        '<div class="lots" role="group" aria-label="자물쇠를 바꾸는 건물">' +
        s.buildings.map(function (b) {
          return (
            '<button type="button" class="lot lot--' + b.id + '" data-act="lot" data-id="' + b.id + '" aria-pressed="' + (state.lot === b.id) + '">' +
            I.building(b.id) + '<span class="lot__name">' + esc(b.name) + '</span></button>'
          );
        }).join('') +
        '</div>' +
        '<div class="panel" id="panel">' + panel() + '</div>' +
        (complete() && !state.guest ? '<button type="button" class="link" data-act="go" data-to="card">' + esc(s.back) + '</button>' : '') +
        '</section>'
      );
    }
  };

  /* ---------- 장면에 들어올 때의 움직임 ---------- */

  /* 배달길 1단계: 택배 상자가 길을 따라 회사 건물을 거쳐 받는 사람에게 갑니다.
     건물에서 복사본 한 통이 서랍으로 내려갑니다. */
  function playRoad() {
    var svg = $stage.querySelector('.road-ill');
    if (!svg || still()) return;
    var path = svg.querySelector('.rd__path'), box = svg.querySelector('.rd__box');
    if (!path || !path.getTotalLength || !box.animate) return;
    var L = path.getTotalLength(), mid = L / 2, D = 2700, STEP = 12, frames = [], i, pt;
    function at(len) { pt = path.getPointAtLength(len); return 'translate(' + pt.x.toFixed(1) + 'px,' + (pt.y - 12).toFixed(1) + 'px)'; }
    frames.push({ offset: 0, transform: at(0) + ' scale(0)' });
    frames.push({ offset: 0.1, transform: at(0) + ' scale(1)' });
    for (i = 1; i <= STEP; i++) frames.push({ offset: 0.1 + 0.32 * (i / STEP), transform: at(mid * smooth(i / STEP)) + ' scale(1)' });
    frames.push({ offset: 0.6, transform: at(mid) + ' scale(1)' });
    for (i = 1; i <= STEP; i++) frames.push({ offset: 0.6 + 0.36 * (i / STEP), transform: at(mid + (L - mid) * smooth(i / STEP)) + ' scale(1)' });
    frames.push({ offset: 1, transform: at(L) + ' scale(0)' });
    box.animate(frames, { duration: D, fill: 'both' });

    var m = path.getPointAtLength(mid);
    anim(svg.querySelector('.rd__copy'), [
      { opacity: 0, transform: 'translate(' + m.x + 'px,' + m.y + 'px) scale(1)' },
      { opacity: 1, transform: 'translate(' + m.x + 'px,' + (m.y + 6) + 'px) scale(1)', offset: 0.2 },
      { opacity: 1, transform: 'translate(146px,190px) scale(.62)', offset: 0.9 },
      { opacity: 0, transform: 'translate(146px,190px) scale(.62)' }
    ], { duration: 560, delay: D * 0.44, easing: 'ease-in', fill: 'both' });
    anim(svg.querySelector('.rd__tag'), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 320, delay: D * 0.44 + 500, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' });
    anim(svg.querySelector('.rd__dr--1'), [{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
      { duration: 300, delay: D * 0.44 + 500 });
    anim(svg.querySelector('.rd__arrived'), [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 300, delay: D * 0.97, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' });
    anim(svg.querySelector('.rd__got'), [{ opacity: 0, transform: 'translateY(10px) scale(.2)' }, { opacity: 1, transform: 'none' }],
      { duration: 380, delay: D + 120, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' });
    anim(svg.querySelector('.rd__sent'), [{ opacity: 1 }, { opacity: 0.25 }], { duration: 300, delay: 200, fill: 'both' });
  }

  /* 편지를 고르면 작은 편지가 상자에서 서랍으로 날아가 꽂힙니다. */
  function fileLetter(idx) {
    var svg = $stage.querySelector('.bx');
    if (!svg) return;
    var m = svg.querySelector('.cab__mail--' + idx), dr = svg.querySelector('.cab__dr--' + idx);
    if (!m) return;
    m.classList.add('is-filed');
    var dx = 84 - 268, dy = 96 - (82 + idx * 48);
    anim(m, [
      { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.7)', offset: 0 },
      { opacity: 1, transform: 'translate(' + dx + 'px,' + (dy - 14) + 'px) scale(1.7)', offset: 0.16 },
      { opacity: 1, transform: 'translate(' + (dx * 0.42) + 'px,' + (dy * 0.42 - 44) + 'px) scale(1.4)', offset: 0.6 },
      { opacity: 1, transform: 'translate(0,0) scale(1)', offset: 1 }
    ], { duration: 720, delay: 1350, easing: 'ease-in-out', fill: 'backwards' });
    anim(dr, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(0)' }],
      { duration: 320, delay: 2050, easing: 'ease-out' });
  }

  var enter = {
    gil: function () { if (state.roadBeat === 1) playRoad(); }
  };

  function loadCardImages() {
    Array.prototype.forEach.call($stage.querySelectorAll('[data-card-img]'), function (img) {
      S.card.url(img.getAttribute('data-card-img')).then(function (u) { if (u) img.src = u; });
    });
  }

  /* ---------- 그리기 ----------
     앞으로 갈 때와 이전으로 갈 때 장면이 밀리는 방향이 다릅니다. */
  function render(soft) {
    var r = parse(), prev = state.route, first = state.first;
    var dir = !prev ? 0 : rank(r) >= rank(prev) ? 1 : -1;
    state.route = r;
    state.first = false;

    function paint() {
      setStep(stepOf(r));
      $stage.innerHTML = views[r.name](r);
      loadCardImages();
      if (enter[r.name]) enter[r.name](r);
      if (soft !== true) window.scrollTo(0, 0);
      if (!first) {
        var h = $stage.querySelector('h1');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
    }

    if (soft === true) { paint(); return; }
    root.setAttribute('data-dir', dir < 0 ? 'back' : 'fwd');
    if (!first && !still() && document.startViewTransition && !document.hidden) {
      $stage.classList.remove('is-in');
      var vt = document.startViewTransition(paint);
      /* 전환이 중간에 끊겨도(탭이 가려지는 경우 등) 장면은 이미 그려져 있습니다. */
      [vt.ready, vt.finished].forEach(function (p) { if (p && p.catch) p.catch(function () {}); });
    } else {
      paint();
      if (!first) replay($stage, 'is-in');
    }
    track('view_' + r.name, r.n ? { n: r.n } : null);
    if (first && r.name === 'shared') track('landing_shared_card');
  }

  /* 봉투·편지를 연 뒤 두 문장을 보여줍니다. is-live는 방금 연 경우에만 붙어서, 움직임이 그때만 나옵니다. */
  function reveal() {
    var sec = $stage.querySelector('.scene');
    if (!sec || sec.classList.contains('is-open')) return false;
    sec.classList.add('is-open', 'is-live');
    var before = sec.querySelector('.before'), after = sec.querySelector('.after');
    before.classList.add('is-off');
    after.classList.remove('is-off');
    after.classList.add('is-rise');
    var s = after.querySelector('.say');
    s.setAttribute('tabindex', '-1');
    s.focus({ preventScroll: true });
    setTimeout(function () {
      var btn = after.querySelector('.btn');
      if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 700);
    return true;
  }

  /* 단계형 장면(배달길, 선반)의 단계를 바꿉니다. 그림은 CSS가 data-beat 값으로 바꿉니다. */
  function swapBeats(sel, n, html) {
    var sec = $stage.querySelector(sel), $beats = document.getElementById('beats');
    if (!sec || !$beats) return;
    sec.setAttribute('data-beat', n);
    $beats.innerHTML = html;
    replay($beats, 'is-rise');
    var s = $beats.querySelector('.say');
    s.setAttribute('tabindex', '-1');
    s.focus({ preventScroll: true });
  }
  function setRoadBeat(n) {
    state.roadBeat = n;
    swapBeats('.gil', n, roadBeatHtml(n));
    var h = document.getElementById('roadtitle');
    if (h) { h.textContent = T.road.beats[n - 1].title; replay(h, 'is-swap'); }
  }
  function setBeat(n) {
    state.beat = n;
    swapBeats('.jamulsoe', n, beatHtml(n));
  }
  /* 훈련 경보의 단계를 바꿉니다. 2단계의 붉은 화면은 가짜 출입증이 통과한 뒤에 켜집니다. */
  var alarmTimer;
  function setAlarmBeat(n) {
    var from = state.alarmBeat;
    state.alarmBeat = n;
    swapBeats('.gyeongbo', n, alarmBeatHtml(n));
    var h = document.getElementById('alarmtitle');
    if (h) { h.textContent = T.alarm.beats[n - 1].title; replay(h, 'is-swap'); }
    if (n === 3) {
      var ask = document.getElementById('alarmask');
      if (ask) { ask.setAttribute('tabindex', '-1'); ask.focus({ preventScroll: true }); }
    }
    clearTimeout(alarmTimer);
    function paintStep() {
      if (state.route && state.route.name === 'gyeongbo') setStep(stepOf(state.route));
    }
    if (n === 2 && from === 1 && !still()) alarmTimer = setTimeout(paintStep, 1000);
    else paintStep();
  }

  /* ---------- 동작 ---------- */
  var actions = {
    go: function (el) {
      var to = el.getAttribute('data-to');
      if (to === 'gil') state.roadBeat = 1;
      if (to === 'jamulsoe') state.beat = 1;
      if (to === 'gyeongbo') { state.alarmBeat = 1; state.tried = {}; }
      if (to === 'pyeonji/1') state.guest = false;
      go(to);
    },

    openEnvelope: function () {
      if (reveal()) { state.hookOpen = true; track('open_envelope'); }
    },

    nextRoad: function () {
      if (state.roadBeat >= ROAD_BEATS) return;
      setRoadBeat(state.roadBeat + 1);
      track('road_beat', { n: state.roadBeat });
    },

    /* 회사 기록을 다루지 않는 방문자: 편지 고르기와 질문을 건너뛰고 자물쇠 이야기로 갑니다. */
    guest: function () {
      state.guest = true;
      state.beat = 1;
      track('choose_guest');
      go('jamulsoe');
    },

    /* 편지의 비밀 유통기한을 고르면 상자가 열리고, 도장이 찍히고, 편지가 서랍에 꽂힙니다. */
    guess: function (el) {
      var n = state.route.n;
      if (state.opened[n]) return;
      var p = T.letters[n - 1];
      state.guesses[n] = el.getAttribute('data-term');
      state.opened[n] = true;
      document.getElementById('verdict').innerHTML = verdict(n);
      reveal();
      fileLetter(termIndex(p.term));
      track('open_letter', { n: n, same: state.guesses[n] === p.term });
      if (n === LETTERS) track('finish_letters');
    },

    nextBeat: function () {
      if (state.beat >= BEATS) return;
      setBeat(state.beat + 1);
      track('shelf_beat', { n: state.beat });
      if (state.beat === BEATS) track('finish_tour');
    },

    nextAlarm: function () {
      if (state.alarmBeat >= ALARM_BEATS) return;
      setAlarmBeat(state.alarmBeat + 1);
      track('alarm_beat', { n: state.alarmBeat });
      if (state.alarmBeat === ALARM_BEATS) track('finish_alarm');
    },

    /* 빼앗긴 서랍을 눌러 봅니다. 잠긴 서랍은 덜컹거리고, 비워진 서랍은 열리지만 안이 비어 있습니다. */
    tryDrawer: function (el) {
      var i = parseInt(el.getAttribute('data-i'), 10), d = T.alarm.drawers[i];
      if (!d) return;
      var first = true;
      Object.keys(state.tried).forEach(function (k) { if (state.tried[k]) first = false; });
      state.tried[i] = true;
      el.classList.add('is-tried');
      var ask = document.getElementById('alarmask');
      if (ask) ask.textContent = d.result;
      var dr = $stage.querySelector('.al__dr--' + i);
      if (i === 2) {
        anim(dr, [{ transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(-12px)', offset: 0.7 }, { transform: 'translateX(0)' }],
          { duration: 900, easing: 'ease-out' });
      } else {
        anim(dr, [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }],
          { duration: 360, easing: 'ease-out' });
      }
      track('try_drawer', { n: i + 1 });
      if (!first) return;
      var after = document.getElementById('alarmafter');
      if (!after) return;
      after.classList.remove('is-off');
      replay(after, 'is-rise');
      setTimeout(function () {
        var btn = after.querySelector('.btn');
        if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 500);
    },

    /* 이전 화면으로. 단계형 장면과 질문은 한 단계씩 되돌아갑니다. */
    back: function () {
      if (state.busy) return;
      var r = state.route;
      if (r.name === 'gil') {
        if (state.roadBeat > 1) return setRoadBeat(state.roadBeat - 1);
        return go('hook');
      }
      if (r.name === 'pyeonji') return go(r.n > 1 ? 'pyeonji/' + (r.n - 1) : 'gil');
      if (r.name === 'jamulsoe') {
        if (state.beat > 1) return setBeat(state.beat - 1);
        return go(state.guest ? 'gil' : 'pyeonji/' + LETTERS);
      }
      if (r.name === 'gyeongbo') {
        if (state.alarmBeat > 1) return setAlarmBeat(state.alarmBeat - 1);
        state.beat = BEATS;
        return go('jamulsoe');
      }
      if (r.name === 'jeomgeom') {
        if (state.qi > 0) return actions.prevQ();
        state.alarmBeat = ALARM_BEATS;
        return go('gyeongbo');
      }
      if (r.name === 'card') {
        state.qi = N - 1;
        state.answers = state.answers.slice(0, N - 1);
        return go('jeomgeom');
      }
      if (r.name === 'gongsa') {
        if (state.guest) { state.alarmBeat = ALARM_BEATS; return go('gyeongbo'); }
        return go(complete() ? 'card' : 'hook');
      }
      go('hook');
    },

    copyScene: function () {
      copyOrPrompt(baseUrl() + '#/pyeonji/' + state.route.n);
      track('copy_scene', { n: state.route.n });
    },

    startQuiz: function () {
      state.answers = [];
      state.qi = 0;
      state.guest = false;
      store.clear();
      track('start_quiz');
      go('jeomgeom');
    },

    answer: function (el) {
      if (state.busy) return;
      var v = el.getAttribute('data-v') === '1';
      var i = Math.min(state.qi, N - 1), q = T.quiz.questions[i];
      state.answers = state.answers.slice(0, i);
      state.answers[i] = v;
      function next() {
        state.busy = false;
        if (i === N - 1) {
          store.set(state.answers);
          track('finish_quiz');
          go('card');
        } else {
          state.qi = i + 1;
          render(true);
          replay(document.getElementById('quizbody'), 'is-slide');
        }
      }
      /* 준비 질문: 예·아니오 모두 표시가 바뀝니다. */
      if (q.ready) {
        var it = $stage.querySelector('[data-ready="' + q.ready + '"]');
        if (it) {
          it.classList.add(v ? 'is-yes' : 'is-no', 'is-new');
          if (!v) it.querySelector('.ready__none').textContent = ' ' + T.quiz.readyNone;
        }
        state.busy = true;
        return setTimeout(next, 620);
      }
      if (!v) return next();
      var d = $stage.querySelector('[data-drawer="' + q.drawer + '"]');
      if (d) {
        var tag = document.createElement('span');
        tag.className = 'tag is-new';
        tag.textContent = q.item;
        d.querySelector('.drawer__items').appendChild(tag);
        d.classList.add('is-bump');
      }
      state.busy = true;
      setTimeout(next, 560);
    },

    prevQ: function () {
      if (state.busy || state.qi === 0) return;
      state.qi -= 1;
      state.answers = state.answers.slice(0, state.qi);
      render(true);
    },

    saveCard: function () {
      var id = persona(state.answers);
      S.card.blob(id).then(function (b) {
        if (!b) return;
        var name = 'our-secret-drawer-' + id + '.png';
        var coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
        if (coarse && navigator.canShare && window.File) {
          var file = new File([b], name, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            return navigator
              .share({ files: [file], title: C.productName, text: shareText(id) + ' ' + shareUrl(id) })
              .then(function () { track('save_card', { via: 'share' }); }, function () {});
          }
        }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        toast(T.toast.saved);
        track('save_card', { via: 'download' });
      });
    },

    shareLink: function () {
      var id = persona(state.answers), url = shareUrl(id);
      var coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
      if (coarse && navigator.share) {
        navigator.share({ title: C.productName, text: shareText(id), url: url }).then(
          function () { track('share_link', { via: 'native' }); },
          function (e) { if (!e || e.name !== 'AbortError') copyOrPrompt(url); }
        );
        return;
      }
      copyOrPrompt(url);
      track('share_link', { via: 'copy' });
    },

    lot: function (el) {
      var id = el.getAttribute('data-id');
      state.lot = id;
      Array.prototype.forEach.call($stage.querySelectorAll('.lot'), function (b) {
        var on = b.getAttribute('data-id') === id;
        b.setAttribute('aria-pressed', String(on));
        if (on) replay(b, 'is-picked');
      });
      var $panel = document.getElementById('panel');
      $panel.innerHTML = panel();
      replay($panel, 'is-rise');
      var h = $panel.querySelector('h2');
      if (h) h.focus({ preventScroll: true });
      var btn = $panel.querySelector('.btn');
      if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      track(id === 'ours' ? 'open_our_building' : 'open_building', id === 'ours' ? null : { id: id });
    },

    diagnosis: function () { track('click_diagnosis'); },

    /* 움직임 켜기·끄기. 지금 장면을 다시 그려서 바로 확인할 수 있게 합니다. */
    motion: function () {
      var next = still() ? 'on' : 'off';
      root.setAttribute('data-motion', next);
      try { localStorage.setItem(MOTION_KEY, next); } catch (e) {}
      paintMotion();
      track('set_motion', { to: next });
      render(true);
    },

    restart: function () {
      state.answers = [];
      state.qi = 0;
      state.hookOpen = false;
      state.roadBeat = 1;
      state.opened = {};
      state.guesses = {};
      state.beat = 1;
      state.alarmBeat = 1;
      state.tried = {};
      state.guest = false;
      state.lot = null;
      store.clear();
      go('hook');
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var fn = actions[el.getAttribute('data-act')];
    if (fn) fn(el);
  });
  window.addEventListener('hashchange', function () { render(); });

  /* 상단 진행 표시의 단계 이름은 content.js의 steps를 씁니다. */
  var $ticks = document.getElementById('roadticks');
  if ($ticks) $ticks.innerHTML = T.steps.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');

  /* 바닥글 */
  var $motion = document.getElementById('motion');
  function paintMotion() { if ($motion) $motion.textContent = still() ? T.motion.turnOn : T.motion.turnOff; }
  paintMotion();
  var $asof = document.getElementById('asof');
  if ($asof) $asof.textContent = C.asOf;
  var $maker = document.getElementById('maker');
  if ($maker) { $maker.textContent = C.makerName; $maker.href = C.makerUrl; }

  render();
})();
