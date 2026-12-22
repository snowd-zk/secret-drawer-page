/* 2D 일러스트. 모두 인라인 SVG라 이미지 요청이 없습니다.
   움직이는 부품에는 클래스를 붙여 두고, 움직임은 style.css와 app.js가 맡습니다. */
(function () {
  'use strict';
  var S = (window.SEORAP = window.SEORAP || {});
  var INK = '#1D1B4B';
  var DRAWER = ['#8FE0BE', '#9DB2FF', '#FFD75E'];

  function lock(x, y, s, fill) {
    return (
      '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path class="ln" fill="none" d="M-6 -3V-8a6 6 0 0 1 12 0v5"/>' +
      '<rect class="ln" x="-10" y="-3" width="20" height="15" rx="3.5" fill="' + (fill || '#fff') + '"/>' +
      '<circle cx="0" cy="4.5" r="2" fill="' + INK + '"/></g>'
    );
  }

  /* 작은 편지 봉투. 서랍에 꽂히는 표시로 씁니다. */
  function mail(x, y, s, cls) {
    return (
      '<g class="' + cls + '"><g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect class="ln thin" x="-11" y="-8" width="22" height="16" rx="2.5" fill="#fff"/>' +
      '<path class="ln thin" fill="none" d="M-11 -7L0 2L11 -7"/></g></g>'
    );
  }

  /* 작은 택배 상자. 가운데가 (0, 0)입니다. */
  function miniBox(fill, lid) {
    return (
      '<rect class="ln thin" x="-13" y="-5" width="26" height="18" rx="3" fill="' + fill + '"/>' +
      '<rect class="ln thin" x="-15" y="-12" width="30" height="9" rx="3" fill="' + lid + '"/>' +
      '<rect x="-3" y="-12" width="6" height="25" fill="#FFCB2E" stroke="' + INK + '" stroke-width="1.6"/>'
    );
  }

  /* ---------- 1. 봉투 ---------- */
  function envelope() {
    return (
      '<svg class="ill env" viewBox="0 0 320 260" aria-hidden="true" focusable="false">' +
      '<ellipse class="env__shadow" cx="160" cy="250" rx="112" ry="7" fill="' + INK + '" opacity=".12"/>' +
      '<g class="env__body">' +
      '<path class="ln" fill="#fff" d="M46 104H274V230a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10Z"/>' +
      '<path class="ln env__flap-open" d="M46 104L160 30L274 104Z" fill="#E6EEFF"/>' +
      '<g class="env__in">' +
      '<g class="env__item env__item--1"><g transform="rotate(-8 112 72)">' +
      '<rect class="ln" x="72" y="30" width="80" height="90" rx="6" fill="#fff"/>' +
      '<rect x="81" y="39" width="62" height="50" rx="3" fill="#9FD8FF"/>' +
      '<circle cx="127" cy="53" r="7" fill="#FFCB2E"/>' +
      '<path d="M81 89L101 63L115 79L124 71L143 89Z" fill="#2FA37C"/>' +
      '<rect class="ln thin" x="81" y="39" width="62" height="50" rx="3" fill="none"/>' +
      '</g></g>' +
      '<g class="env__item env__item--2">' +
      '<path class="ln" fill="#FFCB2E" d="M152 18H236a14 14 0 0 1 14 14V60a14 14 0 0 1-14 14H190L170 92V74H152a14 14 0 0 1-14-14V32a14 14 0 0 1 14-14Z"/>' +
      '<path class="ln" fill="none" d="M156 38H230M156 54H206"/></g>' +
      '<g class="env__item env__item--3">' +
      '<path class="ln" fill="#fff" d="M210 88H258a12 12 0 0 1 12 12V112a12 12 0 0 1-12 12H248V138L232 124H210a12 12 0 0 1-12-12V100a12 12 0 0 1 12-12Z"/>' +
      '<circle cx="218" cy="106" r="3" fill="' + INK + '"/><circle cx="234" cy="106" r="3" fill="' + INK + '"/><circle cx="250" cy="106" r="3" fill="' + INK + '"/></g>' +
      '<g class="env__lock env__lock--1">' + lock(150, 108, 0.9) + '</g>' +
      '<g class="env__lock env__lock--2">' + lock(246, 24, 0.9) + '</g>' +
      '</g>' +
      '<path class="ln" fill="#F4F7FF" d="M46 104L160 182L274 104V230a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10Z"/>' +
      '<text class="env__to" x="160" y="214" text-anchor="middle">받는 사람</text>' +
      '<text class="env__name" x="160" y="233" text-anchor="middle">10년 뒤의 우리</text>' +
      '<g class="env__flap">' +
      '<path class="ln" d="M46 104H274L160 196Z" fill="#DCE8FF"/>' +
      '<g class="env__seal"><circle class="ln" cx="160" cy="178" r="17" fill="#FFCB2E"/>' +
      lock(160, 176, 0.85) +
      '</g></g>' +
      '</g>' +
      '</svg>'
    );
  }

  /* ---------- 2. 배달길 ----------
     바깥 장면(rd__out): 내 휴대폰 → 편지를 나른 회사 → 받는 사람.
     안쪽 장면(rd__in): 우리 회사 서랍 앞. 2단계에서 건물 안으로 들어가듯 바뀝니다. */
  function phone(x, withMail) {
    return (
      '<rect class="ln" x="' + x + '" y="62" width="44" height="80" rx="8" fill="#fff"/>' +
      '<rect class="ln thin" x="' + (x + 6) + '" y="72" width="32" height="50" rx="3" fill="#CFE6FF"/>' +
      '<circle cx="' + (x + 22) + '" cy="132" r="3" fill="' + INK + '"/>' +
      (withMail ? mail(x + 22, 97, 0.9, 'rd__sent') : '')
    );
  }

  function road(labels) {
    var out =
      '<svg class="ill road-ill" viewBox="0 0 320 250" aria-hidden="true" focusable="false">' +
      '<g class="rd__out">' +
      '<path class="rd__path" d="M64 98C104 98 118 126 160 126C202 126 216 98 256 98"/>' +
      phone(20, true) +
      '<text class="rd__label" x="42" y="164" text-anchor="middle">' + labels.me + '</text>' +
      phone(256, false) +
      '<text class="rd__label" x="278" y="164" text-anchor="middle">' + labels.to + '</text>' +
      '<g class="rd__got"><circle class="ln thin" cx="278" cy="42" r="14" fill="#FFCB2E"/>' +
      '<path class="ln thin" fill="#FF8A73" d="M278 50c-6-4-8-7-8-10a4 4 0 0 1 8-1.5a4 4 0 0 1 8 1.5c0 3-2 6-8 10Z"/></g>' +
      '<g class="rd__arrived">' + mail(278, 97, 0.9, 'rd__recv') + '</g>' +
      '<rect class="ln" x="112" y="142" width="96" height="94" rx="5" fill="#fff"/>' +
      '<rect class="ln" x="104" y="126" width="112" height="20" rx="6" fill="#B9AEF5"/>' +
      '<text class="rd__sign" x="160" y="140.5" text-anchor="middle">' + labels.carrier + '</text>';
    [0, 1, 2].forEach(function (i) {
      var y = 154 + i * 26;
      out +=
        '<g class="rd__dr rd__dr--' + i + '">' +
        '<rect class="ln thin" x="124" y="' + y + '" width="72" height="20" rx="4" fill="' + DRAWER[i] + '"/>' +
        '<circle class="ln thin" cx="186" cy="' + (y + 10) + '" r="3" fill="#fff"/>' +
        (i === 1 ? mail(146, y + 10, 0.62, 'rd__tag') : '') +
        '</g>';
    });
    out +=
      '<g class="rd__copy"><rect class="ln thin copy" x="-11" y="-8" width="22" height="16" rx="2.5" fill="#fff"/>' +
      '<path class="ln thin copy" fill="none" d="M-11 -7L0 2L11 -7"/></g>' +
      '<g class="rd__box">' + miniBox('#FF8A73', '#FFA491') + '</g>' +
      '</g>' +
      /* 안쪽 장면 */
      '<g class="rd__in">' +
      '<rect class="ln" x="66" y="58" width="188" height="178" rx="8" fill="#fff"/>' +
      '<rect class="ln" x="54" y="34" width="212" height="30" rx="8" fill="#FFCB2E"/>' +
      '<text class="rd__sign rd__sign--big" x="160" y="56" text-anchor="middle">' + labels.ours + '</text>';
    [0, 1, 2].forEach(function (i) {
      var y = 78 + i * 50;
      out +=
        '<rect class="ln" x="86" y="' + y + '" width="148" height="40" rx="7" fill="' + DRAWER[i] + '"/>' +
        '<rect class="ln thin" x="96" y="' + (y + 11) + '" width="40" height="18" rx="4" fill="#fff"/>' +
        '<circle class="ln thin" cx="218" cy="' + (y + 20) + '" r="5" fill="#fff"/>';
    });
    [[26, 224, '#FF8A73', '#FFA491'], [290, 224, '#7C93FF', '#98ABFF'], [38, 200, '#5CC79D', '#7DD6B2']].forEach(function (b, i) {
      out += '<g class="rd__new rd__new--' + i + '"><g transform="translate(' + b[0] + ' ' + b[1] + ')">' + miniBox(b[2], b[3]) + '</g></g>';
    });
    out += '</g></svg>';
    return out;
  }

  /* ---------- 3. 도착한 편지: 벨트 위의 택배 상자와 우리 회사 서랍 ---------- */
  var ICONS = {
    /* 인증번호: 여섯 자리 숫자와 시계 */
    otp: (function () {
      var digits = ['4', '8', '2', '0', '1', '7'], out = '';
      digits.forEach(function (d, i) {
        var x = 99 + i * 21;
        out +=
          '<rect class="ln thin" x="' + x + '" y="60" width="17" height="30" rx="4" fill="#E6EEFF"/>' +
          '<text class="box__digit" x="' + (x + 8.5) + '" y="82" text-anchor="middle">' + d + '</text>';
      });
      return (
        '<g transform="rotate(-4 160 66)">' +
        '<rect class="ln" x="88" y="18" width="144" height="88" rx="12" fill="#fff"/>' +
        '<text class="box__big" x="101" y="46">인증번호</text>' +
        '<circle class="ln thin" cx="212" cy="39" r="11" fill="#FFCB2E"/>' +
        '<path class="ln thin" fill="none" d="M212 32v7l4.5 3"/>' +
        out + '</g>'
      );
    })(),
    /* 계약서: 서명과 도장 */
    contract:
      '<g transform="rotate(5 160 64)">' +
      '<path class="ln" fill="#fff" d="M106 10H196l20 20V116H106Z"/>' +
      '<path class="ln thin" fill="#E6EEFF" d="M196 10v20h20Z"/>' +
      '<text class="box__big" x="118" y="38">계약서</text>' +
      '<path class="ln thin" fill="none" d="M118 54h82M118 68h82M118 82h52"/>' +
      '<path class="ln thin" fill="none" d="M118 104c6-13 10 6 16-4s8 8 14-2 8 4 14 0"/>' +
      '<circle class="ln thin" cx="192" cy="98" r="12" fill="#FF8A73"/>' +
      '<circle cx="192" cy="98" r="6.5" fill="none" stroke="#fff" stroke-width="2"/>' +
      '</g>',
    /* 신분증 사진: 얼굴 사진과 번호가 있는 카드 */
    idcard:
      '<g transform="rotate(4 160 70)">' +
      '<rect class="ln" x="90" y="26" width="140" height="88" rx="10" fill="#fff"/>' +
      '<path class="ln" fill="#B9C6FF" d="M90 44V36a10 10 0 0 1 10-10H220a10 10 0 0 1 10 10V44Z"/>' +
      '<rect class="ln thin" x="102" y="54" width="40" height="50" rx="4" fill="#E6EEFF"/>' +
      '<circle cx="122" cy="72" r="8" fill="' + INK + '"/>' +
      '<path fill="' + INK + '" d="M108 103a14 15 0 0 1 28 0Z"/>' +
      '<path class="ln" fill="none" d="M154 60h44"/>' +
      '<path d="M155 78h30M195 78h26" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 7.4"/>' +
      '<path class="ln thin" fill="none" d="M154 96h30"/>' +
      '<circle class="ln thin" cx="210" cy="96" r="9" fill="#FFCB2E"/>' +
      '</g>'
  };

  /* filed: 유통기한별 서랍에 이미 편지가 꽂혀 있는지 [오늘까지, 10년쯤, 수십 년] */
  function letter(p, termLabel, stampLabel, terms, filed) {
    var widths = [30, 34, 46];
    var cab =
      '<path class="ln" fill="none" d="M206 208v12M292 208v12"/>' +
      '<rect class="ln" x="190" y="52" width="118" height="158" rx="10" fill="#fff"/>';
    terms.forEach(function (t, i) {
      var y = 61 + i * 48;
      cab +=
        '<g class="cab__dr cab__dr--' + i + '">' +
        '<rect class="ln" x="199" y="' + y + '" width="100" height="42" rx="7" fill="' + DRAWER[i] + '"/>' +
        '<rect class="ln thin" x="206" y="' + (y + 11) + '" width="' + widths[i] + '" height="20" rx="4" fill="#fff"/>' +
        '<text class="cab__label" x="' + (206 + widths[i] / 2) + '" y="' + (y + 25.5) + '" text-anchor="middle">' + t.short + '</text>' +
        '<circle class="ln thin" cx="289" cy="' + (y + 21) + '" r="4.5" fill="#fff"/>' +
        mail(268, y + 21, 0.72, 'cab__mail cab__mail--' + i + (filed[i] ? ' is-filed' : '')) +
        '</g>';
    });
    return (
      '<svg class="ill bx" viewBox="0 0 320 250" aria-hidden="true" focusable="false">' +
      '<path class="ln" fill="none" d="M24 220v18M140 220v18"/>' +
      '<rect class="ln" x="-40" y="206" width="216" height="14" rx="7" fill="#fff"/>' +
      '<path class="belt__run" d="M-30 213H166"/>' +
      cab +
      '<g class="bx__all"><g transform="translate(-34 45) scale(.7)">' +
      '<g class="box__in">' + ICONS[p.id] + '</g>' +
      '<g class="bx__body">' +
      '<rect class="ln" x="70" y="118" width="180" height="112" rx="10" fill="' + p.box + '"/>' +
      '<rect class="ln box__rib" x="148" y="118" width="24" height="112" fill="#FFCB2E"/>' +
      '<rect class="ln thin" x="82" y="156" width="60" height="46" rx="4" fill="#fff"/>' +
      '<text class="box__time" x="112" y="175" text-anchor="middle">' + p.time + '</text>' +
      '<path d="M90 190H134" stroke="' + INK + '" stroke-width="9" stroke-dasharray="2 2 4 2 1 3 3 2 2 3"/>' +
      '<g transform="rotate(-7 208 176)"><g class="box__stamp">' +
      '<rect class="ln thin" x="170" y="150" width="78" height="52" rx="6" fill="#fff"/>' +
      '<text class="box__stampk" x="209" y="167" text-anchor="middle">' + stampLabel + '</text>' +
      '<text class="box__stampv" x="209" y="191" text-anchor="middle">' + termLabel + '</text>' +
      '</g></g>' +
      '</g>' +
      '<g class="box__lid">' +
      '<rect class="ln" x="60" y="96" width="200" height="34" rx="9" fill="' + p.lid + '"/>' +
      '<rect class="ln" x="148" y="96" width="24" height="34" fill="#FFCB2E"/>' +
      '<path class="ln" fill="#FFCB2E" d="M160 96C146 64 106 70 120 92C126 102 148 100 160 96Z"/>' +
      '<path class="ln" fill="#FFCB2E" d="M160 96C174 64 214 70 200 92C194 102 172 100 160 96Z"/>' +
      '<circle class="ln" cx="160" cy="95" r="8" fill="#FFCB2E"/>' +
      '</g>' +
      '</g></g>' +
      '</svg>'
    );
  }

  /* ---------- 4. 복사본 선반: 편지 3통의 복사본, 모래시계, 교체 공사 ----------
     장면의 data-beat 값(1→2→3)에 따라 CSS가 상태를 바꿉니다. */
  function shelf(terms, workLabel) {
    var boxes = [
      { x: 82, fill: '#FF8A73', lid: '#FFA491' },
      { x: 160, fill: '#7C93FF', lid: '#98ABFF' },
      { x: 238, fill: '#5CC79D', lid: '#7DD6B2' }
    ];
    var out =
      '<svg class="ill shelf" viewBox="0 0 320 250" aria-hidden="true" focusable="false">' +
      '<g class="shelf__glass">' +
      '<path class="ln" fill="#fff" d="M141 24H179V31C179 47 166 53 166 60C166 67 179 73 179 89V96H141V89C141 73 154 67 154 60C154 53 141 47 141 31Z"/>' +
      '<path class="shelf__sand shelf__sand--top" fill="#FFCB2E" d="M147 38H173C171 48 164 52 160 56C156 52 149 48 147 38Z"/>' +
      '<path class="shelf__stream" d="M160 57V89"/>' +
      '<path class="shelf__sand shelf__sand--bottom" fill="#FFCB2E" d="M148 91C150 83 156 81 160 77C164 81 170 83 172 91Z"/>' +
      '<path class="ln" fill="none" d="M136 24H184M136 96H184"/>' +
      '</g>' +
      '<g class="shelf__work">';
    [0, 1, 2, 3, 4].forEach(function (i) {
      var x = 96 + i * 32;
      out +=
        '<g class="work__lock work__lock--' + i + '">' + lock(x, 52, 0.8) +
        '<g class="work__new"><circle class="ln thin" cx="' + x + '" cy="54" r="13" fill="#FFCB2E"/>' + lock(x, 52, 0.72) + '</g></g>';
    });
    out += '<text class="shelf__worktxt" x="160" y="94" text-anchor="middle">' + workLabel + '</text></g>';
    boxes.forEach(function (b, i) {
      out +=
        '<g class="shelf__box shelf__box--' + i + '">' +
        '<rect class="ln copy" x="' + (b.x - 31) + '" y="134" width="62" height="50" rx="6" fill="' + b.fill + '"/>' +
        '<rect class="ln copy" x="' + (b.x - 35) + '" y="121" width="70" height="18" rx="5" fill="' + b.lid + '"/>' +
        '<g class="shelf__old">' + lock(b.x, 160, 0.82) + '</g>' +
        (i > 0
          ? '<g class="shelf__new"><circle class="ln" cx="' + b.x + '" cy="161" r="17" fill="#FFCB2E"/>' + lock(b.x, 159, 0.85) + '</g>'
          : '') +
        '</g>' +
        '<text class="shelf__label shelf__label--' + i + '" x="' + b.x + '" y="220" text-anchor="middle">' + terms[i].label + '</text>';
    });
    out +=
      '<rect class="ln" x="26" y="184" width="268" height="12" rx="4" fill="#fff"/>' +
      '<path class="ln" fill="none" d="M50 196v10M270 196v10"/>' +
      '</svg>';
    return out;
  }

  /* ---------- 5. 훈련 경보: 관리자 출입증, 가짜 관리자, 빼앗긴 서랍 ----------
     장면의 data-beat 값(1→4)에 따라 CSS가 상태를 바꿉니다.
     가짜 관리자와 가짜 출입증은 선반의 복사본과 같은 점선 테두리로 그립니다. */
  function person(x, fake) {
    var ln = fake ? 'ln copy' : 'ln', thin = fake ? 'ln thin copy' : 'ln thin';
    return (
      '<path class="' + ln + '" fill="' + (fake ? '#4B4691' : '#9DB2FF') + '" d="M' + (x - 22) + ' 224V192a22 22 0 0 1 44 0V224Z"/>' +
      '<circle class="' + ln + '" cx="' + x + '" cy="152" r="15" fill="' + (fake ? '#D9D4F5' : '#fff') + '"/>' +
      (fake
        ? '<rect x="' + (x - 13.5) + '" y="146" width="27" height="10" rx="2" fill="' + INK + '"/>' +
          '<circle cx="' + (x - 5.5) + '" cy="151" r="2.2" fill="#fff"/><circle cx="' + (x + 5.5) + '" cy="151" r="2.2" fill="#fff"/>'
        : '<circle cx="' + (x - 5.5) + '" cy="150" r="2.2" fill="' + INK + '"/><circle cx="' + (x + 5.5) + '" cy="150" r="2.2" fill="' + INK + '"/>' +
          '<path class="ln thin" fill="none" d="M' + (x - 5) + ' 157q5 4 10 0"/>') +
      '<g class="al__badge">' +
      '<rect class="' + thin + '" x="' + (x + 18) + '" y="182" width="19" height="25" rx="3.5" fill="#FFCB2E"/>' +
      '<circle cx="' + (x + 27.5) + '" cy="191" r="3.2" fill="' + INK + '"/>' +
      '<path d="M' + (x + 22.5) + ' 200.5h10" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  var BUBBLE = 'M36 88H80a12 12 0 0 1 12 12v12a12 12 0 0 1-12 12H66l-8 10l-4-10H36a12 12 0 0 1-12-12V100a12 12 0 0 1 12-12Z';

  function alarm(terms, labels) {
    var widths = [30, 34, 46];
    var out =
      '<svg class="ill al" viewBox="0 0 320 250" aria-hidden="true" focusable="false">' +
      '<rect class="al__panel" x="3" y="2" width="314" height="246" rx="22" fill="#FFB4A6"/>' +
      '<path class="ln" fill="none" d="M14 226H306"/>' +
      /* 서랍장과 경광등 */
      '<g class="al__on"><circle class="al__glow" cx="228" cy="34" r="30" fill="#FF5A4F"/></g>' +
      '<rect class="ln" x="150" y="52" width="156" height="170" rx="10" fill="#fff"/>' +
      '<path class="ln thin" fill="#fff" d="M217 46V34a11 11 0 0 1 22 0V46Z"/>' +
      '<g class="al__on"><path class="ln thin" fill="#FF5A4F" d="M217 46V34a11 11 0 0 1 22 0V46Z"/>' +
      '<path class="ln thin al__rays" fill="none" d="M228 15V7M246 21l6-6M210 21l-6-6"/></g>' +
      '<rect class="ln thin" x="211" y="44" width="34" height="9" rx="3" fill="#fff"/>';
    terms.forEach(function (t, i) {
      var y = 61 + i * 52;
      out +=
        '<g class="al__dr al__dr--' + i + '">' +
        '<rect class="ln" x="159" y="' + y + '" width="138" height="44" rx="7" fill="' + DRAWER[i] + '"/>' +
        '<rect class="ln thin" x="167" y="' + (y + 12) + '" width="' + widths[i] + '" height="20" rx="4" fill="#fff"/>' +
        '<text class="cab__label" x="' + (167 + widths[i] / 2) + '" y="' + (y + 26.5) + '" text-anchor="middle">' + t.short + '</text>' +
        '<circle class="ln thin" cx="286" cy="' + (y + 22) + '" r="4.5" fill="#fff"/>' +
        (i === 2
          ? '<g class="al__ghost"><rect class="ln thin copy" x="253.5" y="' + (y + 16) + '" width="17" height="12.5" rx="2" fill="none"/></g>'
          : '') +
        mail(262, y + 22, 0.78, 'al__mail al__mail--' + i) +
        (i < 2 ? '<g class="al__lock al__lock--' + i + '">' + lock(232, y + 23, 1.05, '#FF5A4F') + '</g>' : '') +
        '</g>';
    });
    out +=
      /* 출입증을 읽는 기계 */
      '<rect class="ln thin" x="118" y="184" width="6" height="40" fill="#fff"/>' +
      '<rect class="ln" x="108" y="150" width="26" height="36" rx="5" fill="#fff"/>' +
      '<circle class="ln thin al__light" cx="121" cy="161" r="5" fill="#5CC79D"/>' +
      '<path class="ln thin" fill="none" d="M114 176h14"/>' +
      /* 진짜 관리자 */
      '<g class="al__admin">' + person(58, false) +
      '<text class="al__name" x="58" y="244" text-anchor="middle">' + labels.admin + '</text></g>' +
      /* 가짜 관리자 */
      '<g class="al__fake">' + person(58, true) + '</g>' +
      /* 돈을 내면 열쇠를 준다는 말풍선 */
      '<g class="al__ask"><path class="ln thin" fill="#fff" d="' + BUBBLE + '"/>' +
      '<circle class="ln thin" cx="41" cy="106" r="9" fill="#FFCB2E"/>' +
      '<text class="al__won" x="41" y="110.5" text-anchor="middle">₩</text>' +
      '<path class="ln thin" fill="none" d="M54 106h8m-3-3l3 3l-3 3"/>' +
      '<circle class="ln thin" cx="70" cy="106" r="4.5" fill="none"/>' +
      '<path class="ln thin" fill="none" d="M74.5 106h10M81 106v4.5"/></g>' +
      /* 훈련이 끝났다는 말풍선 */
      '<g class="al__drill"><path class="ln thin" fill="#FFCB2E" d="' + BUBBLE + '"/>' +
      '<text class="al__drilltxt" x="58" y="112" text-anchor="middle">' + labels.drill + '</text></g>' +
      '</svg>';
    return out;
  }

  /* ---------- 6. 공사장 건물 ---------- */
  function sign(y) {
    return (
      '<g class="lot__sign">' +
      '<rect class="ln" x="11" y="' + y + '" width="88" height="30" rx="5" fill="#FFCB2E"/>' +
      lock(27, y + 14, 0.7) +
      '<text class="lot__signtxt" x="66" y="' + (y + 21.5) + '" text-anchor="middle">공사 중</text>' +
      '</g>'
    );
  }

  /* 창문. 불 켜진 창은 장면에 들어올 때 차례로 켜집니다. */
  function windows(rows, cols, w, h, litWhen) {
    var out = '', k = 0;
    rows.forEach(function (y, r) {
      cols.forEach(function (x, c) {
        var lit = litWhen(r, c);
        out +=
          '<rect class="ln thin win' + (lit ? ' win--lit' : '') + '"' + (lit ? ' style="--d:' + (0.25 + k * 0.16).toFixed(2) + 's"' : '') +
          ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (lit ? '#FFE38A' : '#8FA7E8') + '"/>';
        if (lit) k += 1;
      });
    });
    return out;
  }

  var GROUND = '<path d="M0 187H110" stroke="#6F68D8" stroke-width="4"/>';

  var BUILDINGS = {
    bank: function () {
      var cols = [18, 38, 60, 80]
        .map(function (x) {
          return '<rect class="ln" x="' + x + '" y="82" width="12" height="82" fill="#fff"/>';
        })
        .join('');
      return (
        '<path class="ln" fill="#DDD6FF" d="M8 72L55 38L102 72Z"/>' +
        '<circle class="ln thin win--lit" style="--d:.5s" cx="55" cy="59" r="5" fill="#FFCB2E"/>' +
        '<rect class="ln" x="14" y="80" width="82" height="86" fill="#B9AEF5"/>' +
        '<rect class="ln" x="12" y="72" width="86" height="10" fill="#fff"/>' +
        cols +
        '<rect class="ln" x="8" y="164" width="94" height="10" fill="#DDD6FF"/>' +
        '<rect class="ln" x="2" y="174" width="106" height="12" fill="#BDB3FF"/>' +
        sign(106)
      );
    },
    mall: function () {
      var awning = '';
      [0, 1, 2, 3].forEach(function (k) {
        var x = 10 + k * 22.5;
        awning += '<path class="ln" fill="' + (k % 2 ? '#fff' : '#FF8A73') + '" d="M' + x + ' 46h22.5v14a11.25 11.25 0 0 1-22.5 0Z"/>';
      });
      return (
        '<rect class="ln" x="14" y="46" width="82" height="140" rx="5" fill="#FFD9C7"/>' +
        windows([80, 104], [24, 47, 70], 16, 16, function (r, c) { return (r + c) % 2 === 0; }) +
        '<rect class="ln" x="24" y="24" width="62" height="22" rx="5" fill="#fff"/>' +
        '<path class="ln thin" fill="#FFCB2E" d="M47 31h16l-1.5 10h-13Z"/>' +
        '<path class="ln thin" fill="none" d="M51 31v-1.5a4 4 0 0 1 8 0V31"/>' +
        awning +
        '<rect class="ln" x="45" y="164" width="20" height="22" fill="#fff"/>' +
        sign(126)
      );
    },
    messenger: function () {
      return (
        '<rect class="ln" x="14" y="58" width="82" height="128" rx="5" fill="#CFE0FF"/>' +
        windows([72, 98], [24, 47, 70], 16, 16, function (r, c) { return (r + c) % 2 === 1; }) +
        '<path class="ln" fill="#fff" d="M45 18H65a9 9 0 0 1 9 9V37a9 9 0 0 1-9 9H56L48 55V46H45a9 9 0 0 1-9-9V27a9 9 0 0 1 9-9Z"/>' +
        '<circle cx="47" cy="32" r="2.3" fill="' + INK + '"/><circle cx="55" cy="32" r="2.3" fill="' + INK + '"/><circle cx="63" cy="32" r="2.3" fill="' + INK + '"/>' +
        '<rect class="ln" x="45" y="164" width="20" height="22" fill="#fff"/>' +
        sign(126)
      );
    },
    ours: function () {
      var wins = '';
      [78, 106, 134].forEach(function (y) {
        [30, 49, 68].forEach(function (x) {
          wins += '<rect class="ln thin" x="' + x + '" y="' + y + '" width="12" height="16" fill="#FFE38A"/>';
        });
      });
      return (
        '<rect class="lot__plot" x="18" y="58" width="74" height="128" rx="6"/>' +
        '<text class="lot__q" x="55" y="134" text-anchor="middle">?</text>' +
        '<g class="lot__lit">' +
        '<rect class="ln" x="18" y="58" width="74" height="128" rx="6" fill="#FFF3C4"/>' +
        wins +
        '<rect class="ln" x="45" y="162" width="20" height="24" fill="#fff"/>' +
        '<circle class="ln" cx="55" cy="38" r="17" fill="#FFCB2E"/>' +
        lock(55, 36, 0.85) +
        '</g>'
      );
    }
  };

  function building(id) {
    return (
      '<svg class="lot__svg" viewBox="0 0 110 190" aria-hidden="true" focusable="false">' +
      BUILDINGS[id]() +
      GROUND +
      '</svg>'
    );
  }

  S.illust = { envelope: envelope, road: road, letter: letter, shelf: shelf, alarm: alarm, building: building };
})();
