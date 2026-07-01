/* =============================================================================
   Fibra Educa ASG — SVG Donut Scrub (helper reutilizable)
   Donas SVG a mano cuyos arcos se DIBUJAN ligados al scroll (scrubbing), coherente
   con svg-bar-scrub.js. Reemplaza las donas de Chart.js.

   USO (declarativo, auto-init): contenedor [data-svg-donut] con un <svg> a mano; cada
   segmento es un <circle class="svg-donut__seg" data-value="83.69" data-color="#23356B">.
   La leyenda (HTML, con los % como texto) acompaña y ES la fuente de dato accesible /
   progressive-enhancement: si el JS no corre, los arcos quedan vacíos pero el dato exacto
   sigue visible en la leyenda.

     <div class="svg-donut" data-svg-donut data-sw="30">
       <svg class="svg-donut__svg" viewBox="0 0 240 240" role="img" aria-label="...">
         <g class="svg-donut__ring">
           <circle class="svg-donut__seg" data-value="83.69" data-color="#23356B" cx="120" cy="120" r="88"/>
           <circle class="svg-donut__seg" data-value="16.31" data-color="#59A971" cx="120" cy="120" r="88"/>
         </g>
       </svg>
       <div class="svg-donut__legend"> ...span con swatch + label + %... </div>
     </div>

   Comportamiento: los segmentos se dibujan encadenados (el 2º arranca donde acaba el 1º)
   conforme el contenedor cruza el viewport; reversible; al completar representan EXACTO los
   % reales (cero invención). Móvil / prefers-reduced-motion: completas, sin scrub. Solo anima
   stroke-dasharray → sin thrash de layout. Sin CLS (wrap con alto fijo).

   API: window.initSvgDonutScrub(container) · window.initSvgDonutScrubAll()
   ============================================================================= */
(function () {
  'use strict';
  function ease(t) { return 1 - Math.pow(1 - t, 3); } // easeOutCubic
  function num(v, d) { return v == null || v === '' || isNaN(+v) ? d : +v; }

  function init(container) {
    if (!container || container.__svgDonutScrub) return;
    var svg = container.querySelector('svg');
    var segs = Array.prototype.slice.call(container.querySelectorAll('.svg-donut__seg'));
    if (!svg || !segs.length) return;
    container.__svgDonutScrub = true;

    var sw = num(container.dataset.sw, 30);
    var cx = num(segs[0].getAttribute('cx'), 120), cy = num(segs[0].getAttribute('cy'), 120);
    var r = num(segs[0].getAttribute('r'), 88);
    var C = 2 * Math.PI * r;

    // Geometría por segmento: rotación al punto de inicio (encadenado desde arriba, -90°).
    var cum = 0, totalLen = 0;
    var meta = segs.map(function (s) {
      var v = parseFloat(s.dataset.value) || 0;
      var frac = v / 100;
      var segLen = frac * C;
      var m = { el: s, segLen: segLen, startLen: cum * C };
      s.setAttribute('fill', 'none');
      s.setAttribute('stroke', s.dataset.color || '#23356B');
      s.setAttribute('stroke-width', sw);
      s.setAttribute('transform', 'rotate(' + (-90 + cum * 360) + ' ' + cx + ' ' + cy + ')');
      cum += frac; totalLen += segLen;
      return m;
    });
    function setP(p) {
      var drawn = p * totalLen;
      meta.forEach(function (m) {
        var vis = drawn - m.startLen; vis = vis < 0 ? 0 : (vis > m.segLen ? m.segLen : vis);
        // arco visible = vis; el resto, gap grande para que no dé la vuelta.
        // Vía style inline (NO setAttribute): en SVG una regla CSS vence al atributo de
        // presentación, y el default CSS anti-flash (.svg-donut__seg) pisaría el atributo.
        m.el.style.strokeDasharray = vis.toFixed(2) + ' ' + (C * 2).toFixed(2);
      });
    }

    var mq = window.matchMedia;
    var reduce = mq && mq('(prefers-reduced-motion: reduce)').matches;
    var narrow = mq && mq('(max-width: 820px)').matches;
    var canHover = mq && mq('(hover: hover)').matches;
    var lite = reduce || narrow || !canHover;

    // Móvil / reduced-motion: arcos completos a su valor real, sin scrub.
    if (lite) { setP(1); return; }

    setP(0); // estado inicial: arcos vacíos

    function progress() {
      var rct = svg.getBoundingClientRect(), vh = window.innerHeight || 1;
      var p = ((vh * 0.85) - rct.top) / (vh * 0.5);
      return p < 0 ? 0 : (p > 1 ? 1 : p);
    }
    var ticking = false;
    function update() { setP(ease(progress())); ticking = false; }
    function onScroll() { if (!ticking) { requestAnimationFrame(update); ticking = true; } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', update);
    update();
  }

  function initAll() {
    Array.prototype.slice.call(document.querySelectorAll('[data-svg-donut]')).forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();

  window.initSvgDonutScrub = init;
  window.initSvgDonutScrubAll = initAll;
})();
