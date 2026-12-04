/* Variantes A et B : compteur sur les grands chiffres « Key information ».
   Le nombre monte de 0 à sa valeur quand le bloc entre à l'écran (1,4 s, décélération douce).
   Rien ne bouge si le système demande de réduire les animations, ni en mode capture (?shot). */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('v-plus')) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || html.classList.contains('shot');
  var figs = [].slice.call(document.querySelectorAll('.fig-n'));
  if (reduce || !figs.length || !('IntersectionObserver' in window)) return;
  figs.forEach(function (el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var target = parseInt(node.nodeValue, 10);
    if (isNaN(target)) return;
    el.setAttribute('aria-label', el.textContent);   // valeur finale pour les lecteurs d'écran
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    node.nodeValue = '0';
    el.dataset.target = target;
  });
  function run(el) {
    var node = el.firstChild, target = +el.dataset.target, t0 = null, dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && e.target.dataset.target) { run(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  figs.forEach(function (el) { if (el.dataset.target) io.observe(el); });
})();

/* « Our story » : le compteur des années (section .t3, page Who we are).
   « 20 » reste fixe ; les deux derniers chiffres tournent vers l'année de l'étape qui passe au milieu
   de l'écran, l'index (01 / 06) et la réglette 2008–2021 suivent. Sans JavaScript, chaque étape
   affiche sa propre année (voir variantes.css, section 9). */
(function () {
  var d = document, html = d.documentElement, t3 = d.querySelector('.t3');
  if (!t3) return;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var rows = [].slice.call(t3.querySelectorAll('.t3-row'));
  var digits = [].slice.call(t3.querySelectorAll('.t3-d .t3-strip'));
  var idx = t3.querySelector('.t3-idx b'), scale = t3.querySelector('.t3-scale');
  var y0 = +rows[0].getAttribute('data-y'), y1 = +rows[rows.length - 1].getAttribute('data-y');
  // chasse de chaque chiffre (en em), mesurée dans la police réelle une fois chargée
  var big = t3.querySelector('.t3-big'), adv = null, cy = '';
  function measure() {
    var m = d.createElement('span'), fs = parseFloat(getComputedStyle(big).fontSize);
    m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    big.appendChild(m); adv = [];
    for (var k = 0; k < 10; k++) { m.textContent = String(k).repeat(10); adv.push(m.getBoundingClientRect().width / 10 / fs); }
    big.removeChild(m);
  }
  function widths(y) {
    if (!adv) return;
    digits.forEach(function (s, k) { s.parentNode.style.setProperty('--w', adv[+y.charAt(2 + k)].toFixed(4)); });
  }
  function show(i) {
    var r = rows[i], y = String(r.getAttribute('data-y'));
    cy = y; widths(y);
    digits[0].style.setProperty('--v', y.charAt(2));
    digits[1].style.setProperty('--v', y.charAt(3));
    scale.style.setProperty('--sp', ((+y - y0) / (y1 - y0)).toFixed(4));
    idx.textContent = ('0' + (i + 1)).slice(-2);
    rows.forEach(function (x, j) { x.classList.toggle('on', j === i); });
    t3.classList.toggle('is-final', r.classList.contains('is-edda'));
  }
  show(0);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measure(); widths(cy); });
  else { measure(); widths(cy); }
  if (html.classList.contains('shot')) { rows.forEach(function (x) { x.classList.add('on'); }); return; }
  var cur = 0, queued = false;
  function update() {
    queued = false;
    var mid = window.innerHeight * 0.5, c = 0;
    rows.forEach(function (r, i) { if (r.getBoundingClientRect().top < mid) c = i; });
    if (c !== cur) { cur = c; show(c); }
  }
  function req() { if (!queued) { queued = true; raf(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* Titre du hero (variantes A et B) : apparition « Compilation ».
   Une fois la police chargée, place derrière chaque signe de code (: * / /) la lettre d'origine (i x l l),
   dans une fenêtre propre, puis lance l'animation (classe « hz-go »). Sans JS, le titre s'affiche tel quel. */
(function () {
  var d = document, html = d.documentElement, svg = d.querySelector('.hx.hz');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg', BASE = [273, 570];
  var still = html.classList.contains('shot') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function box(e) { var b = e.getBBox(); return { x: b.x, y: b.y, r: b.x + b.width, b: b.y + b.height }; }
  function setup() {
    var defs = svg.querySelector('defs'), lines = [].slice.call(svg.querySelectorAll('.hl'));
    [].forEach.call(svg.querySelectorAll('.gl-code'), function (c, k) {
      c.style.setProperty('--k', k);
      var li = lines.indexOf(c.closest('.hl')), p = c.getAttribute('data-plain'), cb = box(c), u = cb;
      var w = el('g', { 'clip-path': 'url(#hzw' + k + ')' });
      c.parentNode.insertBefore(w, c); w.appendChild(c);
      if (p) {
        var t = el('text', { 'class': 'gl gl-plain', x: 0, y: BASE[li] });
        t.textContent = p; w.insertBefore(t, c);
        var next = w.nextElementSibling, x = +c.getAttribute('x');
        var col = next && next.getAttribute('x') ? +next.getAttribute('x') - x : cb.r - cb.x;
        t.setAttribute('x', (x + (col - t.getComputedTextLength()) / 2).toFixed(1));
        t.style.setProperty('--k', k); t.style.setProperty('--pd', li ? '.2s' : '.1s');
        var tb = box(t);
        u = { x: Math.min(cb.x, tb.x), y: Math.min(cb.y, tb.y), r: Math.max(cb.r, tb.r), b: Math.max(cb.b, tb.b) };
      }
      var cp = el('clipPath', { id: 'hzw' + k });
      cp.appendChild(el('rect', { x: u.x - 8, y: u.y - 8, width: u.r - u.x + 16, height: u.b - u.y + 16 }));
      defs.appendChild(cp);
    });
  }
  var done = false;
  function start() {
    if (done) return; done = true;
    if (still) { html.classList.add('hz-still', 'hz-go'); return; }
    try { setup(); } catch (e) { html.classList.add('hz-still'); }
    requestAnimationFrame(function () { html.classList.add('hz-go'); });
  }
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(start);
  setTimeout(start, 1500);
})();
