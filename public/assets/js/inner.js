/* Petto inner pages: theme toggle, accordions (Vets, Help), Help search and topic chips. */
(function () {
  'use strict';
  var pg = document.querySelector('.pg');
  if (!pg) return;

  /* ---- theme ---- */
  var btn = document.querySelector('[data-theme-toggle]');
  function setTheme(t, save) {
    pg.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('petto-theme', t); } catch (e) {} }
    if (btn) {
      var label = t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }
  setTheme(pg.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  if (btn) btn.addEventListener('click', function () {
    setTheme(pg.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
  });

  /* ---- accordion ---- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.acc-item'));
  function paint(item, on) {
    var q = item.querySelector('.acc-q'), ico = item.querySelector('.acc-ico'), a = item.querySelector('.faq-a');
    q.setAttribute('aria-expanded', on ? 'true' : 'false');
    ico.style.background = on ? '#FFE98A' : 'rgba(var(--fg),.08)';
    ico.style.color = on ? '#0B0B12' : 'var(--text)';
    ico.style.transform = 'rotate(' + (on ? 45 : 0) + 'deg)';
    a.style.gridTemplateRows = on ? '1fr' : '0fr';
    a.style.opacity = on ? '1' : '0';
  }
  function closeAll() { items.forEach(function (i) { paint(i, false); }); }
  items.forEach(function (item) {
    item.querySelector('.acc-q').addEventListener('click', function () {
      var wasOpen = item.querySelector('.acc-q').getAttribute('aria-expanded') === 'true';
      closeAll();
      if (!wasOpen) paint(item, true);
    });
  });

  /* ---- App: screen tour slider (touch swiping and snapping are native) ---- */
  var tour = document.getElementById('tour');
  if (tour) {
    var figs = tour.querySelectorAll('figure'), thumb = document.querySelector('.tour-thumb');
    var arrows = Array.prototype.slice.call(document.querySelectorAll('[data-tour]'));
    var drag = null, settle = 0;
    var step = function () { return figs[1].offsetLeft - figs[0].offsetLeft; };
    var max = function () { return tour.scrollWidth - tour.clientWidth; };
    var go = function (left) {
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      tour.scrollTo({ left: Math.max(0, Math.min(max(), left)), behavior: still ? 'auto' : 'smooth' });
    };
    var move = function (dir) {
      var at = tour.scrollLeft, w = step();
      tour.classList.remove('dragging');
      go((dir > 0 ? Math.floor((at + 2) / w) + 1 : Math.ceil((at - 2) / w) - 1) * w);
    };
    var paintTour = function () {
      var at = tour.scrollLeft;
      thumb.style.width = (tour.clientWidth / tour.scrollWidth * 100) + '%';
      thumb.style.transform = 'translateX(' + (at / tour.clientWidth * 100) + '%)';
      arrows.forEach(function (b) {
        var off = b.getAttribute('data-tour') === '-1' ? at <= 1 : at >= max() - 1;
        if (off && document.activeElement === b) tour.focus({ preventScroll: true });
        b.disabled = off;
      });
    };
    /* snapping comes back only once the release glide has stopped, so nothing jumps */
    var settleSoon = function () {
      clearTimeout(settle);
      settle = setTimeout(function () { if (!drag) tour.classList.remove('dragging'); }, 150);
    };
    arrows.forEach(function (b) { b.addEventListener('click', function () { move(+b.getAttribute('data-tour')); }); });
    tour.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
    });
    tour.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      e.preventDefault();
      tour.focus({ preventScroll: true });
      tour.setPointerCapture(e.pointerId);
      clearTimeout(settle);
      drag = { x: e.clientX, left: tour.scrollLeft, moved: 0 };
      tour.classList.add('dragging');
    });
    tour.addEventListener('pointermove', function (e) {
      if (!drag) return;
      drag.moved = drag.x - e.clientX;
      tour.scrollLeft = drag.left + drag.moved;
    });
    var release = function () {
      if (!drag) return;
      var at = tour.scrollLeft, w = step(), m = drag.moved;
      var i = m > 40 ? Math.ceil(at / w) : m < -40 ? Math.floor(at / w) : Math.round(at / w);
      drag = null;
      go(at >= max() - 2 ? max() : i * w);
      settleSoon();
    };
    tour.addEventListener('pointerup', release);
    tour.addEventListener('lostpointercapture', release);
    tour.addEventListener('scroll', function () { paintTour(); if (!drag && tour.classList.contains('dragging')) settleSoon(); }, { passive: true });
    window.addEventListener('resize', paintTour);
    paintTour();
  }

  /* ---- Help: topic chips + search ---- */
  var input = document.getElementById('q');
  if (input) {
    var cat = 'all', cats = Array.prototype.slice.call(document.querySelectorAll('.cat'));
    var groups = Array.prototype.slice.call(document.querySelectorAll('.grp'));
    var none = document.getElementById('none');
    var filter = function () {
      var ql = input.value.trim().toLowerCase(), any = false;
      groups.forEach(function (g) {
        var show = 0;
        Array.prototype.forEach.call(g.querySelectorAll('.acc-item'), function (it) {
          var ok = !ql || it.getAttribute('data-s').indexOf(ql) >= 0;
          it.hidden = !ok; if (ok) show++;
        });
        var inCat = cat === 'all' || g.getAttribute('data-g') === cat;
        g.hidden = !inCat || !show;
        if (!g.hidden) any = true;
      });
      if (none) none.hidden = any;
    };
    cats.forEach(function (c) {
      c.addEventListener('click', function () {
        cat = c.getAttribute('data-cat');
        cats.forEach(function (o) {
          var on = o === c;
          o.setAttribute('aria-pressed', on ? 'true' : 'false');
          o.style.background = on ? '#FFE98A' : 'rgba(var(--fg),.05)';
          o.style.color = on ? '#0B0B12' : 'var(--text)';
          o.style.borderColor = on ? '#FFE98A' : 'rgba(var(--fg),.16)';
        });
        closeAll(); filter();
      });
    });
    input.addEventListener('input', function () { closeAll(); filter(); });
  }
})();
