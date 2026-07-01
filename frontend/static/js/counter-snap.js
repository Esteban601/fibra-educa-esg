/* =============================================================================
   Fibra Educa ASG — Garantía CERO-INVENCIÓN de counters (TODO el sitio)
   El counter scroll-driven de montepio-home.js usa un "wobble" (±1.5%) y mapea el
   valor a la posición de scroll; si el scroll se detiene/asienta a media cuenta,
   queda congelada una cifra que NO es el target real (p.ej. 632,506 en vez de
   632,655). Este script, al asentarse el scroll y con la sección ya recorrida,
   fija cada .mls-count a su data-target EXACTO. Se carga en base.html (todas las
   páginas). El conteo sigue animando durante el scroll; al detenerse, cifra real.
   ============================================================================= */
(function () {
  'use strict';
  var grid = document.querySelector('.mls-stats-grid'); // el kit anima solo el primero
  if (!grid) return;

  function fmtTarget(el) {
    var t = parseFloat(el.dataset.target); if (isNaN(t)) return null;
    var dec = el.dataset.decimals != null ? parseInt(el.dataset.decimals, 10) : null;
    return (dec != null && !isNaN(dec))
      ? t.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      : Math.round(t).toLocaleString('es-MX');
  }
  function snap() {
    var r = grid.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.6) { // sección recorrida → mostrar SOLO la cifra real, sin wobble
      var els = grid.querySelectorAll('.mls-count');
      for (var i = 0; i < els.length; i++) { var v = fmtTarget(els[i]); if (v != null) els[i].textContent = v; }
    }
  }
  var t;
  window.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(snap, 140); }, { passive: true });
  window.addEventListener('load', function () { setTimeout(snap, 250); });
})();
