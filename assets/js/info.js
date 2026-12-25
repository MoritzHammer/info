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

// ─── 2. FARBLICHTSPIEL ───
(function () {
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

// ─── 3. SPRACHWAHL MERKEN, ABSCHNITT BEIM WECHSEL BEHALTEN ───
(function () {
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
