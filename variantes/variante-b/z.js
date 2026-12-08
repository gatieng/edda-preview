/* Edda · variante Z : apparition rapide du texte, ligne par ligne (0,55 s, 60 ms entre deux lignes).
   Les mots sont enveloppés (balises internes conservées : <sup>, <a>, <strong>…), puis chaque mot reçoit
   l'indice de sa ligne. Sans JS, en capture (?shot) ou en mouvement réduit : texte affiché tel quel. */
(function () {
  var d = document, html = d.documentElement;
  if (html.classList.contains('shot') || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var SEL = '.sec-head .sec-label, .sec-head .statement, .sec-head .intro, .sec-intro .prose > p, .ph-h, .ph-lead';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  function wrap(n) {
    [].slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 3) {
        var f = d.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) { f.appendChild(d.createTextNode(t)); return; }
          var s = d.createElement('span'); s.className = 'w'; s.textContent = t; f.appendChild(s);
        });
        c.parentNode.replaceChild(f, c);
      } else if (c.nodeType === 1 && !c.classList.contains('eb-n')) wrap(c);
    });
  }
  function lines(el) {
    var tol = parseFloat(getComputedStyle(el).fontSize) * 0.6, top = null, l = -1;
    [].forEach.call(el.querySelectorAll('.w'), function (w) {
      var y = w.getBoundingClientRect().top;
      if (top === null || y > top + tol) { top = y; l++; }
      w.style.setProperty('--l', l);
    });
    return l + 1;
  }
  function start() {
    var groups = new Map();
    [].forEach.call(d.querySelectorAll(SEL), function (el) {
      var host = el.closest('.rv'); if (host) host.classList.add('rv-z');
      wrap(el);
      var g = el.closest('.sec-head, .prose, .ph-copy') || el, k = groups.get(g) || 0;
      el.style.setProperty('--b', (k * 90) + 'ms');          // les éléments d'un même bloc se suivent
      groups.set(g, k + Math.min(lines(el), 3));
      el.classList.add('rl'); io.observe(el);
    });
  }
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(start);
})();
