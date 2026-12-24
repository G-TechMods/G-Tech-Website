// The playable studio name: candies spell G-TECH, visitors aim and shoot, the letters rebuild themselves.
(function () {
  var stage = document.querySelector('.stage'); if (!stage) return;
  var cv = stage.querySelector('canvas'), c = cv.getContext('2d');
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var G = {
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'], '-': ['000', '000', '000', '111', '000', '000', '000'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001']
  };
  var cells = [], cols = 0;
  'G-TECH'.split('').forEach(function (l) {
    G[l].forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] === '1') cells.push([cols + x, y]); });
    cols += G[l][0].length + 1;
  });
  cols--;
  var W, H, cell, r, sr, bx, by, balls = [], shots = [], angle = -Math.PI / 2 - .35, want = angle, touched = false, t0 = 0, last = 0, on = true, recoil = 0, demo = calm;
  var art = {};
  function ball(name, base, light, dark) {
    var s = Math.ceil(sr * 2 * 2.2), k = document.createElement('canvas'); k.width = k.height = s; var g = k.getContext('2d'), m = s / 2, R = m - 1;
    var f = g.createRadialGradient(m - R * .35, m - R * .45, R * .1, m, m, R); f.addColorStop(0, light); f.addColorStop(.45, base); f.addColorStop(1, dark);
    g.fillStyle = f; g.beginPath(); g.arc(m, m, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = R * .16; g.lineCap = 'round'; g.beginPath(); g.arc(m, m, R * .52, .35, 1.75); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(m - R * .38, m - R * .46, R * .24, R * .15, -.7, 0, 7); g.fill();
    art[name] = k;
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2), b = stage.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    cell = Math.min((W * (W < 700 ? .92 : .88)) / cols, (H * .56) / 7); r = cell * .49; sr = Math.max(cell * .55, 9);
    ball('y', '#ffc900', '#fff0a8', '#d98a00'); ball('b', '#ffdf6b', '#fffbe6', '#e0a312'); ball('r', '#e8372c', '#ff9c8a', '#94100a');
    var ox = (W - (cols - 1) * cell) / 2, oy = Math.max(r + 6, H * .05 + r); bx = W / 2; by = H - Math.max(16, H * .05);
    cells.forEach(function (p, i) {
      var q = balls[i] || (balls[i] = { x: 0, y: calm ? 0 : -60 - Math.random() * 260, vx: 0, vy: 0, free: 0, born: p[0] * 26 + (6 - p[1]) * 55, k: (p[0] * 7 + p[1] * 3) % 5 === 0 ? 'b' : 'y' });
      q.hx = ox + p[0] * cell; q.hy = oy + p[1] * cell; if (!q.set) { q.x = q.hx; q.set = 1; if (calm) q.y = q.hy; }
      if (calm) { q.x = q.hx; q.y = q.hy; }
    });
  }
  function nose(a) { var L = cell * 2.1 + 14; return [bx + Math.cos(a) * L, by + Math.sin(a) * L]; }
  function fire() {
    if (shots.length > 2) return; var n = nose(angle), v = Math.max(900, H * 2.3);
    shots.push({ x: n[0], y: n[1], vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, live: true, a: 1 }); recoil = 1; run();
  }
  function hit(s) {
    var R = Math.max(cell * 2.5, 30);
    balls.forEach(function (q) {
      var dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy) || 1; if (q.free || d > R) return;
      var p = (1.25 - d / R) * 420; q.free = performance.now() + 1900 + Math.random() * 900;
      q.vx = dx / d * p + s.vx * .16; q.vy = dy / d * p + s.vy * .14 - 90;
    });
    s.live = false; s.vx *= -.12; s.vy = -140;
  }
  function path() {
    var n = nose(angle), x = n[0], y = n[1], dx = Math.cos(angle), dy = Math.sin(angle), out = [], step = 15, off = calm ? 0 : (performance.now() / 45) % step;
    x += dx * off; y += dy * off;
    for (var i = 0; i < 90 && y > 0; i++) {
      out.push([x, y]); x += dx * step; y += dy * step; if (x < sr) { x = 2 * sr - x; dx = -dx; } if (x > W - sr) { x = 2 * (W - sr) - x; dx = -dx; }
      if (balls.some(function (q) { return !q.free && Math.hypot(q.x - x, q.y - y) < r + sr * .6; })) break;
    }
    return out;
  }
  function put(k, x, y, R) { c.drawImage(art[k], x - R, y - R, R * 2, R * 2); }
  function draw() {
    c.clearRect(0, 0, W, H);
    var P = path(); P.forEach(function (p, i) { c.globalAlpha = Math.min(1, i / 3 + .2) * (1 - i / (P.length + 6) * .5); c.fillStyle = '#f6f1e1'; c.beginPath(); c.arc(p[0], p[1], 2.1, 0, 7); c.fill(); }); c.globalAlpha = 1;
    balls.forEach(function (q) { put(q.k, q.x, q.y, r); });
    shots.forEach(function (s) { c.globalAlpha = s.a; put('r', s.x, s.y, sr); }); c.globalAlpha = 1;
    var L = cell * 1.55 + 12, w = cell * .72 + 9;
    c.save(); c.translate(bx, by); c.rotate(angle); c.translate(-recoil * 9, 0);
    c.fillStyle = '#f6f1e1'; c.beginPath(); c.roundRect(-w * .4, -w * .62, L + w * .4, w * 1.24, w * .4); c.fill();
    c.fillStyle = '#ffc900'; c.beginPath(); c.roundRect(L - 5, -w * .8, 11, w * 1.6, 5); c.fill();
    put('r', L + sr * .75, 0, sr); c.restore();
    c.fillStyle = '#ffc900'; c.beginPath(); c.arc(bx, by, w * 1.02, Math.PI, 0); c.lineTo(bx + w * 1.35, by + 60); c.lineTo(bx - w * 1.35, by + 60); c.fill();
    c.fillStyle = '#0d0c07'; c.beginPath(); c.arc(bx, by, w * .36, 0, 7); c.fill();
  }
  function step(now) {
    var dt = Math.min(.032, (now - last) / 1000 || .016); last = now; if (!t0) t0 = now;
    if (!touched && !calm) want = -Math.PI / 2 + Math.sin((now - t0) / 1900) * .62;
    angle += (want - angle) * Math.min(1, dt * 16); recoil *= Math.pow(.0009, dt);
    balls.forEach(function (q) {
      if (now - t0 < q.born && !calm && !q.in) return; q.in = 1;
      if (q.free) {
        q.vy += 1900 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.x < r) { q.x = r; q.vx = Math.abs(q.vx) * .7; } if (q.x > W - r) { q.x = W - r; q.vx = -Math.abs(q.vx) * .7; }
        if (q.y > H - r) { q.y = H - r; q.vy = -Math.abs(q.vy) * .5; q.vx *= .82; }
        if (now > q.free) { q.free = 0; q.vx = q.vy = 0; }
      } else {
        q.vx += ((q.hx - q.x) * 130 - q.vx * 15) * dt; q.vy += ((q.hy - q.y) * 130 - q.vy * 15) * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      }
    });
    shots.forEach(function (s) {
      if (s.live) {
        for (var k = 0; k < 3 && s.live; k++) {
          s.x += s.vx * dt / 3; s.y += s.vy * dt / 3; if (s.x < sr || s.x > W - sr) { s.vx = -s.vx; s.x = Math.max(sr, Math.min(W - sr, s.x)); }
          if (balls.some(function (q) { return !q.free && Math.hypot(q.x - s.x, q.y - s.y) < r + sr * .8; })) hit(s);
        }
      } else { s.vy += 1900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a -= dt * .9; }
    });
    shots = shots.filter(function (s) { return s.a > 0 && s.y > -80 && s.y < H + 80; });
    if (!demo && now - t0 > 2600) { demo = true; if (!touched) fire(); }
    draw();
  }
  var id = 0;
  function run() { if (!id && on) { last = performance.now(); id = requestAnimationFrame(loop); } }
  function loop(n) { id = 0; step(n); if (on && !(calm && !shots.length && Math.abs(want - angle) < .002 && balls.every(function (q) { return !q.free && Math.abs(q.vx) + Math.abs(q.vy) < 1; }))) id = requestAnimationFrame(loop); }
  function point(e) { var b = stage.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - by, e.clientX - b.left - bx); if (a > 0) a = a > Math.PI / 2 ? -Math.PI : 0; want = Math.max(-Math.PI + .16, Math.min(-.16, a)); touched = true; run(); }
  stage.addEventListener('pointermove', point);
  stage.addEventListener('click', function (e) { if (e.detail === 0) return; point(e); angle = want; fire(); });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { touched = true; want = Math.max(-Math.PI + .16, Math.min(-.16, want + (e.key === 'ArrowLeft' ? -.09 : .09))); run(); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { touched = true; fire(); e.preventDefault(); }
  });
  new IntersectionObserver(function (x) { on = x[0].isIntersecting; run(); }).observe(stage);
  addEventListener('resize', function () { size(); run(); draw(); });
  size(); run();
})();
