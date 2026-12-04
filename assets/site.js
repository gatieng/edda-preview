/* Edda lifting v2 — comportements communs aux deux directions.
   Menu déroulant : souris (survol), clavier (Entrée/Espace, flèches, Échap) et tactile (appui).
   Menu mobile, en-tête au défilement, apparitions, formulaire de prévisualisation. */
(function () {
  var d = document, html = d.documentElement;
  html.classList.add('js');
  if (/[?&]shot\b/.test(location.search)) html.classList.add('shot');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* En-tête : filet et fond dès que l'on défile */
  var hd = d.querySelector('[data-hd]');
  function onScroll() { if (hd) hd.classList.toggle('is-scrolled', scrollY > 4); }
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  /* Menus déroulants */
  d.querySelectorAll('.has-sub').forEach(function (li) {
    var btn = li.querySelector('button'), panel = li.querySelector('.sub'), timer;
    function links() { return Array.prototype.slice.call(panel.querySelectorAll('a')); }
    function set(open, focusFirst) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      li.classList.toggle('is-open', open);
      if (open && focusFirst) links()[0].focus();
    }
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      // À la souris, le survol a déjà ouvert le menu : le clic le laisse ouvert.
      if (finePointer.matches && li.matches(':hover')) set(true); else set(!open);
    });
    li.addEventListener('mouseenter', function () {
      if (!finePointer.matches) return;
      clearTimeout(timer); timer = setTimeout(function () { set(true); }, 60);
    });
    li.addEventListener('mouseleave', function () {
      if (!finePointer.matches) return;
      clearTimeout(timer); timer = setTimeout(function () { set(false); }, 180);
    });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) set(false); });
    li.addEventListener('keydown', function (e) {
      var ls = links(), i = ls.indexOf(d.activeElement);
      if (e.key === 'Escape') { set(false); btn.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (i < 0) set(true, true); else ls[(i + 1) % ls.length].focus(); }
      else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); if (i === 0) btn.focus(); else ls[i - 1].focus(); }
      else if (e.key === 'Home' && i >= 0) { e.preventDefault(); ls[0].focus(); }
      else if (e.key === 'End' && i >= 0) { e.preventDefault(); ls[ls.length - 1].focus(); }
    });
    d.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
  });

  /* Méga-menu (direction C) : l'aperçu d'image suit le lien survolé ou focalisé */
  d.querySelectorAll('.sub-prev img').forEach(function (img) {
    var list = img.closest('.sub-in').querySelectorAll('a[data-img]');
    list.forEach(function (a) {
      new Image().src = a.getAttribute('data-img');
      function show() {
        var src = a.getAttribute('data-img');
        if (img.getAttribute('src') === src) return;
        img.classList.add('is-swapping');
        setTimeout(function () { img.src = src; img.classList.remove('is-swapping'); }, 120);
      }
      a.addEventListener('mouseenter', show);
      a.addEventListener('focus', show);
    });
  });

  /* Menu mobile */
  var burger = d.querySelector('.burger'), mnav = d.getElementById('mnav');
  function setMobile(open) {
    if (!burger) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    html.classList.toggle('nav-open', open);
    if (open) { var f = mnav.querySelector('a'); if (f) setTimeout(function () { f.focus(); }, 60); }
  }
  if (burger) {
    burger.addEventListener('click', function () { setMobile(burger.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('nav-open')) { setMobile(false); burger.focus(); } });
    matchMedia('(min-width: 981px)').addEventListener('change', function (m) { if (m.matches) setMobile(false); });
  }

  /* Apparitions au défilement */
  var rv = d.querySelectorAll('.rv');
  if (!reduce && !html.classList.contains('shot') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* Formulaire : prévisualisation uniquement, rien n'est envoyé */
  d.querySelectorAll('form[data-preview]').forEach(function (f) {
    var file = f.querySelector('input[type=file]'), out = f.querySelector('[data-file-name]');
    if (file && out) file.addEventListener('change', function () { out.textContent = file.files.length ? file.files[0].name : ''; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      f.querySelector('[role=status]').textContent = 'Preview only: this form is not connected, nothing was sent.';
    });
  });
})();
