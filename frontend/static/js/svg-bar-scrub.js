/* =============================================================================
   Fibra Educa ASG — SVG Bar Scrub (helper reutilizable)
   Gráficas de barras SVG hechas a mano que crecen LIGADAS al scroll (scrubbing),
   "nivel Adidas". Reemplaza el look de dashboard de Chart.js para barras.

   USO (declarativo, auto-init): en el HTML, un contenedor con [data-svg-bars] que
   envuelve un <svg> a mano. La geometría vive en data-* del contenedor y en cada barra:

     <div class="svg-bars" data-svg-bars
          data-baseline="316" data-ploth="276" data-scale="2700" data-barw="74" data-radius="8">
       <svg class="svg-bars__svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet">
         ...grid, ejes...
         <path class="svg-bars__bar" data-value="1392" data-x="89" d="...full..."/>  (d = valor real full → progressive enhancement)
         <text class="svg-bars__val">1,392</text>
       </svg>
     </div>

   Comportamiento: las barras crecen 0→valor conforme el contenedor cruza el viewport;
   reversible; las etiquetas de valor aparecen al completar cada barra. Aterriza EXACTO
   en el valor real (cero invención). Móvil / prefers-reduced-motion: completas, sin scrub.
   Solo anima atributos SVG (d) y opacity → sin thrash de layout. Sin CLS (wrap con alto fijo).

   API: window.initSvgBarScrub(container) · window.initSvgBarScrubAll()
   ============================================================================= */
(function () {
  'use strict';
  var GRAD_ID = 'svgBarsGrad';

  // Gradiente de marca compartido (una sola vez por documento; lo referencian todas las barras por CSS).
  function ensureGradient() {
    if (document.getElementById(GRAD_ID)) return;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    var defs = document.createElementNS(ns, 'defs');
    var g = document.createElementNS(ns, 'linearGradient');
    g.setAttribute('id', GRAD_ID);
    g.setAttribute('x1', '0'); g.setAttribute('y1', '0'); g.setAttribute('x2', '0'); g.setAttribute('y2', '1');
    [['0', '#33508F'], ['1', '#1D3164']].forEach(function (s) {
      var st = document.createElementNS(ns, 'stop');
      st.setAttribute('offset', s[0]); st.setAttribute('stop-color', s[1]);
      g.appendChild(st);
    });
    defs.appendChild(g); svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  // Path de barra: esquinas SUPERIORES redondeadas, base plana en la línea baseline.
  function pathFor(x, w, h, B, R) {
    if (h <= 0.1) return 'M' + x + ',' + B + ' Z';
    var top = B - h, r = Math.min(R, h), xw = x + w;
    return 'M' + x + ',' + B +
      ' L' + x + ',' + (top + r) +
      ' Q' + x + ',' + top + ' ' + (x + r) + ',' + top +
      ' L' + (xw - r) + ',' + top +
      ' Q' + xw + ',' + top + ' ' + xw + ',' + (top + r) +
      ' L' + xw + ',' + B + ' Z';
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); } // easeOutCubic
  function num(v, d) { return v == null || v === '' || isNaN(+v) ? d : +v; }

  function init(container) {
    if (!container || container.__svgBarScrub) return;
    var svg = container.querySelector('svg');
    var bars = Array.prototype.slice.call(container.querySelectorAll('.svg-bars__bar'));
    var vals = Array.prototype.slice.call(container.querySelectorAll('.svg-bars__val'));
    if (!svg || !bars.length) return;
    container.__svgBarScrub = true;

    var ds = container.dataset;
    var B = num(ds.baseline, 316), PLOT_H = num(ds.ploth, 276), SCALE = num(ds.scale, 100);
    var W = num(ds.barw, 74), R = num(ds.radius, 8);
    var STAG = num(ds.stagger, 0.08);   // desfase de arranque por barra (progreso 0-1)
    var SPAN = num(ds.span, 0.62);      // porción del progreso en que cada barra crece

    function fullH(b) { return (parseFloat(b.dataset.value) / SCALE) * PLOT_H; }
    function setBar(b, k) { b.setAttribute('d', pathFor(num(b.dataset.x, 0), W, fullH(b) * k, B, R)); }

    var mq = window.matchMedia;
    var reduce = mq && mq('(prefers-reduced-motion: reduce)').matches;
    var narrow = mq && mq('(max-width: 820px)').matches;
    var canHover = mq && mq('(hover: hover)').matches;
    var lite = reduce || narrow || !canHover;

    // Móvil / reduced-motion: completas a su valor real, etiquetas visibles, sin scrub.
    if (lite) {
      bars.forEach(function (b) { setBar(b, 1); });
      vals.forEach(function (v) { v.style.opacity = 1; });
      return;
    }

    // Estado inicial: barras en 0, etiquetas ocultas.
    bars.forEach(function (b) { setBar(b, 0); });
    vals.forEach(function (v) { v.style.opacity = 0; });

    function progress() {
      var r = svg.getBoundingClientRect(), vh = window.innerHeight || 1;
      // 0 cuando el top del svg está al 85% del viewport; 1 cuando sube al 35%.
      var p = ((vh * 0.85) - r.top) / (vh * 0.5);
      return p < 0 ? 0 : (p > 1 ? 1 : p);
    }
    // Normaliza el progreso para que la ÚLTIMA barra complete EXACTO en p=1 (sea cual sea el
    // nº de barras). Sin esto, con muchas barras el desfase acumulado + SPAN pasa de 1 y la
    // última nunca llega a full → su valor/etiqueta quedaría a medias (dato falso).
    var TOTAL = (bars.length - 1) * STAG + SPAN;
    var ticking = false;
    function update() {
      var p = progress();
      for (var i = 0; i < bars.length; i++) {
        var bp = (p * TOTAL - i * STAG) / SPAN; bp = bp < 0 ? 0 : (bp > 1 ? 1 : bp);
        setBar(bars[i], ease(bp));
        if (vals[i]) { var op = (bp - 0.8) / 0.2; vals[i].style.opacity = op < 0 ? 0 : (op > 1 ? 1 : op); }
      }
      ticking = false;
    }
    function onScroll() { if (!ticking) { requestAnimationFrame(update); ticking = true; } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', update);
    update();
  }

  function initAll() {
    var containers = Array.prototype.slice.call(document.querySelectorAll('[data-svg-bars]'));
    if (!containers.length) return;
    ensureGradient();
    containers.forEach(init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();

  window.initSvgBarScrub = init;
  window.initSvgBarScrubAll = initAll;
})();
