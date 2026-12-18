// ─── 1. EINMALIGER AUFBAU DES HERO-ZEICHENS (NICHT BEI REDUZIERTER BEWEGUNG) ───
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function runEntrance() {
    if (document.body && (document.body.classList.contains('legal-page') || document.body.classList.contains('error-page'))) {
      return;
    }
    try {
      if (sessionStorage.getItem('mh_intro_seen') === '1') return;
      sessionStorage.setItem('mh_intro_seen', '1');
    } catch (e) {}

    // Einmaliger Aufbau des Zeichens auf der Startseite (DESIGN.md 7: einzige Bewegung ohne Nutzeraktion)
    var ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var pairs = [
      ['sphere-yellow', 'translate3d(0px, -24px, 0) scale(0.9)'],
      ['sphere-blue',   'translate3d(-24px, 18px, 0) scale(0.9)'],
      ['sphere-red',    'translate3d(24px, 18px, 0) scale(0.9)']
    ];

    pairs.forEach(function (pair, i) {
      var el = document.getElementById(pair[0]);
      if (el && el.animate) {
        el.animate([
          { transform: pair[1] },
          { transform: 'translate3d(0px, 0px, 0) scale(1)' }
        ], { duration: 480, delay: i * 70, easing: ease, fill: 'backwards' });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runEntrance);
  } else {
    runEntrance();
  }
})();

// ─── 2. KOPFZEILE, MENÜ UND SPRACHWAHL ───
(function () {
  var header = document.getElementById('main-nav');
  if (header) {
    var compact = false;
    var ticking = false;
    function updateHeader() {
      var y = window.scrollY;
      var next = compact ? y > 16 : y > 48;
      if (next !== compact) {
        compact = next;
        header.classList.toggle('compact', compact);
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
    updateHeader();
  }

  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    function setMenuOpen(open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      mobileMenu.hidden = !open;
    }

    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenuOpen(false); });
    });

    document.addEventListener('click', function (e) {
      if (!mobileMenu.hidden && !mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    // Menü gibt es nur bis 960 px: beim Wechsel auf Desktop schließen
    var desktopMq = window.matchMedia('(min-width: 961px)');
    var onDesktop = function () { if (desktopMq.matches) setMenuOpen(false); };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktop);
    else if (desktopMq.addListener) desktopMq.addListener(onDesktop);
  }

  // Sprachwahl merken und beim Wechsel den Abschnitt (Anker) behalten
  document.querySelectorAll('[data-lang-link]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetLang = link.getAttribute('data-lang-link');
      try {
        if (targetLang) localStorage.setItem('mh_lang', targetLang);
      } catch (err) {}
      if (window.location.hash && !link.getAttribute('aria-current')) {
        var base = link.getAttribute('href') || '/';
        if (base.indexOf('#') === -1) {
          e.preventDefault();
          window.location.href = base + window.location.hash;
        }
      }
    });
  });
})();

// ─── 3. TAG / NACHT / SYSTEM UND FARBLICHTSPIEL ───
// mh_theme: "day" oder "night" = eigene Wahl, fehlt = System. Gleiche Regel wie theme-boot.js
// und MoritzHammer/library, damit beide Seiten unter derselben Domain gleich aussehen.
var THEME_COLORS = { day: '#F5F2EC', night: '#101113' };
var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readThemePref() {
  var v = null;
  try { v = localStorage.getItem('mh_theme'); } catch (e) {}
  return v === 'day' || v === 'night' ? v : 'system';
}

function applyTheme(pref) {
  var night = pref === 'night' || (pref === 'system' && !!systemDark && systemDark.matches);
  var root = document.documentElement;
  root.classList.toggle('is-night', night);
  root.setAttribute('data-theme-pref', pref);

  // Adressleiste: bei eigener Wahl fest, sonst wieder dem System überlassen
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < metas.length; i++) {
    var m = metas[i];
    if (pref === 'system') {
      var media = m.getAttribute('media') || '';
      m.setAttribute('content', media.indexOf('dark') >= 0 ? THEME_COLORS.night : THEME_COLORS.day);
    } else {
      m.setAttribute('content', night ? THEME_COLORS.night : THEME_COLORS.day);
    }
  }

  document.querySelectorAll('[data-mode-btn]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-mode-btn') === pref));
  });
}

function setThemePref(pref) {
  try {
    if (pref === 'system') localStorage.removeItem('mh_theme');
    else localStorage.setItem('mh_theme', pref);
  } catch (e) {}
  applyTheme(pref);
}

(function () {
  applyTheme(readThemePref());

  // Ein Handler für alle Umschalter (Kopf und Menü bleiben synchron)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-mode-btn]') : null;
    if (btn) setThemePref(btn.getAttribute('data-mode-btn'));
  });

  // Systemwechsel live übernehmen, solange keine eigene Wahl besteht
  if (systemDark) {
    var onSystemChange = function () {
      if (readThemePref() === 'system') applyTheme('system');
    };
    if (systemDark.addEventListener) systemDark.addEventListener('change', onSystemChange);
    else if (systemDark.addListener) systemDark.addListener(onSystemChange);
  }

  // Wahl in einem anderen Tab (oder in der Bibliothek) übernehmen
  window.addEventListener('storage', function (e) {
    if (e.key === 'mh_theme' || e.key === null) applyTheme(readThemePref());
  });

  var resetBtn = document.getElementById('stage-reset');
  var spheres = [].slice.call(document.querySelectorAll('#celestial-body .cmy-sphere'));
  if (!spheres.length) return;

  var offsets = spheres.map(function () { return { x: 0, y: 0 }; });

  function updateResetVisibility() {
    if (!resetBtn) return;
    var moved = offsets.some(function (o) { return Math.abs(o.x) > 2 || Math.abs(o.y) > 2; });
    resetBtn.hidden = !moved;
  }

  function resetAllSpheres() {
    spheres.forEach(function (s, idx) {
      offsets[idx].x = 0;
      offsets[idx].y = 0;
      s.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
      s.style.transform = 'translate3d(0px, 0px, 0)';
    });
    updateResetVisibility();
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetAllSpheres);
  }

  spheres.forEach(function (sphere, idx) {
    var dragging = false, startX = 0, startY = 0;

    sphere.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return; // Finger scrollt weiter die Seite
      dragging = true;
      startX = e.clientX - offsets[idx].x;
      startY = e.clientY - offsets[idx].y;
      sphere.setPointerCapture(e.pointerId);
      sphere.style.transition = 'none';
    });

    sphere.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var nx = Math.max(-64, Math.min(64, Math.round(e.clientX - startX)));
      var ny = Math.max(-64, Math.min(64, Math.round(e.clientY - startY)));
      offsets[idx].x = nx;
      offsets[idx].y = ny;
      sphere.style.transform = 'translate3d(' + nx + 'px, ' + ny + 'px, 0)';
      updateResetVisibility();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      sphere.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
    }

    sphere.addEventListener('pointerup', endDrag);
    sphere.addEventListener('pointercancel', endDrag);
    sphere.addEventListener('dblclick', resetAllSpheres);
  });
})();

// ─── 4. UHR MIT ZEITZONEN ───
(function () {
  var hm = document.getElementById('clock-hm');
  var off = document.getElementById('clock-off');
  if (!hm || !off) return;
  var btns = [].slice.call(document.querySelectorAll('.zone-switch button'));
  var activeZone = 'Europe/Berlin';

  function tick() {
    var now = new Date();
    try {
      hm.textContent = new Intl.DateTimeFormat('de-DE', {
        timeZone: activeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: activeZone,
        timeZoneName: 'shortOffset'
      }).formatToParts(now);
      var tz = parts.find(function (p) { return p.type === 'timeZoneName'; });
      off.textContent = tz ? tz.value.replace('GMT', 'UTC') : '';
    } catch (e) {
      hm.textContent = now.toTimeString().slice(0, 5);
    }
  }

  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      activeZone = b.getAttribute('data-zone');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      tick();
    });
  });

  tick();
  setInterval(tick, 15000);
})();

// ─── 5. SCHUTZ DER KONTAKTDATEN AUF DEN RECHTLICHEN SEITEN ───
(function () {
  function decodeB64(str) {
    if (!str) return '';
    try {
      var bin = atob(str);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    } catch (e) {
      return '';
    }
  }

  document.querySelectorAll('[data-mh-b64]').forEach(function (el) {
    var val = decodeB64(el.getAttribute('data-mh-b64'));
    if (val) el.textContent = val;
  });

  document.querySelectorAll('[data-mh-mail-u][data-mh-mail-d]').forEach(function (el) {
    var u = decodeB64(el.getAttribute('data-mh-mail-u'));
    var d = decodeB64(el.getAttribute('data-mh-mail-d'));
    if (u && d) {
      var addr = u + '@' + d;
      el.textContent = addr;
      el.setAttribute('href', 'mailto:' + addr);
    }
  });
})();

// ─── 6. AKTIVER ABSCHNITT IN KOPF-TABS UND UNTERER LEISTE ───
(function () {
  var links = [].slice.call(document.querySelectorAll('[data-section]'));
  if (!links.length) return;
  var ids = [];
  links.forEach(function (a) {
    var id = a.getAttribute('data-section');
    if (ids.indexOf(id) === -1) ids.push(id);
  });
  var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (!sections.length) return; // Unterseiten: nichts markieren

  var current = null;
  var ticking = false;

  function setActive(id) {
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      if (a.getAttribute('data-section') === id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function update() {
    ticking = false;
    var line = window.innerHeight * 0.38;
    var active = null;
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= line) active = sec.id;
    });
    // Ganz unten ist immer der letzte Abschnitt (Kontakt) aktiv, auch wenn er kurz ist
    var doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) active = sections[sections.length - 1].id;
    setActive(active);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();
