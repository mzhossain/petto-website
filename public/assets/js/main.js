/* Petto landing page behaviour (vanilla JS, no framework). Copy lives in petto-text.js (window.PETTO_TEXT). */
(function () {
  'use strict';
  var TEXT = window.PETTO_TEXT;
  var root = document.getElementById('root');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  var reduced = function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  var LANGS = ['en', 'bn', 'ar'];
  var state = {
    nav: 'top', feed: 'all', lang: LANGS.indexOf(store.get('petto-lang')) >= 0 ? store.get('petto-lang') : 'en',
    langMenu: false, menu: false, step: 0, open: 0, pick: -1, grid: 'masonry',
    theme: store.get('petto-theme') === 'light' ? 'light' : 'dark'
  };
  var L = TEXT[state.lang];
  var els = {
    header: document.querySelector('header'), head: $('heroHead'), phone: $('heroPhone'),
    hero: $('top'), app: $('app'), appPin: $('appPin'), foot: $('join'),
    cards: Array.prototype.slice.call(document.querySelectorAll('[data-card]'))
  };
  var appProgress = 0;

  /* ================= static text (data-t) ================= */
  function applyText() {
    L = TEXT[state.lang];
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (n) {
      var k = n.getAttribute('data-t'); if (k in L) n.textContent = L[k];
    });
    ['alt', 'aria-label', 'title'].forEach(function (a) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-t-' + a + ']'), function (n) {
        var k = n.getAttribute('data-t-' + a); if (k in L) n.setAttribute(a, L[k]);
      });
    });
  }

  /* ================= theme, language, menu ================= */
  var LANG_DEFS = [['en', 'English', 'EN', 'Inter'], ['bn', 'বাংলা', 'বাং', 'Hind Siliguri'], ['ar', 'العربية', 'عر', 'IBM Plex Sans Arabic']];
  function paintRoot() {
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('lang', state.lang);
    root.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('data-menu', state.menu ? 'open' : 'closed');
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.lang = state.lang;
    var tl = state.theme === 'dark' ? L.toLight : L.toDark;
    var tb = $('themeBtn'); tb.setAttribute('aria-label', tl); tb.setAttribute('title', tl);
    var mb = $('menuBtn'); mb.setAttribute('aria-expanded', state.menu ? 'true' : 'false');
    mb.setAttribute('aria-label', state.menu ? L.menuClose : L.menuOpen);
    $('langShort').textContent = LANG_DEFS.filter(function (d) { return d[0] === state.lang; })[0][2];
    $('langBtn').setAttribute('aria-expanded', state.langMenu ? 'true' : 'false');
  }
  function paintLangMenu() {
    var host = $('langMenuHost');
    if (!state.langMenu) { host.innerHTML = ''; return; }
    host.innerHTML = '<div class="lang-menu" role="menu" style="position: absolute; top: 50px; inset-inline-end: 0; z-index: 40; min-width: 170px; padding: 6px; border-radius: 14px; background: var(--surf); border: 1px solid rgba(var(--fg),.12); box-shadow: 0 20px 40px var(--shadow)">' +
      LANG_DEFS.map(function (d) {
        var on = d[0] === state.lang;
        return '<button type="button" role="menuitemradio" aria-checked="' + on + '" data-lang="' + d[0] + '" lang="' + d[0] + '" style="width: 100%; min-height: 44px; padding: 0 12px; border: 0; border-radius: 10px; background: ' + (on ? 'rgba(var(--fg),.08)' : 'transparent') + '; color: var(--text); display: flex; align-items: center; justify-content: space-between; gap: 12px; font: 600 15px \'' + d[3] + '\', sans-serif; cursor: pointer; text-align: start">' + d[1] + '<span style="font-size: 12px; color: var(--quiet)">' + d[2] + '</span></button>';
      }).join('') + '</div>';
  }
  function setLang(code) {
    state.lang = code; state.langMenu = false; state.menu = false;
    store.set('petto-lang', code);
    applyText(); paintRoot(); paintLangMenu();
    buildNav(); paintNav(); buildGrid(); buildFeedChips(); buildFeedLayers(); paintFeed();
    buildSteps(); paintSteps(); buildFaqs(); paintFaqs(); buildPicks(); paintPicks();
    fitAppPhone(); update();
  }
  $('themeBtn').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    store.set('petto-theme', state.theme); paintRoot();
  });
  $('menuBtn').addEventListener('click', function () { state.menu = !state.menu; paintRoot(); });
  $('langBtn').addEventListener('click', function (e) { e.stopPropagation(); state.langMenu = !state.langMenu; paintRoot(); paintLangMenu(); });
  $('langMenuHost').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-lang]') : null;
    if (b) setLang(b.getAttribute('data-lang'));
  });
  document.addEventListener('click', function (e) {
    if (state.langMenu && !(e.target.closest && e.target.closest('#langMenuHost, #langBtn'))) { state.langMenu = false; paintRoot(); paintLangMenu(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.langMenu) { state.langMenu = false; paintRoot(); paintLangMenu(); $('langBtn').focus(); }
  });

  /* ================= nav ================= */
  var NAV = [['top', 'navIntro'], ['offer', 'navFeatures'], ['feed', 'navFeed'], ['app', 'navApp'], ['vets', 'navVets'], ['faq', 'navFaq']];
  function buildNav() {
    $('navLinks').innerHTML = NAV.map(function (n) {
      return '<a href="#' + n[0] + '" data-nav="' + n[0] + '" style="padding: 10px 14px; border-radius: 9px; text-decoration: none; transition: background .3s, color .3s">' + esc(L[n[1]]) + '</a>';
    }).join('');
  }
  function paintNav() {
    Array.prototype.forEach.call($('navLinks').children, function (a) {
      var on = a.getAttribute('data-nav') === state.nav;
      a.setAttribute('aria-current', on ? 'true' : 'false');
      a.style.background = on ? 'rgba(var(--fg),.1)' : 'transparent';
      a.style.color = on ? 'var(--text)' : 'var(--muted)';
    });
  }

  /* smooth nav scrolling */
  var glide = 0;
  function glideTo(el) {
    var se = document.scrollingElement || document.documentElement;
    var scrolls = se.scrollHeight > window.innerHeight + 50;
    if (!scrolls) { el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); return; }
    var from = window.scrollY || se.scrollTop;
    var to = Math.max(0, from + el.getBoundingClientRect().top - 72);
    if (reduced()) { window.scrollTo(0, to); return; }
    if (glide) cancelAnimationFrame(glide);
    var dist = to - from, dur = Math.min(1400, 500 + Math.abs(dist) * 0.25), t0 = performance.now();
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var step = function (now) {
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(t));
      glide = t < 1 ? requestAnimationFrame(step) : 0;
    };
    glide = requestAnimationFrame(step);
  }
  window.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || !root.contains(a)) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (state.menu) { state.menu = false; paintRoot(); }
    glideTo(el);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  }, true);

  /* ================= hero: grid switch + photo tiles ================= */
  var PHOTOS = ['8db092cfb368f2fc8b9492edcdfc5ef7', '43df0ef579ed993b294956ec24b4b7e4', 'f5d5825a480968321e638b87cf7bdd4c', '8a4c8562af639ade62f71825a9521de7', 'a6240391bb11317cc841d6551294b9a8', '422ba6fed55ff3dd4697427292665f1f', '0414acde033e5babbb106d82b189339e', '436fa4296086508599077f9f3d6a089d', '25a5d1522a40534b9aee50882345dae3', 'bfb0507f93793f5f401d6d9e9953542a', '8196464a7cf34eaaa4a86ca0c29c5dd3', '382d4e3cc8d182e4c59ac416506c2680', '7183eae8b06dbb6e360fb76e75f7dc32', 'eb169b8efa9d71bea559c829f9a5baf4', '305fb14b3ff4386666a0909f8754c622', '107865c297dae9065a7c2e3215285d90', '70e2fba2a877b530c657f3caed03a58d', '0ad87db5e27a36fd158425e06d13d386', '412e3cf4aaf183c3b27a46dc38ccd59a', '9602ebc06d1fc0aefaed85d93451f89e', 'c86c420a72a04611e659590996ce4e8e', '7badd34146384c157d3cf0fa406a8053', '4348778dfed1bf678a547bbd898465ca', 'e2f9dc660cc39a1991c19ae4b001ad79', 'ab7624e16672b2a9b387bf76682b4008', '4d0466ba663eb14f095288d13d45424e', 'd4be2e0729ff5d6f77a79a721afffc47', '1b75c26992ce327417e35271990fa59e', '1fdd31a1dd8b6ab505f2a5d6bc3d57a5', '9d82d0cb354bc4c18860c26f418749df'];
  var INFO = [['Mishti', 'Cat · Dhaka'], ['Bagha', 'Dog · Cox’s Bazar'], ['Simba', 'Cat · Mirpur'], ['Bhulu', 'Dog · Sylhet'], ['Pinky', 'Cat · Uttara'], ['Tuni', 'Rabbit · Gulshan'], ['Raja', 'Dog · Rajshahi'], ['Lali', 'Cat · Banani'], ['Mithu', 'Parrot · Khulna'], ['Kalo', 'Cat · Dhanmondi'], ['Biscuit', 'Dog · Chattogram'], ['Rani', 'Cat · Bogura'], ['Coco', 'Dog · Gazipur'], ['Jerry', 'Cat · Mohammadpur'], ['Chotu', 'Hamster · Feni'], ['Moti', 'Dog · Rangpur'], ['Kitty', 'Cat · Bashundhara'], ['Tushar', 'Dog · Uttara'], ['Fuchka', 'Cat · Mymensingh'], ['Ghoti', 'Rabbit · Barishal'], ['Babu', 'Dog · Cumilla'], ['Pakhi', 'Cat · Jashore'], ['Doodle', 'Dog · Narayanganj'], ['Shona', 'Cat · Tangail'], ['Lalu', 'Macaw · Sylhet'], ['Bijli', 'Dog · Khulna'], ['Golu', 'Cat · Mirpur'], ['Tiger', 'Dog · Bogura'], ['Puchi', 'Kitten · Dhaka'], ['Bunny', 'Rabbit · Rajshahi']];
  var HEART = '<span class="heart"><svg width="16" height="16" viewBox="0 0 24 24" fill="#0B0B12" aria-hidden="true"><path d="M12 21C5 16 2 12.5 2 8.5 2 5.5 4.4 3 7.4 3c1.9 0 3.6 1 4.6 2.6C13 4 14.7 3 16.6 3 19.6 3 22 5.5 22 8.5 22 12.5 19 16 12 21z"/></svg></span>';

  function layoutRows(layout) {
    var rows = [], n = 0;
    function mk(pi, x, y, h) {
      var dy = 450 - (y + h / 2), d = 0.55 + Math.hypot(x, dy) / 1500;
      var t = { src: '/assets/img/' + PHOTOS[pi] + '.jpg', name: INFO[pi][0], meta: INFO[pi][1], x: x, y: y, h: h, dx: -x, dy: dy,
        r: ((n * 37) % 50) - 25, d: d.toFixed(2), bd: (d + 1.4).toFixed(2), bt: 3 + (n % 4), heart: n % 6 === 2, hd: (2.5 + (n % 9) * 0.8).toFixed(1) };
      n++; return t;
    }
    var r, c;
    if (layout === 'squares') {
      for (r = 0; r < 5; r++) {
        var tiles = [];
        rows.push({ sx: (r % 2 ? 1 : -1) * (260 + Math.abs(r - 2) * 70), sy: (r - 2) * 50, tiles: tiles });
        for (c = -5; c <= 5; c++) tiles.push(mk((n * 7) % 30, c * 180 + (r % 2 ? 90 : 0), 24 + r * 180, 164));
      }
    } else {
      var heights = [210, 260, 180, 300, 230, 190, 280, 220, 250];
      var startY = [-40, 30, -90, 10, -60, 40, -20, -100, 20];
      for (c = -4; c <= 4; c++) {
        var ci = c + 4, tl = [];
        rows.push({ sx: c * 40, sy: (ci % 2 ? 1 : -1) * (180 + Math.abs(c) * 30), tiles: tl });
        var y = startY[ci], k = ci * 3;
        while (y < 920) {
          var h = heights[k % heights.length];
          tl.push(mk((n * 11) % 30, c * 180, y, h));
          y += h + 16; k++;
        }
      }
    }
    return rows;
  }
  /* Hero scroll drift: transforms are written straight to the few elements that move. */
  var heroP = 0, heroRows = [];
  function paintHero() {
    var p = heroP;
    heroRows.forEach(function (r) { r.el.style.transform = 'translate(' + (p * r.sx).toFixed(2) + 'px,' + (p * r.sy).toFixed(2) + 'px)'; });
    if (els.phone) els.phone.style.transform = 'translateY(' + (p * -140).toFixed(2) + 'px) scale(' + (1 - p * 0.08).toFixed(4) + ')';
    if (els.head) {
      els.head.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(4);
      els.head.style.transform = 'translateY(' + (p * -90).toFixed(2) + 'px)';
    }
  }

  /* Phones only get the tiles that can show. A tile is kept if the box it sweeps (scroll drift, 60px pan,
     10px bob) reaches inside both the stage and the edge-fade ellipse (outside it the fade is solid). */
  var narrow = window.matchMedia('(max-width: 640px)');
  function stageBox() {
    var s = document.querySelector('#top .stage-in');
    return { w: s.offsetWidth, h: s.offsetHeight };
  }
  function canShow(t, row, box) {
    var x0 = t.x - 82 + Math.min(0, row.sx) - 60, x1 = t.x + 82 + Math.max(0, row.sx) + 60;
    var y0 = t.y + Math.min(0, row.sy) - 10, y1 = t.y + t.h + Math.max(0, row.sy);
    if (x1 <= -box.w / 2 || x0 >= box.w / 2 || y1 <= 0 || y0 >= box.h) return false;
    var cy = box.h * 0.52;
    var nx = Math.max(x0, Math.min(0, x1)) / (box.w * 0.62), ny = (Math.max(y0, Math.min(cy, y1)) - cy) / (box.h * 0.72);
    return nx * nx + ny * ny < 1;
  }

  /* Tiles are patched in place (not rebuilt), so switching Masonry/Squares glides them to new spots. */
  function buildTiles() {
    var host = $('tileRows'), rows = layoutRows(state.grid);
    if (narrow.matches) {
      var box = stageBox();
      rows.forEach(function (row) { row.tiles = row.tiles.filter(function (t) { return canShow(t, row, box); }); });
    }
    while (host.children.length > rows.length) host.removeChild(host.lastChild);
    rows.forEach(function (row, i) {
      var rowEl = host.children[i];
      if (!rowEl) {
        rowEl = document.createElement('div');
        rowEl.style.cssText = 'position: absolute; inset: 0';
        host.appendChild(rowEl);
      }
      while (rowEl.children.length > row.tiles.length) rowEl.removeChild(rowEl.lastChild);
      row.tiles.forEach(function (t, j) {
        var el = rowEl.children[j];
        if (!el) {
          el = document.createElement('div');
          el.className = 'tile';
          el.innerHTML = '<img alt="" loading="eager" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block"><div style="position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 12px 10px; background: linear-gradient(transparent, rgba(11,11,18,.82))"><div class="t-name" style="font: 600 13px \'Inter\', sans-serif; color: #FFFFFF"></div><div class="t-meta" style="font: 500 11px \'Inter\', sans-serif; color: #E9E7F4"></div></div>';
          rowEl.appendChild(el);
        }
        el.style.left = 'calc(50% + ' + t.x + 'px)'; el.style.top = t.y + 'px'; el.style.height = t.h + 'px';
        el.style.setProperty('--dx', t.dx + 'px'); el.style.setProperty('--dy', t.dy + 'px'); el.style.setProperty('--r', t.r + 'deg');
        el.style.animationDelay = t.d + 's, ' + t.bd + 's'; el.style.animationDuration = '1.4s, ' + t.bt + 's';
        var img = el.firstChild; if (img.getAttribute('src') !== t.src) img.setAttribute('src', t.src);
        el.querySelector('.t-name').textContent = t.name; el.querySelector('.t-meta').textContent = t.meta;
        var heart = el.querySelector('.heart');
        if (t.heart) {
          if (!heart) { el.insertAdjacentHTML('beforeend', HEART); heart = el.querySelector('.heart'); }
          heart.style.animationDelay = t.hd + 's';
        } else if (heart) heart.remove();
      });
    });
    heroRows = rows.map(function (row, i) { return { el: host.children[i], sx: row.sx, sy: row.sy }; });
    paintHero();
  }
  function buildGrid() {
    $('gridBtns').innerHTML = [['masonry', L.gridMasonry], ['squares', L.gridSquares]].map(function (g) {
      return '<button type="button" data-grid="' + g[0] + '" style="min-height: 40px; padding: 0 16px; border-radius: 999px; border: 0; font: 600 13px \'Inter\', sans-serif; cursor: pointer; transition: background .3s, color .3s">' + esc(g[1]) + '</button>';
    }).join('');
    paintGrid();
  }
  function paintGrid() {
    Array.prototype.forEach.call($('gridBtns').children, function (b) {
      var on = b.getAttribute('data-grid') === state.grid;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.background = on ? '#FFE98A' : 'transparent'; b.style.color = on ? '#0B0B12' : 'var(--text4)';
    });
  }
  $('gridBtns').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-grid]') : null;
    if (!b || b.getAttribute('data-grid') === state.grid) return;
    state.grid = b.getAttribute('data-grid'); paintGrid(); buildTiles();
  });

  /* ================= feed ================= */
  var POSTS = [
    ['moment', '8db092cfb368f2fc8b9492edcdfc5ef7', 'Mishti', 'Mirpur', 'ps1', null, 300],
    ['moment', null, 'Golu', 'Mirpur', 'ps15', null, 0, 'pt15', 'd4be2e0729ff5d6f77a79a721afffc47'],
    ['lost', '8a4c8562af639ade62f71825a9521de7', 'Bhulu', 'Mirpur 10', 'ps2', 'bSaw', 220],
    ['adopt', '1fdd31a1dd8b6ab505f2a5d6bc3d57a5', 'Puchi', 'Dhanmondi', 'ps3', 'bInterested', 260],
    ['help', '43df0ef579ed993b294956ec24b4b7e4', 'Bagha', 'Banani', 'ps4', 'bHelp', 220],
    ['moment', '25a5d1522a40534b9aee50882345dae3', 'Mithu', 'Khulna', 'ps5', null, 280],
    ['found', '9d82d0cb354bc4c18860c26f418749df', 'Bunny', 'Uttara', 'ps6', 'bMine', 220],
    ['moment', 'f5d5825a480968321e638b87cf7bdd4c', 'Simba', 'Mirpur', 'ps7', null, 260],
    ['lost', '0414acde033e5babbb106d82b189339e', 'Raja', 'Rajshahi', 'ps8', 'bSaw', 230],
    ['help', 'a6240391bb11317cc841d6551294b9a8', 'Pinky', 'Uttara', 'ps9', 'bHelp', 220],
    ['adopt', '0ad87db5e27a36fd158425e06d13d386', 'Tushar', 'Uttara', 'ps10', 'bInterested', 250],
    ['moment', 'ab7624e16672b2a9b387bf76682b4008', 'Lalu', 'Sylhet', 'ps11', null, 280],
    ['found', 'eb169b8efa9d71bea559c829f9a5baf4', 'Jerry', 'Mohammadpur', 'ps12', 'bMine', 230],
    ['help', '7183eae8b06dbb6e360fb76e75f7dc32', 'Coco', 'Gazipur', 'ps13', 'bHelp', 220],
    ['adopt', 'e2f9dc660cc39a1991c19ae4b001ad79', 'Shona', 'Tangail', 'ps14', 'bInterested', 260]
  ];
  var TAGS = { moment: ['tMoment', '#C9B8FF'], lost: ['tLost', '#FFC4A8'], found: ['tFound', '#A8F0D1'], help: ['tHelp', '#B5D8FF'], adopt: ['tAdopt', '#FFB8DA'] };
  var FEED_TYPES = ['all', 'moment', 'lost', 'help', 'adopt'];
  var IC = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var IMG = function (id) { return '/assets/img/' + id + '.jpg'; };

  function postHtml(d) {
    var tag = L[TAGS[d[0]][0]], bg = TAGS[d[0]][1], av = IMG(d[8] || d[1]);
    return '<article class="card" style="border-radius: 22px; padding: 14px; margin-bottom: 16px">' +
      '<div style="display: flex; align-items: center; gap: 10px"><img src="' + av + '" alt="" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover"><div style="flex: 1; min-width: 0"><div style="font-weight: 700; font-size: 14px">' + esc(d[2]) + '</div><div style="font-size: 12px; color: var(--quiet)">' + esc(d[3]) + '</div></div><span style="font-size: 11px; font-weight: 800; letter-spacing: .04em; padding: 5px 10px; border-radius: 999px; background: ' + bg + '; color: #0B0B12">' + esc(tag) + '</span></div>' +
      (d[1] ? '<img src="' + IMG(d[1]) + '" alt="" loading="lazy" style="display: block; width: 100%; height: ' + d[6] + 'px; object-fit: cover; border-radius: 16px; margin-top: 12px">' : '') +
      (d[7] ? '<p class="hd serif" style="margin: 14px 2px 0; font-size: 22px; line-height: 1.2; color: var(--text)">' + esc(L[d[7]]) + '</p>' : '') +
      '<p style="margin: 12px 2px 0; font-size: 15px; line-height: 1.5; color: var(--text2)">' + esc(L[d[4]]) + '</p>' +
      '<div style="display: flex; align-items: center; gap: 16px; margin-top: 12px; color: var(--quiet)">' +
      IC('M12 20c-5-3.5-8-6.5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3.5-3 6.5-8 10z') + IC('M4 5h16v11H8l-4 4z') + IC('M6 3h12v18l-6-4-6 4z') +
      (d[5] ? '<span style="margin-inline-start: auto; font-size: 12px; font-weight: 700; padding: 8px 14px; border-radius: 10px; background: ' + bg + '; color: #0B0B12">' + esc(L[d[5]]) + '</span>' : '') +
      '</div></article>';
  }
  function buildFeedLayers() {
    $('feedLayers').innerHTML = FEED_TYPES.map(function (ft) {
      var sh = POSTS.filter(function (d) { return ft === 'all' || d[0] === ft || (ft === 'lost' && d[0] === 'found'); });
      var lp = sh.slice(); while (lp.length < 6) lp = lp.concat(sh);
      return '<div class="feed-layer" data-feed="' + ft + '"><div class="feed-track" style="display: flex; flex-direction: column; gap: 0; padding: 16px; max-width: 420px; margin: 0 auto">' + lp.concat(lp).map(postHtml).join('') + '</div></div>';
    }).join('');
  }
  function buildFeedChips() {
    var defs = [['all', L.fAll], ['moment', L.fMoments], ['lost', L.fLost], ['help', L.fHelp], ['adopt', L.fAdopt]];
    $('feedChips').innerHTML = defs.map(function (c) {
      return '<button type="button" data-feed="' + c[0] + '" style="min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid; font: 600 14px \'Inter\', sans-serif; cursor: pointer; transition: all .3s cubic-bezier(.2,.8,.2,1)">' + esc(c[1]) + '</button>';
    }).join('');
  }
  function paintFeed() {
    var sel = Math.max(0, FEED_TYPES.indexOf(state.feed));
    Array.prototype.forEach.call($('feedChips').children, function (b) {
      var on = b.getAttribute('data-feed') === state.feed;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.background = on ? '#FFB8DA' : 'rgba(var(--fg),.05)'; b.style.color = on ? '#0B0B12' : 'var(--text)';
      b.style.borderColor = on ? '#FFB8DA' : 'rgba(var(--fg),.16)';
    });
    Array.prototype.forEach.call($('feedLayers').children, function (ly, i) {
      var on = i === sel;
      ly.style.opacity = on ? 1 : 0; ly.style.transform = 'translateY(' + (on ? 0 : (i < sel ? -40 : 40)) + 'px) scale(' + (on ? 1 : 0.96) + ')';
      ly.style.pointerEvents = on ? 'auto' : 'none'; ly.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  $('feedChips').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-feed]') : null;
    if (!b || b.getAttribute('data-feed') === state.feed) return;
    state.feed = b.getAttribute('data-feed'); paintFeed();
  });

  /* ================= "Inside the app": pinned steps + phone screens ================= */
  var TINTS = ['rgba(201,184,255,.32)', 'rgba(201,184,255,.32)', 'rgba(168,240,209,.30)', 'rgba(255,233,138,.26)', 'rgba(181,216,255,.32)'];
  var ACCENT = ['var(--t-lav)', 'var(--t-lav)', 'var(--t-mint)', 'var(--t-butter)', 'var(--t-sky)'];
  var BN_NUM = ['০১', '০২', '০৩', '০৪', '০৫'];
  function buildSteps() {
    $('steps').innerHTML = [0, 1, 2, 3, 4].map(function (i) {
      return '<li class="step" style="display: grid; grid-template-columns: 44px 1fr; gap: 16px; padding: 12px 0">' +
        '<span class="s-num" style="font: 600 14px \'Inter\', sans-serif; padding-top: 6px">' + (state.lang === 'bn' ? BN_NUM[i] : '0' + (i + 1)) + '</span>' +
        '<div><div class="hd" style="font-size: 26px">' + esc(L['st' + i]) + '</div><div class="step-body" style="color: var(--muted); font-size: 16px; line-height: 1.55; margin-top: 6px; max-width: 400px">' + esc(L['sb' + i]) + '</div>' +
        '<div style="margin-top: 14px; height: 2px; border-radius: 2px; background: rgba(var(--fg),.08); overflow: hidden; max-width: 400px"><div class="s-fill" style="height: 100%"></div></div></div></li>';
    }).join('');
  }
  function paintSteps() {
    var s = appProgress;
    Array.prototype.forEach.call($('steps').children, function (li, i) {
      var on = i === state.step, local = Math.min(1, Math.max(0, s * 5 - i)), color = on ? ACCENT[i] : 'var(--quiet)';
      li.setAttribute('data-on', on ? 'true' : 'false');
      li.style.opacity = on ? 1 : 0.32; li.style.transform = 'translateX(' + (on ? 0 : -6) + 'px)';
      li.querySelector('.s-num').style.color = color;
      var f = li.querySelector('.s-fill'); f.style.width = Math.round(local * 100) + '%'; f.style.background = color;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-scr]'), function (sc) {
      var i = +sc.getAttribute('data-scr'), on = i === state.step;
      sc.style.opacity = on ? 1 : 0; sc.style.transform = 'translateY(' + (on ? 0 : (i < state.step ? -40 : 40)) + 'px) scale(' + (on ? 1 : 0.96) + ')';
    });
    $('appGlow').style.background = 'radial-gradient(closest-side, ' + TINTS[state.step] + ', transparent)';
    $('appPhone').setAttribute('aria-label', 'Petto app screen: ' + L['st' + state.step]);
  }

  /* Phones: size the mockup to the room left between the title and the steps (--ps). */
  function fitAppPhone() {
    var pin = els.appPin;
    if (!pin) return;
    if (!window.matchMedia('(max-width: 640px)').matches) { pin.style.removeProperty('--ps'); pin.style.removeProperty('--ph'); return; }
    var h2 = pin.querySelector('.app-copy h2'), row = pin.querySelector('.app-row');
    var room = pin.clientHeight - h2.offsetHeight - $('steps').offsetHeight - 44; /* row padding and gaps */
    /* The frame may be as short as 500px (every screen still fits), so its content can be drawn larger. */
    var s = Math.max(0.56, Math.min(room / 500, (row.clientWidth - 40) / 280, 1.35));
    pin.style.setProperty('--ps', s.toFixed(3));
    pin.style.setProperty('--ph', Math.round(Math.max(500, Math.min(580, room / s))) + 'px');
  }

  /* ================= Q&A accordion ================= */
  function buildFaqs() {
    $('faqList').innerHTML = [0, 1, 2, 3, 4].map(function (i) {
      return '<div style="border-bottom: 1px solid rgba(var(--fg),.1)">' +
        '<button type="button" class="faq-q" data-faq="' + i + '" style="width: 100%; padding: 30px 0; display: flex; justify-content: space-between; align-items: center; gap: 24px; background: transparent; border: 0; font: 600 clamp(22px, 2.3vw, 30px)/1.2 \'Inter Tight\', sans-serif; letter-spacing: -0.02em; text-align: left; cursor: pointer; transition: color .4s">' +
        '<span>' + esc(L['q' + i]) + '</span><span class="f-ico" aria-hidden="true" style="flex-shrink: 0; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: transform .6s cubic-bezier(.2,.8,.2,1), background .4s"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></button>' +
        '<div class="faq-a"><div style="overflow: hidden"><p class="faq-p" style="margin: 0; padding: 0 72px 30px 0; color: var(--muted); font-size: 18px; line-height: 1.65">' + esc(L['a' + i]) + '</p></div></div></div>';
    }).join('');
  }
  function paintFaqs() {
    Array.prototype.forEach.call($('faqList').children, function (row, i) {
      var on = state.open === i, q = row.querySelector('.faq-q'), ico = row.querySelector('.f-ico'), a = row.querySelector('.faq-a');
      q.setAttribute('aria-expanded', on ? 'true' : 'false'); q.style.color = on ? 'var(--text)' : 'var(--text4)';
      ico.style.background = on ? '#FFE98A' : 'rgba(var(--fg),.08)'; ico.style.color = on ? '#0B0B12' : 'var(--text)';
      ico.style.transform = 'rotate(' + (on ? 45 : 0) + 'deg)';
      a.style.gridTemplateRows = on ? '1fr' : '0fr'; a.style.opacity = on ? 1 : 0;
    });
  }
  $('faqList').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-faq]') : null;
    if (!b) return;
    var i = +b.getAttribute('data-faq'); state.open = state.open === i ? -1 : i; paintFaqs();
  });

  /* ================= footer quiz ================= */
  var PICK_COLS = ['#C9B8FF', '#A8F0D1', '#FFC4A8', '#FFE98A'];
  function buildPicks() {
    $('picks').innerHTML = [0, 1, 2, 3].map(function (i) {
      return '<button type="button" data-pick="' + i + '" style="min-height: 52px; padding: 0 22px; border-radius: 999px; border: 1px solid; font: 600 16px \'Inter\', sans-serif; cursor: pointer; transition: all .35s cubic-bezier(.2,.8,.2,1)">' + esc(L['p' + i]) + '</button>';
    }).join('');
  }
  function paintPicks() {
    Array.prototype.forEach.call($('picks').children, function (b, i) {
      var on = state.pick === i;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.background = on ? PICK_COLS[i] : 'rgba(var(--fg),.05)'; b.style.color = on ? '#0B0B12' : 'var(--text)';
      b.style.borderColor = on ? PICK_COLS[i] : 'rgba(var(--fg),.16)';
    });
    $('answer').textContent = state.pick >= 0 ? L['r' + state.pick] : L.pickPrompt;
  }
  $('picks').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-pick]') : null;
    if (!b) return;
    state.pick = +b.getAttribute('data-pick'); paintPicks();
  });
  /* There is no sign-up service behind this form yet, so it does not submit anywhere. */
  $('joinForm').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ================= scroll-linked values: hero drift, --c (cards), --f (footer) ================= */
  var raf = 0, ioP = 0, scrolling = false, stopTimer = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }
  function onPageScroll() {
    scrolling = true;
    clearTimeout(stopTimer);
    stopTimer = setTimeout(function () { scrolling = false; onScroll(); }, 150);
    onScroll();
  }
  function update() {
    /* 1. read all layout */
    var vh = window.innerHeight || 900, se = document.scrollingElement || document.documentElement;
    var scrollY = window.scrollY || se.scrollTop, scrollH = se.scrollHeight;
    var rh = els.hero && els.hero.getBoundingClientRect();
    var rApp = els.app && els.appPin && els.app.getBoundingClientRect(), pinH = rApp ? els.appPin.offsetHeight : 0;
    var rCards = els.cards.map(function (c) { return c.getBoundingClientRect(); });
    var cur = 'top';
    NAV.forEach(function (n) { var el = document.getElementById(n[0]); if (el && el.getBoundingClientRect().top <= 140) cur = n[0]; });
    var rf = els.foot && els.foot.getBoundingClientRect();

    /* 2. write */
    if (els.header) {
      els.header.classList.toggle('at-top', scrollY < 24);
      els.header.classList.toggle('over-hero', !!rh && rh.bottom > 0);
    }
    if (rh) {
      var onScreen = rh.bottom > 0 && rh.top < vh;
      els.hero.classList.toggle('still', scrolling || !onScreen);
      if (onScreen) {
        var hp = reduced() ? 0 : (scrollH > vh + 50 ? Math.min(1, Math.max(0, -rh.top / rh.height)) : ioP);
        if (Math.abs(hp - heroP) > 0.0001) { heroP = hp; paintHero(); }
      }
    }
    var span = rApp ? rApp.height - pinH : 0;
    var s = span > 0 ? Math.min(1, Math.max(0, -rApp.top / span)) : 0, step = Math.min(4, Math.floor(s * 5));
    var changed = Math.abs(s - appProgress) > 0.002;
    appProgress = s;
    if (step !== state.step) { state.step = step; paintSteps(); } else if (changed) paintSteps();
    for (var i = 0; i < 3; i++) {
      var ra = rCards[i], rb = rCards[i + 1];
      if (!ra || !rb) continue;
      els.cards[i].style.setProperty('--c', Math.min(1, Math.max(0, (ra.bottom - rb.top) / ra.height)).toFixed(4));
    }
    if (cur !== state.nav) { state.nav = cur; paintNav(); }
    if (rf) {
      var f = rf.height > vh * 2 ? 1 : Math.min(1, Math.max(0, (vh - rf.top) / rf.height));
      els.foot.style.setProperty('--f', f.toFixed(4));
    }
  }

  /* ================= start ================= */
  applyText(); paintRoot();
  buildNav(); paintNav(); buildGrid(); buildTiles();
  buildFeedChips(); buildFeedLayers(); paintFeed();
  buildSteps(); paintSteps(); buildFaqs(); paintFaqs(); buildPicks(); paintPicks();
  fitAppPhone();
  if (document.fonts) document.fonts.ready.then(fitAppPhone); /* web fonts change the text height */

  if (els.hero && window.IntersectionObserver) {
    var th = []; for (var t = 0; t <= 100; t++) th.push(t / 100);
    new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        var b = en.boundingClientRect, r = en.intersectionRect;
        ioP = !en.isIntersecting ? (ioP > 0.5 ? 1 : 0) : Math.min(1, Math.max(0, (r.top - b.top) / b.height));
      });
      onScroll();
    }, { threshold: th }).observe(els.hero);
  }
  window.addEventListener('scroll', onPageScroll, { passive: true });
  /* Hidden tabs get no animation frames, so the class is set here and styles are flushed at once. */
  function onVisibility() {
    if (!els.hero) return;
    els.hero.classList.toggle('tab-hidden', document.hidden);
    var sway = els.hero.querySelector('.pa-sway');
    if (sway) window.getComputedStyle(sway).getPropertyValue('animation-play-state');
  }
  document.addEventListener('visibilitychange', onVisibility);
  onVisibility();
  /* Rebuild the tiles when crossing 640px, or when a phone's width changes (not on URL-bar height changes). */
  var builtNarrow = narrow.matches, builtW = window.innerWidth;
  window.addEventListener('resize', function () {
    var w = window.innerWidth;
    if (narrow.matches !== builtNarrow || (narrow.matches && w !== builtW)) { builtNarrow = narrow.matches; builtW = w; buildTiles(); }
    fitAppPhone(); onScroll();
  });
  update();
})();
