// Typographic motion. Every effect works on real text, so the words stay readable without scripts.
(function () {
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function split(el) {
    var t = el.textContent; el.setAttribute('aria-label', t); el.setAttribute('role', 'text'); el.textContent = '';
    t.split('').forEach(function (l, i) { var s = document.createElement('i'); s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); s.textContent = l === ' ' ? '\u00a0' : l; el.appendChild(s); });
    return [].slice.call(el.children);
  }
  // The big words act out what they say when they come into view, and again on hover or tap.
  document.querySelectorAll('.word').forEach(function (w) {
    split(w); if (calm) return; var until = 0;
    function act() { var n = Date.now(); if (n < until) return; until = n + 2100; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
    new IntersectionObserver(function (x) { if (x[0].isIntersecting) act(); }, { threshold: .7 }).observe(w);
    w.addEventListener('pointerenter', act); w.addEventListener('click', act);
  });
  // Lines that stretch, by the font's own width axis, until they fill the page.
  var fits = [].map.call(document.querySelectorAll('.fit'), function (el) { return { el: el, w: 100 }; });
  function measure() {
    fits.forEach(function (f) {
      var room = f.el.parentNode.clientWidth, lo = 50, hi = 150; f.el.style.display = 'inline-block';
      for (var i = 0; i < 9; i++) { var m = (lo + hi) / 2; f.el.style.fontStretch = m + '%'; if (f.el.offsetWidth > room) hi = m; else lo = m; }
      f.w = lo; f.el.style.display = ''; f.el.style.fontStretch = lo + '%';
    });
    scroll();
  }
  var tick = false;
  function scroll() {
    tick = false; if (calm) return;
    fits.forEach(function (f) { var b = f.el.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - b.top) / (innerHeight * .55))); p = 1 - Math.pow(1 - p, 2); f.el.style.fontStretch = (50 + (f.w - 50) * p) + '%'; });
  }
  if (fits.length) { (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure); addEventListener('resize', measure); addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(scroll); } }, { passive: true }); }
  // The name in the footer swells under the pointer.
  document.querySelectorAll('.sign').forEach(function (s) {
    var L = split(s); if (calm || !matchMedia('(hover:hover)').matches) return;
    L.forEach(function (l) { l.style.transition = 'font-stretch .28s ease-out'; });
    s.addEventListener('pointermove', function (e) { L.forEach(function (l) { var b = l.getBoundingClientRect(), d = Math.abs(e.clientX - (b.left + b.width / 2)) / innerWidth; l.style.fontStretch = Math.round(76 + 74 * Math.exp(-d * d * 90)) + '%'; }); });
    s.addEventListener('pointerleave', function () { L.forEach(function (l) { l.style.fontStretch = ''; }); });
  });
})();
