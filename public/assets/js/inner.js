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
