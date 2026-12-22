/* Sifar's World: Unilever page. Tooth island, minecart ride, films, 3D pack, lever, hubs. */
(function () {
  'use strict';
  var SW = window.SW, $ = SW.$, $$ = SW.$$, mk = SW.mk, rng = SW.rng, doc = document, reduced = SW.reduced;
  // two icons that older systems have no emoji for
  var EXTRA = {
    brush: SW.sprite(['..............WW', '............WWCC', '..........WWCCB.', '.........WCCBBB.', '..........BBBB..', '.........BBBB...', '........BBB.....', '.......BBB......', '......BBB.......', '.....BBB........', '....BBB.........', '...BBB..........', '..BBB...........', '.BBB............', 'BBB.............', 'BB..............'], { W: '#ffffff', C: '#bfe6ff', B: '#ff5d8a' }),
    mirror: SW.sprite(['.....FFFFFF.....', '...FFGGGGGGFF...', '..FGGWWGGGGGGF..', '..FGWWGGGGGGGF..', '.FGWWGGGGGWGGGF.', '.FGWGGGGGWWGGGF.', '.FGGGGGGWWGGGGF.', '.FGGGGGWWGGGGGF.', '..FGGGGWGGGGGF..', '..FGGGGGGGGGGF..', '...FFGGGGGGFF...', '.....FFFFFF.....', '.......FF.......', '.......FF.......', '.......FF.......', '......FFFF......'], { F: '#f6c945', G: '#9fdcff', W: '#ffffff' })
  };
  function icon(k, size) { return EXTRA[k] ? '<i class="px" style="background-image:url(' + EXTRA[k].toDataURL() + ')"></i>' : '<i class="px" data-px="' + k + '" data-px-size="' + (size || 20) + '"></i>'; }
  // easing that feels the same at 60, 120 or 165 frames a second
  function ease(dt, rate) { return 1 - Math.exp(-Math.min(.1, dt || .016) * rate); }
  var EVERY = 1000; // SW.loop at this rate runs on every screen refresh
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function onSee(el, fn, th) { new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); } }, { threshold: th || .35 }).observe(el); }

  /* One scroll driver for everything on the page. Handlers only run while their element is near the screen. */
  var jobs = [], lastY = -1, lastW = 0, vel = 0;
  function track(el, fn) { jobs.push({ el: el, fn: fn }); }
  (function run() {
    var y = window.scrollY, moved = y !== lastY || innerWidth !== lastW;
    vel = lastY < 0 ? 0 : lerp(vel, y - lastY, .35);
    if (moved) {
      lastY = y; lastW = innerWidth;
      var vh = innerHeight, rects = jobs.map(function (j) { return j.el.getBoundingClientRect(); });
      jobs.forEach(function (j, i) { var r = rects[i]; if (r.bottom > -200 && r.top < vh + 200) j.fn(r, vh); });
    }
    requestAnimationFrame(run);
  })();
  function pinned(r, vh) { return clamp(-r.top / Math.max(1, r.height - vh), 0, 1); }

  /* ================= TOOTH ISLAND ================= */
  (function () {
    var cv = $('#toothIsland'); if (!cv) return;
    var P = SW.blockPal;
    P.enamel = { top: ['#ffffff', '#ffffff', '#eef4ff'], side: ['#dfe8f8', '#c2d0ea'] };
    P.gum = { top: ['#ff9fb8', '#ffb6c9', '#f78aa8'], side: ['#ec7a9a', '#cf5f82'] };
    P.gumdeep = { top: ['#e06a8d', '#e87c9b', '#d05c80'], side: ['#c14e75', '#9c3a5d'] };
    var c = cv.getContext('2d'), W = cv.width, H = cv.height, OX = W / 2, OY = 58, r = rng(77), SPR = {}, blocks = [];
    function spr(t) { var v = r() * 3 | 0, k = t + v; return SPR[k] || (SPR[k] = SW.makeBlock(t, 5 + v * 13)); }
    function add(x, y, z, t) { blocks.push({ x: x, y: y, z: z, s: spr(t), key: (x + y) * 100 + z, hit: 0 }); }
    for (var x = 0; x < 9; x++) for (var y = 0; y < 9; y++) {
      var d = Math.hypot(x - 4, y - 4) + (r() - .5) * .4; if (d > 4.3) continue;
      var dep = Math.max(1, Math.round((4.8 - d) * 1.1));
      for (var z = -dep; z <= 0; z++) add(x, y, z, z === 0 ? 'gum' : z > -2 ? 'gumdeep' : (r() < .14 ? 'ore' : 'gumdeep'));
    }
    for (z = 1; z <= 3; z++) for (x = 3; x <= 5; x++) for (y = 3; y <= 5; y++) add(x, y, z, 'enamel');
    [[3, 3], [5, 3], [3, 5], [5, 5]].forEach(function (q) { add(q[0], q[1], 4, 'enamel'); });
    blocks.sort(function (a, b) { return a.key - b.key || a.x - b.x; });
    function sx(x, y) { return OX + (x - y) * 8; }
    function sy(x, y, z) { return OY + (x + y) * 4 - z * 8; }
    var pal = { P: '#7b4fd0', D: '#55309c', W: '#ffffff', K: '#1b1b1f', L: '#a27cf0' };
    var gA = SW.sprite(['.L.....L.', '..P...P..', '..PPPPP..', '.PLPPPPP.', '.PWKPWKP.', '.PPPPPPP.', '.PKWKWKP.', '..DPPPD..', '..D...D..'], pal), gB = SW.sprite(['L.......L', '.PP...PP.', '..PPPPP..', '.PLPPPPP.', '.PWKPWKP.', '.PPPPPPP.', '.PPKKKPP.', '..DPPPD..', '...D.D...'], pal);
    var germs = [], parts = [], shots = [], next = 1, zapped = 0, hurt = 0, hint = $('#toothHint'), auto = 3;
    function spawn() { var a = Math.random() * 6.28; germs.push({ x: 4 + Math.cos(a) * 3.7, y: 4 + Math.sin(a) * 3.7, a: a, f: 1, eat: 0, ph: Math.random() * 6 }); }
    function pos(g) { return [sx(g.x, g.y), sy(g.x, g.y, 0) + 4 - g.f * 70]; }
    function zap(g, mine) {
      var i = germs.indexOf(g); if (i < 0) return; germs.splice(i, 1); var q = pos(g);
      for (i = 0; i < 16; i++) { var a = Math.random() * 6.28, s = 14 + Math.random() * 40; parts.push({ x: q[0], y: q[1] - 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 22, l: .8, c: ['#ffffff', '#5ee6e0', '#bff7f2', '#7b4fd0'][i % 4] }); }
      if (mine) { zapped++; SW.sfx.pop(); if (hint) hint.textContent = zapped < 3 ? 'Zapped! Keep going.' : zapped + ' germs zapped. The tooth says thanks.'; }
    }
    cv.addEventListener('click', function (e) {
      var rc = cv.getBoundingClientRect(), mx = (e.clientX - rc.left) / rc.width * W, my = (e.clientY - rc.top) / rc.height * H, best = null, bd = 15;
      germs.forEach(function (g) { var q = pos(g), d = Math.hypot(q[0] - mx, q[1] - 5 - my); if (d < bd) { bd = d; best = g; } });
      if (best) zap(best, true);
    });
    SW.loop(cv, function (t, dt) {
      var i, g;
      next -= dt; if (next <= 0 && germs.length < 6) { spawn(); next = 1 + Math.random() * 1.4; }
      auto -= dt; if (auto <= 0 && germs.length > 3) { g = germs.filter(function (q) { return q.eat > 1; })[0]; if (g) { shots.push({ g: g, p: 0 }); auto = 2.2; } }
      hurt = Math.max(0, hurt - dt * 2);
      germs.forEach(function (g) {
        if (g.f > 0) { g.f = Math.max(0, g.f - dt * 1.5); return; }
        var d = Math.hypot(g.x - 4, g.y - 4), lim = 2.05 / Math.max(Math.abs(Math.cos(g.a)), Math.abs(Math.sin(g.a)));
        if (d > lim) { g.x -= Math.cos(g.a) * dt * .55; g.y -= Math.sin(g.a) * dt * .55; } else { g.eat += dt; if (Math.sin(t * 9 + g.ph) > .8) hurt = 1; }
      });
      for (i = shots.length - 1; i >= 0; i--) { shots[i].p += dt * 1.8; if (shots[i].p >= 1) { zap(shots[i].g, false); shots.splice(i, 1); } }
      for (i = parts.length - 1; i >= 0; i--) { var q = parts[i]; q.vy += 120 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt; if (q.l <= 0) parts.splice(i, 1); }
      // draw
      c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
      var gs = germs.map(function (g) { return { g: g, key: (g.x + g.y) * 100 + 60 }; }).sort(function (a, b) { return a.key - b.key; }), gi = 0;
      function dg(o) {
        var q = pos(o.g), hop = o.g.f ? 0 : Math.abs(Math.sin(t * 7 + o.g.ph)) * 3;
        c.fillStyle = 'rgba(90,20,60,.28)'; c.fillRect(Math.round(q[0]) - 4, Math.round(sy(o.g.x, o.g.y, 0)) + 4, 8, 2);
        c.drawImage(Math.sin(t * 9 + o.g.ph) > 0 ? gA : gB, Math.round(q[0]) - 4, Math.round(q[1] - 7 - hop));
      }
      for (i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        while (gi < gs.length && gs[gi].key < b.key) dg(gs[gi++]);
        c.drawImage(b.s, sx(b.x, b.y) - 8, sy(b.x, b.y, b.z));
      }
      // the face sits on the front edge of the crown
      var fx = OX, fy = sy(5, 5, 2) + 6, blink = t % 3.4 < .14;
      c.fillStyle = '#27324f'; if (blink) { c.fillRect(fx - 11, fy + 1, 4, 1); c.fillRect(fx + 7, fy + 1, 4, 1); } else { c.fillRect(fx - 11, fy - 2, 4, 5); c.fillRect(fx + 7, fy - 2, 4, 5); c.fillStyle = '#ffffff'; c.fillRect(fx - 10, fy - 1, 2, 2); c.fillRect(fx + 8, fy - 1, 2, 2); }
      c.fillStyle = '#ffb3c6'; c.fillRect(fx - 16, fy + 3, 4, 2); c.fillRect(fx + 12, fy + 3, 4, 2);
      c.fillStyle = '#27324f';
      if (hurt > .1) { c.fillRect(fx - 3, fy + 8, 6, 1); c.fillRect(fx - 4, fy + 9, 1, 1); c.fillRect(fx + 3, fy + 9, 1, 1); } else { c.fillRect(fx - 4, fy + 7, 1, 1); c.fillRect(fx + 3, fy + 7, 1, 1); c.fillRect(fx - 3, fy + 8, 6, 1); }
      while (gi < gs.length) dg(gs[gi++]);
      // calcium on patrol
      for (i = 0; i < 2; i++) {
        var a = t * .8 + i * 3.14, ox = OX + Math.cos(a) * 52, oy = 62 + Math.sin(a) * 15 + Math.sin(t * 2 + i) * 2;
        if (Math.sin(a) < -.2 && Math.abs(Math.cos(a)) < .5) continue;
        c.fillStyle = '#1668d8'; c.fillRect(ox - 4 | 0, oy - 3 | 0, 8, 7); c.fillStyle = '#37b6ff'; c.fillRect(ox - 4 | 0, oy - 4 | 0, 7, 6); c.fillStyle = '#c9eeff'; c.fillRect((ox | 0) - 3, (oy | 0) - 3, 2, 2);
      }
      shots.forEach(function (s) { var q = pos(s.g), k = s.p, px = lerp(OX, q[0], k), py = lerp(34, q[1], k) - Math.sin(k * 3.14) * 24; c.fillStyle = '#5ee6e0'; c.fillRect(px - 2 | 0, py - 2 | 0, 5, 5); c.fillStyle = '#fff'; c.fillRect(px - 1 | 0, py - 2 | 0, 2, 2); });
      parts.forEach(function (q) { c.globalAlpha = clamp(q.l * 2, 0, 1); c.fillStyle = q.c; c.fillRect(q.x | 0, q.y | 0, 2, 2); }); c.globalAlpha = 1;
    }, 30);
  })();

  /* ================= BLOCK DISSOLVES BETWEEN SECTIONS ================= */
  $$('.dissolve').forEach(function (el, di) {
    var cv = $('canvas', el), c = cv.getContext('2d', { alpha: false }), key = '', was = -1, cells, cols, rows, S;
    function build() {
      var w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), r = rng(300 + di);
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
        if (k < 1) { c.fillStyle = 'rgba(255,255,255,' + (1 - k) * .4 + ')'; c.fillRect(x, y, s, s * .14); c.fillStyle = 'rgba(0,0,0,' + (1 - k) * .3 + ')'; c.fillRect(x, y + s * .86, s, s * .14); }
      });
    });
  });

  /* ================= THE RIDE ================= */
  (function () {
    var cv = $('#ride'), sec = $('#journey'); if (!cv) return;
    var c = cv.getContext('2d'), W = 320, H = 120, G = 88, GAP = 300, CX = 128, slots = $$('#hotbar .slot'), stops = $$('#stops p'), target = 0, cam = 0, cur = 0;
    track(sec, function (r, vh) { target = pinned(r, vh); });
    slots.forEach(function (b, i) { b.addEventListener('click', function () { var top = sec.getBoundingClientRect().top + scrollY, y = top + (sec.offsetHeight - innerHeight) * clamp(i / 4, .01, .99); if (SW.lenis) SW.lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo(0, y); SW.sfx.click(); }); });
    function R(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    var sky = [[[255, 190, 140], [255, 232, 190]], [[110, 190, 240], [214, 241, 255]], [[90, 170, 235], [200, 235, 255]], [[86, 72, 140], [255, 158, 110]], [[14, 18, 52], [62, 58, 122]]];
    function mixc(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
    function rgb(a) { return 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')'; }
    var r = rng(12), far = [], stars = [], tree = [], i;
    for (i = 0; i < 60; i++) far.push(12 + (r() * 24 | 0));
    for (i = 0; i < 40; i++) stars.push([r() * W | 0, r() * 50 | 0, r() * 6]);
    for (i = 0; i < 26; i++) tree.push([60 + i * 62 + r() * 26, r()]);
    var man = SW.sprite(['.HHHH.', 'HHHHHH', 'HSSSSH', '.SKSK.', '.SSSS.', 'BBBBBB', 'SBBBBS'], { H: '#2a1d18', S: '#e2a678', K: '#1b1b1f', B: '#3d8bfd' });
    function glow(x, y, rad, col, a) { for (var k = 4; k > 0; k--) { c.globalAlpha = a / k; var q = rad * k / 4; R(col, x - q, y - q * .7, q * 2, q * 1.4); R(col, x - q * .7, y - q, q * 1.4, q * 2); } c.globalAlpha = 1; }
    function bulb(x, y, s, on) { R(on ? '#ffe95a' : '#c9ccd4', x - 3 * s, y - 4 * s, 6 * s, 6 * s); R(on ? '#ffe95a' : '#c9ccd4', x - 4 * s, y - 3 * s, 8 * s, 4 * s); R('#fff', x - 2 * s, y - 3 * s, 2 * s, 2 * s); R('#8b8f96', x - 2 * s, y + 2 * s, 4 * s, 2 * s); }
    var stations = [
      function (x, t, near) { // idea tree
        R('#7a5234', x - 5, G - 40, 10, 40); R('#5f3e26', x + 2, G - 40, 3, 40);
        [['#3f9238', -30, -58, 60, 22], ['#58b84e', -24, -70, 48, 20], ['#6fd062', -14, -78, 28, 10]].forEach(function (q) { R(q[0], x + q[1], G + q[2], q[3], q[4]); });
        [-24, 0, 23].forEach(function (o, k) { var sw = Math.sin(t * 1.6 + k) * 1.5, y = G - 28 + k % 2 * 5; R('#d8d2c0', x + o, G - 38, 1, y - G + 34); if (near > .1) glow(x + o + sw, y, 13, '#ffe95a', .16 * near); bulb(x + o + sw, y + 2, 1, near > .1); });
      },
      function (x, t, near) { // map board
        R('#5f3e26', x - 34, G - 50, 4, 50); R('#5f3e26', x + 30, G - 50, 4, 50); R('#7c5730', x - 38, G - 64, 76, 46); R('#f3e3b8', x - 35, G - 61, 70, 40);
        R('#8cc8ea', x - 35, G - 34, 26, 13); R('#8cc8ea', x - 20, G - 40, 12, 8); R('#a9cf86', x - 6, G - 58, 34, 14); R('#a9cf86', x + 10, G - 46, 20, 16);
        var pts = [[-28, -54], [-20, -48], [-10, -50], [-2, -42], [8, -40], [14, -48], [24, -52], [28, -34]], n = Math.floor(near * pts.length + .2);
        pts.forEach(function (p, k) { if (k >= n) return; R('#c4123f', x + p[0], G + p[1], 3, 3); if (k && k < n) { var o = pts[k - 1]; for (var s = 1; s < 4; s++) R('#7a4a2a', x + lerp(o[0], p[0], s / 4) + 1, G + lerp(o[1], p[1], s / 4) + 1, 1, 1); } });
        if (n >= pts.length) { R('#5f3e26', x + 29, G - 44, 1, 11); R('#e5043a', x + 30, G - 44, 8, 5 + (Math.sin(t * 6) > 0 ? 1 : 0)); }
      },
      function (x, t, near) { // giant scroll
        R('#7c5730', x - 30, G - 12, 60, 12); R('#a87b49', x - 34, G - 16, 68, 5);
        var h = 8 + 46 * near; R('#f7ecd0', x - 24, G - 18 - h, 48, h); R('#d9c08a', x - 27, G - 22 - h, 54, 6); R('#d9c08a', x - 27, G - 21, 54, 5);
        for (var k = 0; k < 6; k++) { var y = G - 14 - h + k * 7, wd = [34, 28, 36, 20, 32, 14][k]; if (y > G - 26) break; var q = clamp(near * 9 - k - 2, 0, 1); R(k === 0 ? '#c4123f' : '#5b5570', x - 18, y, Math.round(wd * q), 2); if (q > 0 && q < 1) { R('#3d8bfd', x - 18 + wd * q, y - 9, 2, 10); R('#fff', x - 17 + wd * q, y - 13, 4, 6); } }
      },
      function (x, t, near) { // workshop
        R('#8e9299', x - 38, G - 46, 76, 46); for (var k = 0; k < 14; k++) R('#7c8088', x - 38 + (k * 23) % 70, G - 44 + (k * 11) % 40, 7, 2);
        R('#7a3a2e', x - 44, G - 54, 88, 9); R('#9a4d3e', x - 36, G - 60, 72, 7); R('#6c7078', x + 18, G - 76, 11, 18);
        for (k = 0; k < 5; k++) { var a = (t * .35 + k / 5) % 1; c.globalAlpha = (1 - a) * .7; R('#e9ebf0', x + 19 + a * 12 + Math.sin(a * 8) * 2, G - 80 - a * 28, 5 + a * 6, 5 + a * 5); } c.globalAlpha = 1;
        R('#1b1b22', x - 30, G - 30, 22, 30); var fl = Math.sin(t * 13) > 0 ? 1 : 0; R('#f97316', x - 26, G - 11 - fl, 14, 11 + fl); R('#ffd166', x - 22, G - 7 - fl, 6, 7 + fl); glow(x - 19, G - 8, 17, '#f97316', .1);
        R('#b08350', x + 4, G - 14, 24, 14); R('#7c5730', x + 4, G - 14, 24, 3); var hit = Math.abs(Math.sin(t * 5)); R('#5b3a22', x + 15, G - 30 + hit * 8, 2, 10); R('#c9ccd4', x + 11, G - 33 + hit * 8, 10, 5);
        if (hit > .93) for (k = 0; k < 5; k++) R('#ffe95a', x + 8 + k * 4, G - 19 - (k * 7) % 9, 1, 1);
      },
      function (x, t, near) { // shop with a glowing unit
        R('#d6c7a4', x - 44, G - 54, 88, 54); R('#b9a981', x - 44, G - 54, 88, 2);
        for (var k = 0; k < 11; k++) { R(k % 2 ? '#fff' : '#c4287a', x - 46 + k * 8.4, G - 60, 9, 11); R(k % 2 ? '#e8e2f0' : '#97185a', x - 46 + k * 8.4, G - 51, 9, 3); }
        R('#2a2238', x - 36, G - 42, 46, 42); if (near > .1) glow(x - 13, G - 22, 27, '#ff5fae', .14 * near);
        R('#fff', x - 28, G - 38, 28, 12); R('#1f2a68', x - 25, G - 36, 13, 2); R('#97185a', x - 25, G - 32, 10, 2); R('#dfe4f2', x - 8, G - 44, 5, 16); R('#c4287a', x - 8, G - 40, 5, 4);
        for (k = 0; k < 3; k++) { R('#fff', x - 28, G - 24 + k * 8, 28, 2); for (var q = 0; q < 4; q++) R(q % 2 ? '#f3f5fb' : '#ffd6e8', x - 27 + q * 7, G - 22 + k * 8, 6, 5); }
        R('#5b3a22', x + 18, G - 32, 16, 32); R('#ffd97a', x + 21, G - 28, 10, 10);
        [[52, '#3d8bfd'], [61, '#22c55e'], [70, '#f6c945']].forEach(function (p, k) { var hop = near > .5 ? Math.abs(Math.sin(t * 5 + k)) * 3 : 0; R('#2a1d18', x + p[0], G - 13 - hop, 5, 2); R('#e2a678', x + p[0], G - 11 - hop, 5, 3); R(p[1], x + p[0], G - 8 - hop, 5, 5); R('#27324f', x + p[0] + 1, G - 3 - hop, 3, 3); });
      }
    ];
    function load(k, x, y, t) { // what the cart carries
      if (k === 0) { glow(x, y - 4, 11, '#ffe95a', .2); bulb(x, y - 4, 1, true); }
      else if (k === 1) { R('#f3e3b8', x - 6, y - 10, 12, 10); R('#c4123f', x - 3, y - 7, 2, 2); R('#a9cf86', x + 1, y - 5, 4, 3); }
      else if (k === 2) { R('#f7ecd0', x - 4, y - 12, 9, 12); R('#d9c08a', x - 5, y - 13, 11, 2); R('#5b5570', x - 2, y - 9, 5, 1); R('#5b5570', x - 2, y - 6, 4, 1); }
      else if (k === 3) { R('#b08350', x - 6, y - 10, 12, 10); R('#7c5730', x - 6, y - 10, 12, 2); R('#7c5730', x - 1, y - 10, 2, 10); }
      else { glow(x, y - 5, 12, '#ff9fcf', .2); R('#fff', x - 7, y - 9, 15, 5); R('#c4287a', x + 3, y - 8, 3, 3); R('#1f2a68', x - 5, y - 7, 6, 1); R('#fff', x - 7, y - 4, 15, 4); R('#0047bb', x + 2, y - 4, 6, 4); R('#e5043a', x - 5, y - 2, 6, 1); }
    }
    SW.loop(cv, function (t, dt) {
      var before = cam; cam += (target * GAP * 4 - cam) * ease(dt, 8); var speed = Math.abs(cam - before) / Math.max(.004, dt || .016) / 60;
      var f = cam / GAP, k = Math.min(3, f | 0), m = smooth(f - k), idx = clamp(Math.round(f), 0, 4), night = clamp((f - 3.2) / .8, 0, 1);
      c.imageSmoothingEnabled = false;
      var top = mixc(sky[k][0], sky[k + 1][0], m), bot = mixc(sky[k][1], sky[k + 1][1], m);
      for (i = 0; i < 11; i++) R(rgb(mixc(top, bot, i / 10)), 0, i * 8, W, 8);
      if (night) stars.forEach(function (s) { c.globalAlpha = night * (.5 + .5 * Math.sin(t * 2 + s[2])); R('#fff', s[0], s[1], 1, 1); }); c.globalAlpha = 1;
      var sunY = 22 + Math.pow(f - 2, 2) * 8; R(night > .5 ? '#eef0ff' : '#ffe066', 262 - f * 16, sunY, 13, 13);
      R('rgba(255,255,255,.75)', ((40 - cam * .08 + t * 3) % 380 + 380) % 380 - 40, 16, 32, 5); R('rgba(255,255,255,.75)', ((230 - cam * .06 + t * 2) % 380 + 380) % 380 - 40, 30, 26, 4);
      for (i = 0; i < 60; i++) { var hx = i * 16 - cam * .18; if (hx > -16 && hx < W) R(rgb(mixc([140, 200, 170], [36, 44, 92], night)), hx, G - far[i], 16, far[i]); }
      for (i = 0; i < 60; i++) { hx = i * 16 - cam * .4; if (hx > -16 && hx < W) R(rgb(mixc([111, 185, 96], [28, 56, 74], night)), hx, G - far[59 - i] * .5, 16, 20); }
      tree.forEach(function (q) { var o = ((q[0] - CX) % GAP + GAP) % GAP; if (Math.min(o, GAP - o) < 78) return; var tx = q[0] - cam; if (tx < -20 || tx > W + 20) return; R('#5f3e26', tx - 1, G - 14, 3, 14); R(night > .5 ? '#1f5a3c' : '#4fae4a', tx - 7, G - 28, 15, 14); R(night > .5 ? '#2a6e4a' : '#6fd062', tx - 5, G - 32, 10, 6); });
      // stations
      for (i = 0; i < 5; i++) { var px = CX + 8 + i * GAP - cam; if (px > -90 && px < W + 90) stations[i](px, t, smooth(1.25 - Math.abs(f - i) * 2.4)); }
      // ground and rails
      var o16 = Math.floor(cam) % 16; for (i = -1; i < 21; i++) { c.drawImage(SW.tex['grass-side'], i * 16 - o16, G + 2); c.drawImage(SW.tex.dirt, i * 16 - o16, G + 18); }
      if (night) R('rgba(10,14,50,' + night * .42 + ')', 0, G + 2, W, H - G);
      var o8 = Math.floor(cam) % 8; for (i = -1; i < 42; i++) R('#6f4830', i * 8 - o8, G + 2, 4, 3); R('#c9ccd4', 0, G, W, 1); R('#70747c', 0, G + 1, W, 1);
      // cart
      var bob = speed > .15 ? Math.round(Math.sin(cam * .5)) : 0, y = G - 4 + bob, hop = idx !== cur ? 1 : 0;
      c.drawImage(man, CX - 16, y - 16); load(idx, CX + 3, y - 9, t);
      R('#4a4e58', CX - 19, y - 10, 34, 10); R('#8b8f96', CX - 19, y - 10, 34, 2); R('#33363e', CX - 17, y - 2, 30, 2); R('#e5043a', CX - 8, y - 7, 12, 3);
      [-13, 7].forEach(function (w) { R('#1b1b1f', CX + w, G - 5, 5, 5); var an = cam * .3; R('#c9ccd4', CX + w + 2 + Math.round(Math.cos(an)), G - 3 + Math.round(Math.sin(an)), 1, 1); });
      if (speed > .8) for (i = 0; i < 3; i++) R('#ffe95a', CX - 14 - Math.random() * 12, G - 2 - Math.random() * 4, 1, 1);
      if (hop) { cur = idx; SW.sfx.place(); slots.forEach(function (s, n) { s.classList.toggle('on', n === cur); s.classList.toggle('done', n < cur); }); stops.forEach(function (s, n) { s.classList.toggle('on', n === cur); s.classList.toggle('gone', n < cur); }); }
    }, EVERY);
  })();

  /* ================= CHAPTER OPENERS ================= */
  $$('.chap').forEach(function (ch, ci) {
    var word = $('.chap__word', ch), tube = $('.chap__tube', ch), a = $('.chap__a', ch), b = $('.chap__b', ch), back = $('.chap__pin', ch), names = ch.dataset.orbit.split(','), mols = [], p = 0, sp = 0, i;
    var tint = { Ca: '#2f9dff', Zn: '#97a3b6', E: '#e0408f' };
    for (i = 0; i < 8; i++) { var m = doc.createElement('i'); m.className = 'mol'; m.textContent = names[i % names.length]; m.style.setProperty('--m', tint[names[i % names.length]]); back.appendChild(m); mols.push({ el: m, a: i / 8 * 6.283, r: 1 + (i % 3) * .16, s: i % 2 ? 1 : -1, front: false }); }
    track(ch, function (r, vh) { p = clamp((vh - r.top) / (r.height + vh * .2), 0, 1); });
    SW.loop(ch, function (t, dt) {
      sp += (p - sp) * ease(dt, 9);
      var small = innerWidth < 821, inn = smooth((sp - .12) / .26), out = smooth((sp - .8) / .2), q = sp - .5;
      word.style.transform = 'translate3d(' + (18 - sp * 150) + 'vw,-50%,0)';
      tube.style.transform = 'translate3d(0,' + ((1 - inn) * -80 - out * 40 + Math.sin(t * 1.1) * 1.2) + 'vh,0) rotate(' + ((1 - inn) * -70 + q * 26 + Math.sin(t * .8) * 2 + (ci ? 6 : -4)) + 'deg) scale(' + (.86 + inn * .14) + ')';
      var ak = smooth((sp - .2) / .16), bk = smooth((sp - .42) / .16), yb = small ? '0px' : '-50%';
      a.style.opacity = ak * (1 - out); a.style.transform = 'translate3d(' + (small ? 0 : (1 - ak) * -80) + 'px,calc(' + yb + ' + ' + (small ? (1 - ak) * -30 : 0) + 'px),0)';
      b.style.opacity = bk * (1 - out); b.style.transform = 'translate3d(' + (small ? 0 : (1 - bk) * 80) + 'px,calc(' + yb + ' + ' + (small ? (1 - bk) * 30 : 0) + 'px),0)';
      var R = Math.min(innerWidth * .4, 400) * (.35 + inn * .65) * (1 + out * .8), H = innerHeight;
      mols.forEach(function (m) {
        var an = m.a + t * .35 + sp * 5, z = Math.sin(an), f = z > 0; if (f !== m.front) { m.front = f; m.el.style.zIndex = f ? 3 : 1; }
        m.el.style.transform = 'translate3d(' + Math.cos(an) * R * m.r + 'px,' + (m.s * H * lerp(small ? .04 : .1, small ? .17 : .33, Math.abs(Math.cos(an))) + Math.sin(t + m.a * 3) * 10) + 'px,0) scale(' + (.72 + (z + 1) * .24) + ') rotate(' + Math.sin(t * .7 + m.a) * 14 + 'deg)';
        m.el.style.opacity = inn * (.55 + (z + 1) * .225) * (1 - out);
      });
    }, EVERY);
  });

  /* ================= FILMS ================= */
  function stopMusic() { var bm = $('#btnMusic'); if (bm && !bm.classList.contains('off')) bm.click(); }
  var films = [];
  $$('[data-av]').forEach(function (art) {
    var name = art.dataset.av, box = doc.createElement('div'), v = doc.createElement('video'), bar = doc.createElement('div'), s = doc.createElement('button'), loaded = false, vis = false, held = reduced;
    box.className = 'box film__box'; bar.className = 'film__bar'; bar.innerHTML = '<i></i>'; s.type = 'button'; s.className = 'film__snd';
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.poster = 'assets/uni/' + name + '.webp'; v.setAttribute('aria-label', art.dataset.label);
    box.appendChild(v); box.appendChild(bar); box.appendChild(s); $('.film__screen', art).appendChild(box);
    function paint() { s.innerHTML = '<i class="px" data-px="' + (v.muted ? '🔇' : '🔊') + '"></i>' + (v.muted ? 'Sound' : 'Mute'); s.classList.toggle('on', !v.muted); s.setAttribute('aria-label', (v.muted ? 'Turn on sound for ' : 'Mute ') + art.dataset.label); SW.paintIcons(s); }
    paint();
    function play() { if (!loaded) { loaded = true; v.src = 'assets/uni/' + name + '.mp4'; } var pr = v.play(); if (pr) pr.catch(function () { }); }
    s.addEventListener('click', function () {
      var on = v.muted; films.forEach(function (f) { if (f.v !== v && !f.v.muted) { f.v.muted = true; f.paint(); } });
      v.muted = !on; if (on) { stopMusic(); held = false; play(); try { v.currentTime = 0; } catch (e) { } } paint();
    });
    v.addEventListener('click', function () { if (v.paused) { held = false; play(); } else { held = true; v.pause(); } });
    v.addEventListener('timeupdate', function () { if (v.duration) bar.firstChild.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'; });
    new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; if (vis) { if (!held) play(); } else { v.pause(); if (!v.muted) { v.muted = true; paint(); } } }, { threshold: .4 }).observe(box);
    // gentle 3D tilt that follows the scroll
    if (!reduced) track(art, function (r, vh) { var q = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1); box.style.transform = 'perspective(1200px) rotateX(' + q * -12 + 'deg) rotateY(' + (art.classList.contains('film--flip') ? -1 : 1) * q * 10 + 'deg)'; });
    films.push({ v: v, paint: paint });
  });
  $$('[data-recipe]').forEach(function (el) {
    var parts = el.dataset.recipe.split('|');
    parts.forEach(function (s, i) {
      var q = s.split(':'), d = doc.createElement('div'); d.style.setProperty('--i', i); if (i === parts.length - 1) d.className = 'out';
      if (i) { var e = doc.createElement('em'); e.textContent = i === parts.length - 1 ? '=' : '+'; el.appendChild(e); }
      d.innerHTML = '<i class="cell">' + icon(q[0]) + '</i>'; d.appendChild(doc.createTextNode(q[1])); el.appendChild(d);
    });
    SW.paintIcons(el); onSee(el, function () { el.classList.add('in'); }, .5);
  });

  /* ================= TIC TAC TOE ================= */
  (function () {
    var box = $('#ttt'); if (!box) return;
    var grid = $('.ttt__grid', box), say = $('.ttt__say', box), st, busy = false, btns = [], i, L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], sweets = ['🍩', '🍫', '🍬', '🧁', '🍪'];
    for (i = 0; i < 9; i++) (function (n) { var b = doc.createElement('button'); b.type = 'button'; b.addEventListener('click', function () { move(n); }); grid.appendChild(b); btns.push(b); })(i);
    function free() { return st.map(function (v, k) { return v ? -1 : k; }).filter(function (v) { return v >= 0; }); }
    function win(p) { return L.filter(function (l) { return l.every(function (k) { return st[k] === p; }); })[0]; }
    function label() { btns.forEach(function (b, k) { b.setAttribute('aria-label', 'Square ' + (k + 1) + ', ' + (st[k] === 1 ? 'Pepsodent' : st[k] === 2 ? 'sweets' : 'empty')); }); }
    function put(k, p) {
      st[k] = p; btns[k].disabled = true;
      if (p === 1) btns[k].innerHTML = '<img src="assets/uni/tube-germi.webp" alt="">'; else { btns[k].innerHTML = '<i class="px" data-px="' + sweets[Math.random() * sweets.length | 0] + '" data-px-size="22"></i>'; SW.paintIcons(btns[k]); }
      SW.sfx.place(); label();
    }
    function end(msg, l) { btns.forEach(function (b) { b.disabled = true; }); if (l) l.forEach(function (k) { btns[k].classList.add('win'); }); say.textContent = msg; var a = doc.createElement('button'); a.type = 'button'; a.textContent = 'Play again'; a.addEventListener('click', reset); say.appendChild(a); }
    function reset() { st = [0, 0, 0, 0, 0, 0, 0, 0, 0]; busy = false; btns.forEach(function (b) { b.innerHTML = ''; b.disabled = false; b.classList.remove('win'); }); say.textContent = 'Your move. You are Pepsodent.'; label(); }
    function find(p) { return free().filter(function (k) { st[k] = p; var w = win(p); st[k] = 0; return w; })[0]; }
    function move(k) {
      if (busy || st[k]) return; put(k, 1); var w = win(1);
      if (w) { SW.sfx.goal(); return end('Three in a row. Fight germs with Double Calcium!', w); }
      if (!free().length) return end('A draw. Brush twice and try again.');
      busy = true; say.textContent = 'The sweets are thinking...';
      setTimeout(function () {
        // the sweets always take a win, but only sometimes block, so Pepsodent usually gets there
        var f = free(), n = find(2); if (n === undefined && Math.random() < .5) n = find(1); if (n === undefined) n = f[Math.random() * f.length | 0];
        put(n, 2); busy = false; var l = win(2);
        if (l) end('Sweets got you this time. That is why we brush.', l); else if (!free().length) end('A draw. Brush twice and try again.'); else say.textContent = 'Your move.';
      }, 620);
    }
    reset();
  })();

  /* ================= HANGING RAIL: little pendulums pushed by the scroll ================= */
  (function () {
    var rail = $('#rail'); if (!rail) return;
    var items = $$('.hang', rail).map(function (el, i) { el.addEventListener('mouseenter', function () { it.v += (i % 2 ? -1 : 1) * 26; }); var it = { el: el, a: 0, v: 0, k: 26 + i * 5 }; return it; });
    if (reduced) return;
    SW.loop(rail, function (t, dt) {
      dt = Math.min(.034, dt || .016);
      items.forEach(function (o, i) { o.v += clamp(vel, -50, 50) * (i % 2 ? -1 : 1) * dt * 5; o.v += (-o.k * o.a - 1.5 * o.v + Math.sin(t * .9 + i * 1.7) * 9) * dt; o.a = clamp(o.a + o.v * dt, -12, 12); o.el.style.transform = 'rotate(' + o.a.toFixed(3) + 'deg)'; });
    }, EVERY);
  })();

  /* ================= CLICK TO ENLARGE ================= */
  $$('.hang, [data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () { var lb = $('#lightbox'), im = $('img', b), t = $('img', lb); t.src = im.src; t.alt = im.alt; lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); SW.sfx.click(); });
  });

  /* ================= 3D PACK ================= */
  (function () {
    var st = $('#packStage'), box = $('#packBox'); if (!st) return;
    var rx = -14, ry = -26, tx = -14, ty = -26, vx = 0, drag = null, btns = $$('[data-face]'), idle = true, spin = 0;
    function mark() { var f = ((Math.round(-(tx + 14) / 90) % 4) + 4) % 4; btns.forEach(function (b) { b.classList.toggle('on', +b.dataset.face === f); }); }
    st.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; idle = false; st.classList.add('drag'); st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', function (e) { if (!drag) return; ty = clamp(drag.ty + (e.clientX - drag.x) * .35, -70, 70); tx = drag.tx - (e.clientY - drag.y) * .6; });
    function up() { if (!drag) return; drag = null; st.classList.remove('drag'); tx = Math.round((tx + 14) / 90) * 90 - 14; ty = ty > 0 ? 24 : -24; mark(); SW.sfx.place(); }
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    btns.forEach(function (b) { b.addEventListener('click', function () { idle = false; var cur = Math.round(-(tx + 14) / 90), d = ((+b.dataset.face - cur) % 4 + 4) % 4; if (d === 3) d = -1; tx = -(cur + d) * 90 - 14; mark(); SW.sfx.click(); }); });
    mark();
    // until someone touches it, the pack rolls to a new face every few seconds
    SW.loop(st, function (t, dt) {
      if (idle && !reduced) { spin += dt; if (spin > 3.2) { spin = 0; tx -= 90; ty = -ty; mark(); } }
      var k = ease(dt, 5.6); rx += (tx - rx) * k; ry += (ty - ry) * k;
      box.style.transform = 'translateY(' + (reduced ? 0 : Math.sin(t * 1.3) * 7) + 'px) rotateY(' + ry + 'deg) rotateX(' + rx + 'deg)';
    }, EVERY);
  })();

  /* ================= FSU: pins, lever, lights ================= */
  (function () {
    var st = $('#fsuStage'); if (!st) return;
    var pins = $('#fsuPins'), say = $('#fsuSay'), lever = $('#lever'), ls = $('#leverSay'), touched = false, autoAt = -1e9;
    var P = [[21, 17.3, 'The "New" badge: lit and embossed'], [31, 23, 'Logo: lit and embossed'], [59, 25.5, 'Hexagon: lit and embossed'], [72, 20, 'The tube: embossed and lit'], [38, 35.5, 'Before and after art: embossed and lit'], [63, 44.5, 'The full claim: lit'], [22, 50.6, 'Dentist panel: lit'], [36, 59.5, 'Stage: lit so the product stands out'], [66, 64.8, 'Shelf edges: light falls on the product'], [47, 92.8, 'Base logo: lit']], els = [];
    P.forEach(function (p, i) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'pin'; b.style.cssText = 'left:' + p[0] + '%;top:' + p[1] + '%;--i:' + i; b.setAttribute('aria-label', p[2]); b.addEventListener('mouseenter', function () { pick(i); }); b.addEventListener('focus', function () { pick(i); }); b.addEventListener('click', function () { pick(i); SW.sfx.gem(); }); pins.appendChild(b); els.push(b); });
    function pick(i) { els.forEach(function (e, n) { e.classList.toggle('on', n === i); }); say.textContent = P[i][2]; }
    function power(on, user) { st.classList.toggle('lit', on); lever.setAttribute('aria-pressed', on); ls.textContent = on ? 'Power on' : 'Pull the lever'; if (user) { if (on) SW.sfx.chime(); else SW.sfx.place(); } }
    lever.addEventListener('click', function () { touched = true; if (performance.now() - autoAt < 1200) return; power(!st.classList.contains('lit'), true); });
    onSee($('.fsu__brief', st), function () { pins.classList.add('in'); P.forEach(function (p, i) { setTimeout(function () { if (!pins.matches(':hover')) pick(i); }, 900 + i * 420); }); }, .4);
    // nobody should leave without seeing it glow
    onSee($('.fsu__real', st), function () { setTimeout(function () { if (!touched) { autoAt = performance.now(); power(true, false); } }, reduced ? 0 : 4200); }, .55);
  })();

  /* ================= PICTURES HIDDEN UNDER BLOCKS ================= */
  $$('[data-mine]').forEach(function (box, bi) {
    if (reduced) return;
    var cv = doc.createElement('canvas'), c = cv.getContext('2d'), im = $('img', box), N = 16, M = Math.round(N * (bi ? .76 : .65)), r = rng(50 + bi), cells = [], t0 = 0, tex = SW.tex[box.dataset.mine];
    cv.width = N * 32; cv.height = M * 32; box.appendChild(cv); c.imageSmoothingEnabled = false;
    for (var y = 0; y < M; y++) for (var x = 0; x < N; x++) cells.push({ x: x, y: y, at: Math.hypot(x - N / 2, y - M / 2) / N * 1.1 + r() * .55, s: (r() - .5) });
    function draw(t) {
      c.clearRect(0, 0, cv.width, cv.height); var left = 0;
      cells.forEach(function (q) { var k = clamp((t - q.at) / .55, 0, 1); if (k === 1) return; left++; var s = 32 * (1 - k * .7), dy = k * k * 110; c.save(); c.globalAlpha = 1 - k * k; c.translate(q.x * 32 + 16 + q.s * k * 60, q.y * 32 + 16 + dy); c.rotate(q.s * k * 3); c.drawImage(tex, -s / 2, -s / 2, s + .6, s + .6); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-s / 2, s / 2 - 3, s, 3); c.restore(); });
      return left;
    }
    draw(0);
    onSee(box, function () { SW.sfx.pop(); (function f(n) { if (!t0) t0 = n; if (draw((n - t0) / 1000)) requestAnimationFrame(f); else { cv.remove(); box.classList.add('mined'); var p = $('.pins', box); if (p) p.classList.add('in'); } })(performance.now()); }, .45);
  });

  /* ================= DENTIST BOX ================= */
  (function () {
    var pins = $('#lootPins'), slots = $('#lootSlots'), say = $('#lootSay'); if (!pins) return; if (reduced) pins.classList.add('in');
    var I = [[27, 67, '👜', 'A leather wash bag, for a dentist who travels.'], [38, 61, '🥼', 'The pen stand, wearing a tiny white coat.'], [43, 64, '🕰️', 'A desk clock with a name plate. Every box feels personal.'], [49, 62, '🥤', 'A steel tumbler for long days at the clinic.'], [28.5, 80, 'brush', 'Pepsodent Germicheck, freshly relaunched.'], [46, 75.5, '🎀', 'Pepsodent Gum Expert, the reason for the box.'], [85, 61, '💠', 'Hexagons on the lid, borrowed from the pack.']];
    function pick(i) { [pins, slots].forEach(function (p) { Array.prototype.forEach.call(p.children, function (e, n) { e.classList.toggle('on', n === i); }); }); say.textContent = I[i][3]; }
    I.forEach(function (q, i) {
      var p = doc.createElement('button'), s = doc.createElement('button'); p.type = s.type = 'button'; p.className = 'pin'; p.style.cssText = 'left:' + q[0] + '%;top:' + q[1] + '%;--i:' + i; s.innerHTML = icon(q[2]);
      [p, s].forEach(function (b) { b.setAttribute('aria-label', q[3]); b.addEventListener('mouseenter', function () { pick(i); }); b.addEventListener('click', function () { pick(i); SW.sfx.place(); }); }); pins.appendChild(p); slots.appendChild(s);
    });
    SW.paintIcons(slots);
  })();

  /* ================= 173 HUBS: one canvas, so 173 blocks cost the same as one ================= */
  (function () {
    var box = $('#hubs'), n = $('#hubCount'); if (!box) return;
    var N = 173, cols = ['#e5043a', '#1f6fe0', '#c4287a', '#5ee6e0', '#f3f5fb'], r = rng(173), cv = doc.createElement('canvas'), c = cv.getContext('2d'), cells = [], i, t0 = 0, S, G, W, H, mx = -99, my = -99, raf = 0, last = 0;
    for (i = 0; i < N; i++) cells.push({ c: cols[r() * cols.length | 0], lift: 0 });
    box.appendChild(cv);
    function layout() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), small = innerWidth < 821; W = box.clientWidth; S = small ? 21 : 30; G = small ? 5 : 7;
      var per = Math.floor((W + G) / (S + G)), rows = Math.ceil(N / per); H = rows * (S + G) + 12;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells.forEach(function (q, k) { var row = k / per | 0, inRow = row === rows - 1 ? N - row * per : per, x0 = (W - inRow * (S + G) + G) / 2; q.x = x0 + (k % per) * (S + G); q.y = 9 + row * (S + G); q.d = Math.hypot(q.x - W / 2, (q.y - H / 2) * 1.6) * 2.9; });
    }
    function block(q, k, al) {
      var s = S * k, x = q.x + (S - s) / 2, y = q.y + (S - s) / 2 - q.lift * 7, rad = S * .2 * k;
      c.globalAlpha = al; c.fillStyle = q.c; c.beginPath(); if (c.roundRect) c.roundRect(x, y, s, s, rad); else c.rect(x, y, s, s); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + rad, y, s - rad * 2, s * .13); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + rad, y + s * .87, s - rad * 2, s * .13);
    }
    function draw(now) {
      raf = 0; var dt = Math.min(.05, (now - last) / 1000), busy = false; last = now; c.clearRect(0, 0, W, H);
      cells.forEach(function (q) {
        var k = t0 ? clamp((now - t0 - q.d) / 600, 0, 1) : 0, u = k - 1, e = k <= 0 ? 0 : 1 + 2.7 * u * u * u + 1.7 * u * u; if (t0 && k < 1) busy = true;
        var over = k === 1 && mx > q.x - G / 2 && mx < q.x + S + G / 2 && my > q.y - G / 2 && my < q.y + S + G / 2 ? 1 : 0; q.lift += (over - q.lift) * (1 - Math.exp(-dt * 16)); if (Math.abs(over - q.lift) > .01) busy = true; else q.lift = over;
        block(q, (.3 + .7 * e) * (1 + q.lift * .12), clamp(.14 + k * 1.7, 0, 1));
      });
      c.globalAlpha = 1; if (busy) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    cv.addEventListener('mousemove', function (e) { var q = cv.getBoundingClientRect(); mx = e.clientX - q.left; my = e.clientY - q.top; kick(); });
    cv.addEventListener('mouseleave', function () { mx = my = -99; kick(); });
    window.addEventListener('resize', function () { layout(); kick(); });
    layout(); kick();
    onSee(box, function () { t0 = performance.now() - (reduced ? 1e5 : 0); SW.count(n, N, { dur: 2400 }); kick(); }, .3);
  })();
  $$('[data-ticks]').forEach(function (u) { Array.prototype.forEach.call(u.children, function (li, i) { li.style.setProperty('--i', i); }); });
})();
