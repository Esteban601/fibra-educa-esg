/* =============================================================================
   Fibra Educa ASG — HOME · Movimiento Nivel 2 (experiencial con moderación)
   SOLO se carga en el HOME. Gobierna:
   - Momento firma #1: intro overlay (scroll-jacking ACOTADO, con ESCAPE).
   - Lenis (smooth scroll) reactivado SOLO en el home, !reduced-motion y !móvil.
   - Parallax de profundidad del hero (rAF, passive) — NO scroll-jacking.
   LAS 4 BARANDILLAS: acotado · con escape · OFF en móvil · respeta reduced-motion.
   Los counters/reveals los maneja montepio-home.js (cargado en base.html).
   ============================================================================= */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // "Móvil" = viewport angosto O sin hover real (touch). En ambos el scroll-jacking
  // y el parallax fuerte degradan a la versión simple.
  var narrow = window.matchMedia && window.matchMedia('(max-width: 820px)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var lite = reduce || narrow || !canHover; // versión sin scroll-jacking ni Lenis

  /* ---------- CERO-INVENCIÓN: los counters SIEMPRE aterrizan en su target exacto ----------
     El kit (montepio-home.js) hace counters scroll-driven con un "wobble" (±1.5%) en la zona
     media. Si el scroll se detiene/asienta ahí (más probable con Lenis), queda congelado un
     valor que NO existe en el IAS (p.ej. 33.96 en vez de 33.86). Al asentarse el scroll, si
     la sección ya está suficientemente recorrida, fijamos el valor REAL exacto (sin wobble). */
  var statsGrid = document.querySelector('.mls-stats-grid');
  function fmtTarget(el) {
    var t = parseFloat(el.dataset.target); if (isNaN(t)) return null;
    var dec = el.dataset.decimals != null ? parseInt(el.dataset.decimals, 10) : null;
    return (dec != null && !isNaN(dec))
      ? t.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      : Math.round(t).toLocaleString('es-MX');
  }
  function snapCounters() {
    if (!statsGrid) return;
    var r = statsGrid.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top < vh * 0.6) { // sección recorrida → mostrar SOLO la cifra real, sin wobble
      var els = statsGrid.querySelectorAll('.mls-count');
      for (var i = 0; i < els.length; i++) { var v = fmtTarget(els[i]); if (v != null) els[i].textContent = v; }
    }
  }
  var snapT;
  function onSettle() { clearTimeout(snapT); snapT = setTimeout(snapCounters, 140); } // debounce: al detener el scroll
  window.addEventListener('scroll', onSettle, { passive: true }); // Lenis scrollea el window → este listener también dispara
  window.addEventListener('load', function () { setTimeout(snapCounters, 250); });

  /* ---------- Lenis: smooth scroll SOLO en el home, solo si no es "lite" ---------- */
  function startLenis() {
    if (lite || typeof Lenis === 'undefined') return null;
    try {
      var lenis = new Lenis({ duration: 1.05, smoothWheel: true, smoothTouch: false });
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      if (lenis.on) lenis.on('scroll', onSettle); // el snap de counters también escucha a Lenis
      window.__eduLenis = lenis;
      return lenis;
    } catch (e) { return null; }
  }

  /* Dispara el reveal por línea del título del hero (CSS .is-lines-in). Se llama cuando
     el hero queda VISIBLE: al levantar el intro, o de inmediato si no hay intro/lite. */
  function triggerHeroLines() {
    var hero = document.querySelector('.home-hero');
    if (hero) hero.classList.add('is-lines-in');
  }

  /* ---------- BARANDILLA: momento firma intro, con escape garantizado ---------- */
  var intro = document.querySelector('.home-intro');
  if (intro && lite) {
    // OFF en móvil / reduced-motion / touch: el hero se ve directo, sin jacking.
    intro.parentNode && intro.parentNode.removeChild(intro);
    document.body.classList.remove('home-intro-lock');
    triggerHeroLines();
    startLenis(); // (no-op en lite, pero deja el flujo claro)
  } else if (intro) {
    document.body.classList.add('home-intro-lock'); // captura el scroll del primer gesto
    var done = false;
    var skipBtn = intro.querySelector('.home-intro__skip');
    function dismiss() {
      if (done) return; done = true;
      intro.classList.add('is-leaving');
      document.body.classList.remove('home-intro-lock');
      triggerHeroLines(); // el título del hero revela sus líneas justo al levantarse el intro
      window.removeEventListener('wheel', dismiss);
      window.removeEventListener('touchstart', dismiss);
      window.removeEventListener('keydown', dismiss);
      if (skipBtn) skipBtn.removeEventListener('click', dismiss);
      setTimeout(function () {
        if (intro.parentNode) intro.parentNode.removeChild(intro);
        startLenis(); // arranca el smooth scroll al revelar el sitio
      }, 720);
    }
    // ESCAPE: el primer scroll/gesto/tecla/clic completa y sale del intro de inmediato.
    window.addEventListener('wheel', dismiss, { once: true, passive: true });
    window.addEventListener('touchstart', dismiss, { once: true, passive: true });
    window.addEventListener('keydown', dismiss, { once: true });
    if (skipBtn) skipBtn.addEventListener('click', dismiss);
    // Salvaguarda: nunca atrapa — si no hay interacción, se va solo.
    setTimeout(dismiss, 2600);
  } else {
    triggerHeroLines();
    startLenis();
  }

  /* ---------- Parallax de profundidad (rAF, passive). NO es scroll-jacking ----------
     Hero en 3 planos: fondo (lento ~0.3) · formas medias (~0.15) · contenido (un toque
     más rápido + fade). Más formas flotantes (orbes) a lo largo del HOME. Todo vía
     transform/opacity (compositable). Móvil/lite: solo el fondo. Reduced-motion: nada. */
  if (!reduce) {
    var hero = document.querySelector('.home-hero');
    var bg = document.querySelector('.home-hero__bg');
    var shapes = document.querySelector('.home-hero__shapes');
    var content = document.querySelector('.home-hero__content');

    // Orbes de marca por sección — SOLO desktop (!lite). Centro doc-absoluto cacheado
    // (sin getBoundingClientRect por frame → sin layout thrash). Derivan al scrollear.
    var orbs = [];
    if (!lite) {
      var specs = [
        { sel: '.home-stats',                          size: 40, top: -6, left: -10, color: 'rgba(89,169,113,0.10)',  speed: 0.06 },
        { sel: '#pilares',                             size: 34, top: 58, left: 82,  color: 'rgba(35,53,107,0.10)',   speed: -0.05 },
        { sel: '#pilares',                             size: 24, top: -8, left: 6,   color: 'rgba(89,169,113,0.08)',  speed: 0.08 },
        { sel: '.ms-section--navy',                    size: 46, top: 8,  left: 68,  color: 'rgba(127,199,147,0.10)', speed: 0.05 },
        { sel: '.ms-section--cream:not(.home-stats)',  size: 32, top: 68, left: -8,  color: 'rgba(35,53,107,0.07)',   speed: -0.06 }
      ];
      specs.forEach(function (s) {
        var host = document.querySelector(s.sel);
        if (!host) return;
        var layer = host.querySelector(':scope > .home-orb-layer');
        if (!layer) { layer = document.createElement('div'); layer.className = 'home-orb-layer'; host.appendChild(layer); }
        var o = document.createElement('div');
        o.className = 'home-orb';
        o.style.width = s.size + 'vw'; o.style.height = s.size + 'vw';
        o.style.top = s.top + '%'; o.style.left = s.left + '%';
        o.style.background = 'radial-gradient(circle, ' + s.color + ' 0%, transparent 70%)';
        layer.appendChild(o);
        orbs.push({ el: o, host: host, speed: s.speed, center: 0 });
      });
    }
    function measure() {
      var sy = window.scrollY || window.pageYOffset;
      orbs.forEach(function (ob) {
        var r = ob.host.getBoundingClientRect();
        ob.center = r.top + sy + ob.host.offsetHeight / 2; // centro absoluto del documento
      });
    }

    var ticking = false;
    function update() {
      var y = window.scrollY || window.pageYOffset;
      var vh = window.innerHeight || 1;
      if (hero) {
        var h = hero.offsetHeight || 1;
        if (y <= h * 1.1) {
          if (bg) bg.style.transform = 'translate3d(0,' + (y * 0.3) + 'px,0)';
          if (!lite) {
            if (shapes) shapes.style.transform = 'translate3d(0,' + (y * 0.15) + 'px,0)';
            if (content) {
              content.style.transform = 'translate3d(0,' + (y * -0.06) + 'px,0)';
              content.style.opacity = Math.max(0, 1 - (y / h) * 1.15);
            }
          }
        }
      }
      for (var i = 0; i < orbs.length; i++) {
        var ob = orbs[i];
        var rel = ob.center - (y + vh / 2); // 0 cuando la sección está centrada
        ob.el.style.transform = 'translate3d(0,' + (rel * ob.speed) + 'px,0)';
      }
      ticking = false;
    }
    function onScroll() { if (!ticking) { requestAnimationFrame(update); ticking = true; } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); }, { passive: true });
    window.addEventListener('load', function () { measure(); update(); });
    measure(); update();
  }

  /* ---------- 3 PILARES: anillo de progreso que se DIBUJA + número que CUENTA ----------
     Se disparan al revelar la tarjeta, alineados con el micro-stagger de la cifra
     (rd + 300ms), respetando la cascada 0/130/260ms. El número aterriza EXACTO en su
     valor (cero invención). En lite/reduced-motion: anillo completo a su valor, sin dibujar. */
  (function () {
    var pillars = Array.prototype.slice.call(document.querySelectorAll('.home-pillar'));
    if (!pillars.length) return;
    var C = 2 * Math.PI * 52; // circunferencia del anillo (r=52)
    function fmt(v, dec) { return v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
    function countUp(el, target, dec, suffix, dur) {
      var t0 = null;
      function ease(t) { return 1 - Math.pow(1 - t, 3); } // easeOutCubic
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        el.textContent = fmt(target * ease(p), dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = fmt(target, dec) + suffix; // valor REAL exacto
      }
      requestAnimationFrame(step);
    }
    pillars.forEach(function (p, i) {
      var bar = p.querySelector('.home-ring__bar');
      var num = p.querySelector('.home-pillar__num');
      if (!bar || !num) return;
      var target = parseFloat(num.dataset.target);
      if (isNaN(target)) return;
      var dec = num.dataset.decimals != null ? parseInt(num.dataset.decimals, 10) : 0;
      var suffix = num.dataset.suffix || '';
      var endOffset = C * (1 - target / 100);
      bar.style.strokeDasharray = C;

      if (lite || reduce) {
        bar.style.transition = 'none';
        bar.style.strokeDashoffset = endOffset;
        num.textContent = fmt(target, dec) + suffix;
        return;
      }
      bar.style.strokeDashoffset = C; // vacío
      var started = false;
      var rd = i * 130; // mismo desfase base que el stagger de las tarjetas
      function start() {
        if (started) return; started = true;
        bar.style.transition = 'stroke-dashoffset 1200ms cubic-bezier(0.16,1,0.3,1)';
        void bar.getBoundingClientRect(); // reflow → la transición corre desde el vacío
        bar.style.strokeDashoffset = endOffset;
        countUp(num, target, dec, suffix, 1200);
      }
      if (p.classList.contains('is-revealed')) {
        setTimeout(start, rd + 300);
      } else {
        var mo = new MutationObserver(function () {
          if (p.classList.contains('is-revealed')) { mo.disconnect(); setTimeout(start, rd + 300); }
        });
        mo.observe(p, { attributes: true, attributeFilter: ['class'] });
      }
    });
  })();
})();
