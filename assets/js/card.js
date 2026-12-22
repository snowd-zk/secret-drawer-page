/* 보관 성향 카드와 공유 미리보기(OG) 이미지를 캔버스로 그립니다.
   서버를 거치지 않고 브라우저 안에서만 만듭니다. */
(function () {
  'use strict';
  var S = (window.SEORAP = window.SEORAP || {});
  var INK = '#1D1B4B';
  var SOFT = 'rgba(29,27,75,.74)';
  var DRAWER_FILL = ['#8FE0BE', '#9DB2FF', '#FFD75E'];
  var FALLBACK = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

  function D(px) { return '400 ' + px + 'px "Do Hyeon",' + FALLBACK; }
  function B(px) { return '400 ' + px + 'px "Gowun Dodum",' + FALLBACK; }

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function box(c, x, y, w, h, r, fill, lw) {
    rr(c, x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = INK;
      c.lineJoin = 'round';
      c.stroke();
    }
  }

  function text(c, s, x, y, font, align, color) {
    c.font = font;
    c.fillStyle = color || INK;
    c.textAlign = align || 'center';
    c.textBaseline = 'alphabetic';
    c.fillText(s, x, y);
  }

  function paper(c, cx, cy, w, h, deg, fill, lw) {
    c.save();
    c.translate(cx, cy);
    c.rotate((deg * Math.PI) / 180);
    box(c, -w / 2, -h / 2, w, h, w * 0.08, fill, lw);
    c.strokeStyle = INK;
    c.lineWidth = lw * 0.8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-w * 0.28, -h * 0.2);
    c.lineTo(w * 0.28, -h * 0.2);
    c.stroke();
    c.restore();
  }

  function lockIcon(c, cx, cy, s) {
    c.lineWidth = 3.2 * s;
    c.strokeStyle = INK;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - 6 * s, cy - 3 * s);
    c.lineTo(cx - 6 * s, cy - 8 * s);
    c.arc(cx, cy - 8 * s, 6 * s, Math.PI, 0);
    c.lineTo(cx + 6 * s, cy - 3 * s);
    c.stroke();
    box(c, cx - 10 * s, cy - 3 * s, 20 * s, 15 * s, 3.5 * s, '#fff', 3.2 * s);
    c.beginPath();
    c.arc(cx, cy + 4.5 * s, 2 * s, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
  }

  /* 서랍장: open 배열에 든 칸은 앞으로 빠져나와 종이가 보입니다. */
  function chest(c, x, y, w, open, labels) {
    var h = w * 0.98;
    var r = w * 0.07;
    var pad = w * 0.065;
    var dh = (h - pad * 4) / 3;
    var lw = Math.max(4, w * 0.016);

    box(c, x + w * 0.12, y + h - 8, w * 0.1, w * 0.075, 5, INK, 0);
    box(c, x + w * 0.78, y + h - 8, w * 0.1, w * 0.075, 5, INK, 0);
    box(c, x, y + w * 0.025, w, h, r, INK, 0);
    box(c, x, y, w, h, r, '#fff', lw);

    for (var i = 0; i < 3; i++) {
      var dy = y + pad + i * (dh + pad);
      var isOpen = open.indexOf(i) >= 0;
      var fx = x + pad;
      var fw = w - pad * 2;
      var fy = dy;
      if (isOpen) {
        paper(c, x + w * 0.36, dy - dh * 0.02, w * 0.2, dh * 0.62, -7, '#fff', lw * 0.8);
        paper(c, x + w * 0.56, dy + dh * 0.02, w * 0.2, dh * 0.62, 6, '#FF8A73', lw * 0.8);
        paper(c, x + w * 0.74, dy - dh * 0.01, w * 0.16, dh * 0.56, -3, '#fff', lw * 0.8);
        fx = x - pad * 0.45;
        fw = w + pad * 0.9;
        fy = dy + dh * 0.16;
        box(c, fx, fy + w * 0.022, fw, dh, r * 0.6, INK, 0);
      }
      box(c, fx, fy, fw, dh, r * 0.6, DRAWER_FILL[i], lw);
      var lh = dh * 0.46;
      var lwid = dh * 1.3;
      var lx = fx + dh * 0.28;
      var ly = fy + (dh - lh) / 2;
      box(c, lx, ly, lwid, lh, lh * 0.16, '#fff', lw * 0.7);
      text(c, labels[i], lx + lwid / 2, ly + lh * 0.76, D(lh * 0.72));
      c.beginPath();
      c.arc(fx + fw - dh * 0.5, fy + dh / 2, dh * 0.14, 0, Math.PI * 2);
      c.fillStyle = '#fff';
      c.fill();
      c.lineWidth = lw * 0.8;
      c.strokeStyle = INK;
      c.stroke();
    }
  }

  /* 라벨판: "먼저 챙길 것 | 대화·사진" */
  function plate(c, x, cy, label, value, align, scale) {
    var s = scale || 1;
    var lf = B(34 * s);
    var vf = D(48 * s);
    c.font = lf;
    var lwid = label ? c.measureText(label).width : 0;
    c.font = vf;
    var vwid = c.measureText(value).width;
    var gap = label ? 22 * s : 0;
    var padX = 36 * s;
    var w = lwid + gap + vwid + padX * 2;
    var h = 88 * s;
    var left = align === 'left' ? x : x - w / 2;
    box(c, left, cy - h / 2 + 8 * s, w, h, 18 * s, INK, 0);
    box(c, left, cy - h / 2, w, h, 18 * s, '#fff', 6 * s);
    if (label) text(c, label, left + padX, cy + 12 * s, lf, 'left', SOFT);
    text(c, value, left + padX + lwid + gap, cy + 16 * s, vf, 'left');
  }

  function envelopeArt(c, x, y, w) {
    var h = w * 0.6;
    var lw = 7;
    // 봉투 뒤로 삐져나온 말풍선
    box(c, x + w * 0.5, y - h * 0.42, w * 0.46, h * 0.5, 26, '#FFCB2E', lw);
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + w * 0.58, y - h * 0.26);
    c.lineTo(x + w * 0.88, y - h * 0.26);
    c.moveTo(x + w * 0.58, y - h * 0.12);
    c.lineTo(x + w * 0.78, y - h * 0.12);
    c.stroke();
    // 봉투
    box(c, x, y + 12, w, h, 20, INK, 0);
    box(c, x, y, w, h, 20, '#fff', lw);
    c.beginPath();
    c.moveTo(x + 4, y + h - 10);
    c.lineTo(x + w * 0.5, y + h * 0.5);
    c.lineTo(x + w - 4, y + h - 10);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 6, y + 4);
    c.lineTo(x + w * 0.5, y + h * 0.62);
    c.lineTo(x + w - 6, y + 4);
    c.closePath();
    c.fillStyle = '#DCE8FF';
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(x + w * 0.5, y + h * 0.52, w * 0.085, 0, Math.PI * 2);
    c.fillStyle = '#FFCB2E';
    c.fill();
    c.stroke();
    lockIcon(c, x + w * 0.5, y + h * 0.515, w * 0.0036);
  }

  function shortLabels() {
    return S.content.terms.map(function (d) { return d.short; });
  }

  function drawCard(cv, id) {
    var T = S.content, C = S.config, p = T.personas[id];
    var W = 1080, H = 1350;
    cv.width = W;
    cv.height = H;
    var c = cv.getContext('2d');
    c.fillStyle = p.bg;
    c.fillRect(0, 0, W, H);
    rr(c, 30, 30, W - 60, H - 60, 44);
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();

    text(c, C.productName, 92, 132, D(48), 'left');
    text(c, T.result.cardTitle, W - 92, 130, B(36), 'right', SOFT);

    chest(c, 300, 196, 480, p.open, shortLabels());

    text(c, p.pre, W / 2, 800, D(66));
    text(c, p.name, W / 2, 940, D(144));
    text(c, p.desc, W / 2, 1016, B(40));
    plate(c, W / 2, 1110, T.result.firstLabel, p.first);

    text(c, T.fixedLine, W / 2, 1232, B(32));
    text(c, '기준일 ' + C.asOf, W / 2, 1280, B(26), 'center', SOFT);
    return cv;
  }

  function drawOg(cv, id) {
    var T = S.content, C = S.config, p = id ? T.personas[id] : null;
    var W = 1200, H = 630;
    cv.width = W;
    cv.height = H;
    var c = cv.getContext('2d');
    c.fillStyle = p ? p.bg : '#CFE6FF';
    c.fillRect(0, 0, W, H);
    rr(c, 22, 22, W - 44, H - 44, 36);
    c.lineWidth = 7;
    c.strokeStyle = INK;
    c.stroke();
    text(c, C.productName, 84, 118, D(42), 'left');

    if (p) {
      text(c, p.pre, 84, 262, D(56), 'left');
      text(c, p.name, 80, 398, D(136), 'left');
      plate(c, 84, 496, '', T.result.compare, 'left', 0.92);
      chest(c, 770, 132, 330, p.open, shortLabels());
    } else {
      T.hook.title.forEach(function (line, i) {
        text(c, line, 84, 256 + i * 90, D(72), 'left');
      });
      text(c, C.tagline, 84, 524, B(32), 'left', SOFT);
      envelopeArt(c, 742, 250, 360);
    }
    return cv;
  }

  function allText() {
    var T = S.content, C = S.config, out = [C.productName, C.tagline, C.asOf, T.fixedLine, '기준일 0123456789-'];
    Object.keys(T.personas).forEach(function (k) {
      var p = T.personas[k];
      out.push(p.pre, p.name, p.desc, p.first);
    });
    out.push(T.result.cardTitle, T.result.firstLabel, T.result.compare, T.hook.title.join(''));
    T.terms.forEach(function (d) { out.push(d.short); });
    return out.join(' ');
  }

  /* 웹폰트가 준비된 뒤에 그려야 글꼴이 바뀌지 않습니다. 2.5초 안에 안 오면 기본 글꼴로 그립니다. */
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = allText();
    var wait = new Promise(function (res) { setTimeout(res, 2500); });
    var load = Promise.all([
      document.fonts.load('40px "Do Hyeon"', t),
      document.fonts.load('40px "Gowun Dodum"', t)
    ]).catch(function () {});
    return Promise.race([load, wait]);
  }

  var cache = {};
  function blob(id) {
    if (cache[id]) return cache[id];
    cache[id] = fonts().then(function () {
      var cv = drawCard(document.createElement('canvas'), id);
      return new Promise(function (res) {
        if (cv.toBlob) cv.toBlob(function (b) { res(b); }, 'image/png');
        else res(null);
      });
    });
    return cache[id];
  }

  var urls = {};
  function url(id) {
    if (urls[id]) return Promise.resolve(urls[id]);
    return blob(id).then(function (b) {
      urls[id] = b ? URL.createObjectURL(b) : '';
      return urls[id];
    });
  }

  S.card = { drawCard: drawCard, drawOg: drawOg, fonts: fonts, blob: blob, url: url };
})();
