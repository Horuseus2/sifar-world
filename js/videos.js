/* Sifar's World: videos page. Island cinema, dealt phones, the turning phone, big screens, player. */
(function () {
  'use strict';
  var SW = window.SW, $ = SW.$, $$ = SW.$$, mk = SW.mk, rng = SW.rng, doc = document, reduced = SW.reduced;
  var FILMS = [
    { id: 'apple', tall: true, sec: 72.5, title: 'Why iPhones stopped coming with a charger' },
    { id: 'chips', tall: true, sec: 71.6, title: 'Why your chip bag looks half empty' },
    { id: 'creams', tall: true, sec: 51.1, title: 'The false bottom in your face cream' },
    { id: 'beats', sec: 537.9, title: 'The headphones built to feel expensive' },
    { id: 'cryptoqueen', sec: 465.3, title: 'The Hunt for the Cryptoqueen' }
  ];
  var DIR = 'assets/vid/', EVERY = 1000; // SW.loop at this rate runs on every screen refresh
  function film(id) { return FILMS.filter(function (f) { return f.id === id; })[0]; }
  // easing that feels the same at 60, 120 or 165 frames a second
  function ease(dt, rate) { return 1 - Math.exp(-Math.min(.1, dt || .016) * rate); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function span(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function pinned(r, vh) { return clamp(-r.top / Math.max(1, r.height - vh), 0, 1); }
  function onSee(el, fn, th) { new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); } }, { threshold: th || .3 }).observe(el); }
  function phone() { return innerWidth <= 820; }
  if (reduced) doc.documentElement.classList.add('calm');

  /* One scroll driver for the page. Handlers only run while their element is near the screen. */
  var jobs = [], lastY = -1, lastW = 0, lastH = 0;
  function track(el, fn) { jobs.push({ el: el, fn: fn }); }
  (function run() {
    var y = window.scrollY;
    if (y !== lastY || innerWidth !== lastW || innerHeight !== lastH) {
      lastY = y; lastW = innerWidth; lastH = innerHeight;
      var vh = innerHeight, rects = jobs.map(function (j) { return j.el.getBoundingClientRect(); });
      jobs.forEach(function (j, i) { var r = rects[i]; if (r.bottom > -200 && r.top < vh + 200) j.fn(r, vh); });
    }
    requestAnimationFrame(run);
  })();

  /* ================= SILENT PREVIEW LOOPS ================= */
  // want(true) loads the clip the first time and plays it; the poster stays up until a frame is ready
  var previews = [], theatreOpen = false;
  function preview(box, id, onLive) {
    var v = null, wanted = false, seen = false, me;
    function make() {
      if (v || reduced) return;
        v = doc.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = DIR + id + '-loop.mp4';
        v.addEventListener('playing', function () { v.classList.add('on'); if (onLive) onLive(true); });
        v.addEventListener('pause', function () { if (onLive) onLive(false); });
        var im = $('img', box); if (im) im.insertAdjacentElement('afterend', v); else box.appendChild(v);
        me.video = v;
    }
    function sync() {
      var go = wanted && seen && !theatreOpen && !doc.hidden && !reduced;
      if (go) make();
      if (!v) return;
      if (go) { if (v.paused) { var q = v.play(); if (q) q.catch(function () { }); } } else if (!v.paused) v.pause();
    }
    me = { video: null, want: function (on) { if (on !== wanted) { wanted = on; sync(); } }, sync: sync };
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: .15 }).observe(box);
    // fetch the clip while it is still off screen, so nothing heavy happens mid scroll
    new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); setTimeout(make, 120 * (previews.indexOf(me) % 4)); } }, { rootMargin: '120% 0px' }).observe(box);
    previews.push(me); return me;
  }
  function syncAll() { previews.forEach(function (p) { p.sync(); }); }
  doc.addEventListener('visibilitychange', syncAll);

  /* ================= ISLAND CINEMA ================= */
  (function () {
    var cv = $('#cinema'); if (!cv) return;
    var P = SW.blockPal;
    P.frame = { top: ['#3a3d52', '#474b64', '#303346'], side: ['#2a2d3f', '#1d1f2e'] };
    P.seat = { top: ['#ef4a52', '#ff6a70', '#dc3a44'], side: ['#c22f39', '#93202a'] };
    P.box = { top: ['#fff3c4', '#ffffff', '#ffe58a'], side: ['#f4f4f4', '#e5484d'] };
    var c = cv.getContext('2d'), W = cv.width, H = cv.height, OX = W / 2 - 4, OY = 62, r = rng(31), SPR = {}, back = [], front = [], i;
    function spr(t) { var k = t + (r() * 3 | 0); return SPR[k] || (SPR[k] = SW.makeBlock(t, 4 + k.charCodeAt(k.length - 1) * 7)); }
    function px(x, y) { return OX + (x - y) * 8; }
    function py(x, y, z) { return OY + (x + y) * 4 - z * 8; }
    function add(list, x, y, z, t) { list.push({ x: x, y: y, z: z, s: spr(t), key: (x + y) * 100 + z }); }
    for (var x = 0; x < 11; x++) for (var y = 0; y < 11; y++) {
      var d = Math.hypot(x - 5, y - 5) + (r() - .5) * .5; if (d > 5.6 && !(y === 1 && x >= 1 && x <= 9)) continue;
      var dep = Math.max(1, Math.round((5.9 - d) * 1.05));
      for (var z = -dep; z <= 0; z++) add(back, x, y, z, z === 0 ? 'grass' : z > -2 ? 'dirt' : (r() < .1 ? 'gold' : 'stone'));
    }
    for (x = 1; x <= 9; x++) for (z = 1; z <= 6; z++) add(back, x, 1, z, 'frame');
    [[3, 5], [5, 5], [7, 5], [2, 7], [4, 7], [6, 7]].forEach(function (q) { add(front, q[0], q[1], 1, 'seat'); });
    add(front, 8, 8, 1, 'box');
    function byDepth(a, b) { return a.key - b.key || a.x - b.x; }
    back.sort(byDepth); front.sort(byDepth);
    // the island never changes, so it is drawn once and reused
    function bake(list) { var o = mk(W, H), q = o.getContext('2d'); list.forEach(function (b) { q.drawImage(b.s, px(b.x, b.y) - 8, py(b.x, b.y, b.z)); }); return o; }
    var A = bake(back), pop = [], fizz = 0, ch = 0, order = ['beats', 'chips', 'cryptoqueen', 'apple', 'creams'], next = 0, seen = false;
    var folk = ['#3d8bfd', '#22c55e', '#f6c945', '#b06bff', '#ff8fb0', '#5ee6e0'].map(function (col, n) {
      return SW.sprite(['.HHHH.', 'HHHHHH', 'HHHHHH', '.SSSS.', 'BBBBBB', 'BBBBBB'], { H: ['#2a1d18', '#4a2f1e', '#1b1b1f'][n % 3], S: ['#e2a678', '#a86b45', '#f0c39a'][n % 3], B: col });
    });
    // the picture: a live clip shrunk to 72 x 40 pixels
    var SX = 72, SY = 40, buf = mk(SX, SY), b = buf.getContext('2d');
    var hold = doc.createElement('div'), clips = {}, stills = {};
    hold.style.cssText = 'position:absolute;width:2px;height:2px;opacity:0;pointer-events:none;overflow:hidden'; cv.parentNode.appendChild(hold);
    function tune(n) {
      ch = (n + order.length) % order.length; fizz = reduced ? 0 : .45; next = 9;
      var id = order[ch]; if (!stills[id]) { stills[id] = new Image(); stills[id].src = DIR + id + '.webp'; }
      order.forEach(function (k, i) { if (clips[k]) clips[k].want(i === ch); });
      if (!clips[id]) { clips[id] = preview(hold, id); clips[id].want(true); }
    }
    function picture() {
      var id = order[ch], v = clips[id] && clips[id].video, src = v && v.readyState > 1 ? v : stills[id], w = src && (src.videoWidth || src.naturalWidth), h = src && (src.videoHeight || src.naturalHeight);
      if (!w) return;
      var sh = Math.min(h, w * SY / SX), sw = sh * SX / SY; b.drawImage(src, (w - sw) / 2, (h - sh) * .5, sw, sh, 0, 0, SX, SY);
    }
    tune(0); cv.addEventListener('click', function () { tune(ch + 1); burst(16); SW.sfx.pop(); var hint = $('#cinemaHint'); if (hint) hint.textContent = 'Channel ' + (ch + 1) + ' of ' + order.length + ': ' + (film(order[ch]).tall ? 'short form' : 'long form'); });
    function burst(n) { if (!reduced) while (n--) pop.push({ x: px(8, 8) + (Math.random() * 8 - 4), y: py(8, 8, 2) + 4, vx: (Math.random() - .5) * 44, vy: -46 - Math.random() * 50, l: 1.5, c: Math.random() < .4 ? '#ffe58a' : '#fffaf0' }); }
    SW.loop(cv, function (t, dt) {
      if (!reduced && (next -= dt) < 0) tune(ch + 1);
      picture();
      if (fizz > 0) { fizz -= dt; for (i = 0; i < 360; i++) { var g = Math.random() * 255 | 0; b.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; b.fillRect(Math.random() * SX | 0, Math.random() * SY | 0, 3, 1); } }
      c.clearRect(0, 0, W, H); c.drawImage(A, 0, 0);
      // screen on the front face of the wall: each column steps down one pixel every two
      var x0 = px(1, 2), y0 = py(1, 2, 7) + 4;
      for (i = 0; i < SX; i++) c.drawImage(buf, i, 0, 1, SY, x0 + i, y0 + (i >> 1), 1, SY);
      // light from the screen on the grass: the picture itself, thrown forward and faint
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13;
      for (var row = 0; row < 3; row++) {
        var e0 = 4.5 + row * 1.5; c.save(); c.beginPath(); c.moveTo(px(1.5, 2.2), py(1.5, 2.2, 1)); c.lineTo(px(9.5, 2.2), py(9.5, 2.2, 1)); c.lineTo(px(9 - row * .3, e0), py(9 - row * .3, e0, 1)); c.lineTo(px(2 + row * .3, e0), py(2 + row * .3, e0, 1)); c.clip();
        c.drawImage(buf, 20, 8, 32, 24, px(2, 8), py(1, 2, 1), 150, 80); c.restore();
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      front.forEach(function (q, n) {
        c.drawImage(q.s, px(q.x, q.y) - 8, py(q.x, q.y, q.z));
        if (n < folk.length) c.drawImage(folk[n], px(q.x, q.y) - 3, py(q.x, q.y, q.z) - 1 - (Math.sin(t * 2.2 + n * 1.7) > .55 ? 1 : 0));
      });
      if (!reduced && Math.random() < dt * 3) burst(1);
      pop = pop.filter(function (q) { q.l -= dt; q.vy += 150 * dt; q.x += q.vx * dt; q.y += q.vy * dt; return q.l > 0; });
      pop.forEach(function (q) { c.globalAlpha = clamp(q.l * 2, 0, 1); c.fillStyle = q.c; c.fillRect(q.x | 0, q.y | 0, 2, 2); }); c.globalAlpha = 1;
    }, 30);
  })();

  /* ================= BLOCK COUNTS: ONE BLOCK IS TEN SECONDS ================= */
  function fill(el, n) { var h = ''; for (var i = 0; i < n; i++) h += '<i style="--n:' + i + '"></i>'; el.innerHTML = h; }
  $$('.blocks').forEach(function (el) { fill(el, +el.dataset.blocks); onSee(el, function () { el.classList.add('in'); }, .4); });
  $$('.strip').forEach(function (el) {
    var id = el.dataset.strip, n = Math.round(film(id).sec / 10); fill(el, n);
    var list = $$('.chapter[data-play="' + id + '"]'), bits = $$('i', el);
    onSee(el, function () { el.classList.add('in'); setTimeout(function () { el.classList.add('set'); }, n * 14 + 600); }, .2);
    list.forEach(function (b, i) {
      var from = Math.round(+b.dataset.at / 10), to = list[i + 1] ? Math.round(+list[i + 1].dataset.at / 10) : n;
      function on() { el.classList.add('pick'); bits.forEach(function (q, k) { q.classList.toggle('hit', k >= from && k < to); }); }
      function off() { el.classList.remove('pick'); bits.forEach(function (q) { q.classList.remove('hit'); }); }
      b.addEventListener('mouseenter', on); b.addEventListener('focus', on); b.addEventListener('mouseleave', off); b.addEventListener('blur', off);
    });
  });
  $$('.chapter').forEach(function (b, i) { b.style.setProperty('--i', i % 4); onSee(b, function () { b.classList.add('in'); setTimeout(function () { b.style.transitionDelay = '0s'; }, 1200); }, .1); });

  /* ================= BLOCK DISSOLVES BETWEEN SECTIONS ================= */
  $$('.dissolve').forEach(function (el, di) {
    var cv = $('canvas', el), c = cv.getContext('2d', { alpha: false }), key = '', was = -1, cells, cols, rows, S;
    function build() {
      var w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), r = rng(500 + di);
      key = w + 'x' + h; cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      rows = 5; S = h / rows; cols = Math.ceil(w / S); cells = [];
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) cells.push({ x: x, y: y, at: (rows - 1 - y) / rows * .52 + r() * .34 });
    }
    track(el, function (rect, vh) {
      if (key !== el.clientWidth + 'x' + el.clientHeight) { build(); was = -1; }
      var p = reduced ? 1 : clamp((vh - rect.top) / (vh * .72 + rect.height * .5), 0, 1);
      if (p === was) return; was = p;
      c.fillStyle = el.dataset.from; c.fillRect(0, 0, el.clientWidth, el.clientHeight);
      cells.forEach(function (q) {
        var k = clamp((p - q.at) / .15, 0, 1); if (!k) return;
        var e = k === 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 3), s = (S + 1) * e, x = q.x * S + (S - s) / 2, y = q.y * S + (S - s) / 2 + (1 - k) * 26;
        c.fillStyle = el.dataset.to; c.fillRect(x, y, s, s);
        if (k < 1) { c.fillStyle = 'rgba(255,255,255,' + (1 - k) * .3 + ')'; c.fillRect(x, y, s, s * .14); }
      });
    });
  });

  /* ================= SHORT FORMS ================= */
  (function () {
    var sec = $('#shorts'), row = $('#reelRow'); if (!sec) return;
    var cards = $$('.short', row).map(function (el, i) {
      var o = { el: el, cap: $('.short__cap', el), shade: $('.short__screen', el).appendChild(doc.createElement('span')), hover: false, x: 0, y: 0, r: 0, s: 0, k: 1, i: i };
      o.pv = preview($('.short__screen', el), el.dataset.film, function (on) { el.classList.toggle('live', on); });
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { o.hover = true; } });
      el.addEventListener('pointerleave', function () { o.hover = false; });
      return o;
    }), target = 0, focus = -1, wide = 0, small = phone();
    track(sec, function (r, vh) { target = pinned(r, vh); });
    function measure() { wide = row.clientWidth / 3; small = phone(); if (small || reduced) cards.forEach(function (o) { o.el.style.transform = o.el.style.zIndex = o.cap.style.opacity = o.cap.style.transform = o.shade.style.opacity = ''; }); }
    window.addEventListener('resize', measure); measure();
    var p = 0;
    SW.loop(sec, function (t, dt) {
      if (small || reduced) {
        // phones: the card nearest the middle is the live one, its neighbours sit back a little
        var L = row.scrollLeft, mid = L + row.clientWidth / 2, best = 0, near = 1e9, off = cards.map(function (o) { return o.el.offsetLeft + o.el.offsetWidth / 2 - mid; });
        off.forEach(function (d, i) { if (Math.abs(d) < near) { near = Math.abs(d); best = i; } });
        cards.forEach(function (o, i) {
          if (small && !reduced) { var q = clamp(off[i] / o.el.offsetWidth, -1.2, 1.2); o.el.style.transform = 'perspective(900px) rotateY(' + (q * -22).toFixed(2) + 'deg) scale(' + (1 - Math.abs(q) * .1).toFixed(3) + ')'; }
          o.pv.want(i === best);
        });
        return;
      }
      p = Math.abs(target - p) < .0004 ? target : lerp(p, target, ease(dt, 14));
      var out = smooth(span(p, .02, .34)), f = p < .36 ? -1 : Math.min(2, (p - .36) / .54 * 3 | 0);
      if (p > .97) f = 2; focus = f;
      cards.forEach(function (o, i) {
        var n = i - 1, on = f < 0 ? 0 : (i === f ? 1 : -1), a = ease(dt, 7);
        o.x = -n * wide * (1 - out) + n * 34 * (1 - out); o.r = n * 9 * (1 - out); o.y = Math.abs(n) * 26 * (1 - out);
        o.k = lerp(o.k, on > 0 ? 1.06 : on < 0 ? .93 : 1, a); o.s = lerp(o.s, on < 0 && !o.hover ? 1 : 0, a);
        o.el.style.transform = 'translate3d(' + o.x.toFixed(2) + 'px,' + o.y.toFixed(2) + 'px,0) rotate(' + o.r.toFixed(2) + 'deg) scale(' + o.k.toFixed(4) + ')';
        o.shade.style.opacity = (o.s * .5).toFixed(3); o.el.style.zIndex = i === (f < 0 ? 1 : f) ? 3 : 1;
        var c = smooth(span(out, .72, 1)); o.cap.style.opacity = (c * (1 - o.s * .4)).toFixed(3); o.cap.style.transform = 'translateY(' + ((1 - c) * 26).toFixed(1) + 'px)';
        o.pv.want(o.hover || i === (f < 0 ? 1 : f));
      });
    }, EVERY);
  })();

  /* ================= THE PHONE TURNS SIDEWAYS ================= */
  (function () {
    var sec = $('.turn'), dev = $('.turn__dev'); if (!sec || reduced) return;
    var tall = $('.turn__s'), wideEl = $('.turn__l'), says = $$('.turn__say p'), target = 0, p = 0, was = -1, pv = preview(wideEl, 'cryptoqueen');
    var small = .4, busy = false;
    function fit() { var h = innerHeight - 68, w = dev.offsetWidth; small = Math.min(1, h * .68 / w); was = -1; }
    window.addEventListener('resize', fit); fit();
    track(sec, function (r, vh) { target = pinned(r, vh); });
    SW.loop(sec, function (t, dt) {
      p = Math.abs(target - p) < .0004 ? target : lerp(p, target, ease(dt, 12)); if (p === was) return; was = p;
      var turn = smooth(span(p, .26, .6)), grow = smooth(span(p, .34, .72)), up = 1 - smooth(span(p, 0, .1));
      dev.style.transform = 'translate3d(0,' + (up * 60).toFixed(1) + 'px,0) rotate(' + ((1 - turn) * 90).toFixed(2) + 'deg) scale(' + lerp(small, 1, grow).toFixed(4) + ')';
      var mix = smooth(span(p, .4, .56)); wideEl.style.opacity = mix.toFixed(3); tall.style.opacity = mix > .99 ? 0 : 1;
      pv.want(mix > .2);
      [[-.1, .2], [.24, .56], [.64, 2]].forEach(function (q, i) {
        var a = smooth(span(p, q[0], q[0] + .06)) * (1 - smooth(span(p, q[1] - .05, q[1])));
        says[i].style.opacity = a.toFixed(3); says[i].style.transform = 'translateY(' + (p < q[1] - .05 ? (1 - a) * 30 : (a - 1) * 30).toFixed(1) + 'px)';
      });
    }, EVERY);
  })();

  /* ================= LONG FORMS ================= */
  $$('.screen').forEach(function (el, si) {
    var id = el.dataset.film, frame = $('.screen__frame', el), tilt = $('.screen__tilt', el), glow = $('.screen__glow', el), still = $('img', frame);
    var pv = preview(frame, id, function (on) { el.classList.toggle('live', on); });
    // the room glows with the colours on the screen
    var g = glow.getContext('2d'), GW = glow.width, GH = glow.height, mask = g.createRadialGradient(16, 16, 3, 16, 16, 16), soft = mk(GW, GH), s = soft.getContext('2d'), wait = 0;
    mask.addColorStop(0, 'rgba(0,0,0,1)'); mask.addColorStop(.7, 'rgba(0,0,0,.8)'); mask.addColorStop(1, 'rgba(0,0,0,0)');
    SW.loop(el, function (t, dt) {
      if ((wait -= dt) > 0) return; wait = .045;
      var v = pv.video, src = v && v.readyState > 1 ? v : still; if (!(src.videoWidth || src.naturalWidth)) return;
      s.globalAlpha = .14; s.drawImage(src, 4, 3, GW - 8, GH - 6);
      g.globalCompositeOperation = 'copy'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(soft, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.setTransform(GW / 32, 0, 0, GH / 32, 0, 0); g.fillStyle = mask; g.fillRect(0, 0, 32, 32);
    }, EVERY);
    // a curtain made of blocks falls away
    var cur = $('.screen__curtain', frame), c = cur.getContext('2d'), COLS = 16, ROWS = 9, r = rng(70 + si), cells = [], T = 64, pal = id === 'beats' ? ['#1d4fd8', '#1a46c2', '#2459ea', '#1739a3'] : ['#b3141f', '#9c101a', '#c91c28', '#7f0c15'];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) cells.push({ x: x, y: y, c: pal[r() * 4 | 0], at: Math.abs(x - 7.5) / 7.5 * .55 + (ROWS - y) / ROWS * .3 + r() * .2, spin: (r() - .5) * 1.6 });
    cur.width = COLS * T; cur.height = ROWS * T;
    function draw(tm) {
      var left = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cur.width, cur.height);
      cells.forEach(function (q) {
        var k = clamp((tm - q.at) / .75, 0, 1); if (k === 1) return; left++;
        var e = k * k, z = 1 - e * .75, a = e * q.spin; c.globalAlpha = 1 - e;
        c.setTransform(Math.cos(a) * z, Math.sin(a) * z, -Math.sin(a) * z, Math.cos(a) * z, (q.x + .5) * T, (q.y + .5) * T + e * 260);
        c.fillStyle = q.c; c.fillRect(-T / 2, -T / 2, T + .6, T + .6); c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(-T / 2, -T / 2, T, 7); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-T / 2, T / 2 - 8, T, 8);
      });
      return left;
    }
    if (reduced) cur.style.display = 'none';
    else {
      draw(0);
      onSee(el, function () {
        pv.want(true); var t0 = performance.now() + 150;
        (function go(now) { if (draw(Math.max(0, (now - t0) / 1000))) requestAnimationFrame(go); else cur.style.display = 'none'; })(t0);
      }, .5);
      track(el, function (rect, vh) { var q = smooth(clamp((vh - rect.top) / (vh * .85), 0, 1)); tilt.style.transform = 'rotateX(' + ((1 - q) * 26).toFixed(2) + 'deg) scale(' + (.86 + q * .14).toFixed(4) + ')'; });
    }
  });

  /* ================= THE PLAYER ================= */
  (function () {
    var th = $('#theatre'), stage = $('#thStage'), title = $('#thTitle'), fmt = $('#thFmt'), chaps = $('#thChaps'), shut = $('#thClose'), v = null, now = null, from = null, marks = [], lit = -1, fly = null;
    function musicOff() { var bm = $('#btnMusic'); if (bm && !bm.classList.contains('off')) bm.click(); }
    function drop() { if (!v) return; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); v = null; stage.textContent = ''; }
    function mark() { var t = v ? v.currentTime : 0, k = -1; marks.forEach(function (m, i) { if (t >= m.at - .3) k = i; }); if (k === lit) return; lit = k;
      marks.forEach(function (m, i) { m.b.classList.toggle('on', i === k); });
      if (marks[k]) chaps.scrollTo({ left: marks[k].b.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
    }
    function load(id, at) {
      var f = film(id); now = f; drop();
      th.classList.toggle('tall', !!f.tall); th.classList.toggle('wide', !f.tall);
      title.textContent = f.title; fmt.textContent = f.tall ? 'Short form' : 'Long form'; fmt.className = 'fmt ' + (f.tall ? 'fmt--s' : 'fmt--l');
      v = doc.createElement('video'); v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.poster = DIR + id + '.webp'; v.setAttribute('aria-label', f.title);
      var mine = v;
      v.addEventListener('play', musicOff); v.addEventListener('timeupdate', mark); v.addEventListener('seeked', mark);
      v.addEventListener('error', function () { if (mine !== v) return; var m = doc.createElement('p'); m.textContent = 'This video could not load. Please check your connection and try again.'; stage.appendChild(m); });
      if (at) v.addEventListener('loadedmetadata', function () { mine.currentTime = at; }, { once: true });
      v.src = DIR + id + '.mp4'; stage.appendChild(v);
      var q = v.play(); if (q) q.catch(function () { });
      chaps.textContent = ''; marks = $$('.chapter[data-play="' + id + '"]').map(function (c) {
        var b = doc.createElement('button'), s = +c.dataset.at; b.type = 'button'; b.textContent = (s / 60 | 0) + ':' + ('0' + s % 60).slice(-2) + ' ' + $('b', c).textContent;
        b.addEventListener('click', function () { v.currentTime = s; v.play(); SW.sfx.click(); }); chaps.appendChild(b); return { at: s, b: b };
      });
      lit = -1; mark();
    }
    function hop(d) { load(FILMS[(FILMS.indexOf(now) + d + FILMS.length) % FILMS.length].id); SW.sfx.whoosh(); }
    // the video grows out of the picture that was clicked, and shrinks back into it
    function shape(el) {
      var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); if (!a.width || a.bottom < 0 || a.top > innerHeight) return null;
      return 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')';
    }
    function pic(btn) { return $('.short__screen, .chapter__img', btn) || (btn.classList.contains('screen__frame') ? btn : $('.screen__frame', btn.closest('.feature') || doc) || btn); }
    function open(btn) {
      from = btn; theatreOpen = true; syncAll(); if (SW.lenis) SW.lenis.stop(); else doc.body.style.overflow = 'hidden';
      load(btn.dataset.play, +btn.dataset.at || 0); th.classList.add('on'); th.setAttribute('aria-hidden', 'false'); th.scrollTop = 0; SW.sfx.whoosh();
      var s = !reduced && stage.animate && shape(pic(btn)); if (fly) fly.cancel();
      if (s) fly = stage.animate([{ transform: s, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
      shut.focus({ preventScroll: true });
    }
    function close() {
      if (!theatreOpen) return; if (v) v.pause();
      var s = !reduced && stage.animate && now.id === from.dataset.play && shape(pic(from));
      if (s) { fly = stage.animate([{ transform: 'none', opacity: 1 }, { transform: s, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }); }
      th.classList.remove('on'); th.setAttribute('aria-hidden', 'true'); theatreOpen = false; if (SW.lenis) SW.lenis.start(); else doc.body.style.overflow = '';
      from.focus({ preventScroll: true });
      setTimeout(function () { if (theatreOpen) return; drop(); if (fly) { fly.cancel(); fly = null; } syncAll(); }, 460);
    }
    $$('[data-play]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    shut.addEventListener('click', close); $('#thPrev').addEventListener('click', function () { hop(-1); }); $('#thNext').addEventListener('click', function () { hop(1); });
    th.addEventListener('click', function (e) { if (e.target === th) close(); });
    // while the player is open, keys belong to it (the site uses number keys for its menu)
    window.addEventListener('keydown', function (e) {
      if (!theatreOpen) return;
      if (e.key === 'Escape') { close(); e.stopPropagation(); return; }
      if (/^\d$/.test(e.key)) e.stopPropagation();
      if (e.key === 'Tab') {
        var f = $$('button, video', th).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }, true);
  })();
})();
