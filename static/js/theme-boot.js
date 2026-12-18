// Setzt Tag oder Nacht vor dem ersten Zeichnen, damit nichts aufblitzt.
// Eigene Datei, weil die CSP keine Inline-Skripte erlaubt.
// mh_theme: "day" oder "night" = eigene Wahl, fehlt = wie das System.
// Gleicher Schlüssel und gleiche Regel wie in MoritzHammer/library (app.js).
(function () {
  var pref = null;
  try { pref = localStorage.getItem('mh_theme'); } catch (e) { /* Speicher gesperrt: System verwenden */ }
  if (pref !== 'day' && pref !== 'night') pref = 'system';
  var night = pref === 'night' ||
    (pref === 'system' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var root = document.documentElement;
  if (night) root.classList.add('is-night');
  root.setAttribute('data-theme-pref', pref);
  if (pref !== 'system') {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', night ? '#101113' : '#F5F2EC');
  }
})();
