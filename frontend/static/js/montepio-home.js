/* =============================================================================
   Fibra Educa ASG - Motion del Home (kit portado, design system .mls-)
   - Scroll NATIVO (Lenis eliminado): momentum macOS se siente mejor que smooth
     forzado (estilo Linear/Stripe/Vercel).
   - Parallax sutil del contenido del hero (sube más rápido + fade) -> percepción de
     que la imagen "queda atrás". No se toca la imagen para no romper Ken Burns.
   - KPIs monumentales: counters SCROLL-DRIVEN (cuentan ligados a la posición de scroll,
     suben/bajan; cada KPI con su propio completeAt para stagger; wobble sutil en la zona
     media).
   - Aspectos medulares: reveal con barrido clip-path + línea dorada en cascada (CSS).
   - Scroll reveals (.mls-reveal -> .is-revealed) + fade-in sutil de secciones.
   - Cursor magnético + tilt 3D solo desktop. Respeta prefers-reduced-motion.
   ============================================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;


  /* ---------- FIX 3A: Lenis DESACTIVADO (scroll nativo) ----------
     Linear/Stripe/Vercel usan scroll nativo + animaciones scroll-driven, no smooth
     scroll de librería. El header sticky usa un listener nativo (header.html) y las
     anclas usan scroll-behavior:smooth del design system.
     const lenis = new Lenis({...}); window.__lenis = lenis; ... // sin instanciar
  */

  /* ---------- FIX 4A: Parallax sutil del contenido del hero ---------- */
  if (!reduce && canHover) {
    var heroContent = document.querySelector('.mls-hero__content');
    var hero = document.querySelector('.mls-hero');
    if (heroContent && hero) {
      var pTicking = false;
      var updateParallax = function () {
        var scroll = window.scrollY || window.pageYOffset;
        var h = hero.offsetHeight || 1;
        if (scroll <= h) {
          heroContent.style.transform = 'translateY(' + (scroll * -0.15) + 'px)';
          heroContent.style.opacity = Math.max(0, 1 - scroll / (h * 0.85));
        }
        pTicking = false;
      };
      window.addEventListener('scroll', function () {
        if (!pTicking) { requestAnimationFrame(updateParallax); pTicking = true; }
      }, { passive: true });
    }
  }

  /* ---------- Cursor magnético (CTAs, solo desktop) ---------- */
  if (!reduce && canHover) {
    var MAX_PULL = 8, ACTIVATION_RADIUS = 100;
    document.querySelectorAll('[data-magnetic]').forEach(function (magnet) {
      var rafM = null;
      var updatePosition = function (e) {
        var rect = magnet.getBoundingClientRect();
        var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var reach = rect.width / 2 + ACTIVATION_RADIUS;
        if (dist < reach && dist > 0) {
          var pull = Math.min(1, (reach - dist) / reach);
          magnet.style.transform = 'translate(' + (dx / dist) * MAX_PULL * pull + 'px, ' + (dy / dist) * MAX_PULL * pull + 'px)';
        } else {
          magnet.style.transform = 'translate(0, 0)';
        }
      };
      document.addEventListener('mousemove', function (e) {
        if (rafM) cancelAnimationFrame(rafM);
        rafM = requestAnimationFrame(function () { updatePosition(e); });
      });
      magnet.addEventListener('mouseleave', function () {
        if (rafM) cancelAnimationFrame(rafM);
        magnet.style.transition = 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)';
        magnet.style.transform = 'translate(0, 0)';
        setTimeout(function () { magnet.style.transition = ''; }, 400);
      });
    });
  }

  /* ---------- Tilt 3D (ejes, solo desktop) ---------- */
  if (!reduce && canHover && typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'));
  }

  /* ---------- Lead del hero palabra por palabra ---------- */
  if (!reduce) {
    var lead = document.querySelector('.mls-hero__lead');
    if (lead) {
      var words = lead.textContent.trim().split(/\s+/);
      lead.style.animation = 'none';
      lead.style.opacity = '1';
      lead.style.transform = 'none';
      lead.innerHTML = words.map(function (w, i) {
        var delay = 1000 + i * 25;
        return '<span class="mls-hero__lead-word" style="display:inline-block; opacity:0; transform:translateY(12px); ' +
               'transition: opacity 500ms cubic-bezier(0.16,1,0.3,1) ' + delay + 'ms, transform 500ms cubic-bezier(0.16,1,0.3,1) ' + delay + 'ms;">' +
               w + '</span>';
      }).join(' ');
      requestAnimationFrame(function () {
        lead.querySelectorAll('.mls-hero__lead-word').forEach(function (s) {
          s.style.opacity = '1';
          s.style.transform = 'translateY(0)';
        });
      });
    }
  }

  /* ---------- Counters scroll-driven (cuentan mientras scrolleas) ---------- */
  function formatNumber(value, format, decimals) {
    // data-decimals (opcional) fija los decimales por KPI (p.ej. Medio Ambiente necesita
    // 4,171.49 y 2,083.69 con 2 decimales, verbatim del PDF). Sin él, comportamiento previo.
    if (typeof decimals === 'number' && !isNaN(decimals)) {
      return value.toLocaleString('es-MX', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    }
    if (format === 'decimal') {
      return value.toLocaleString('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    return Math.round(value).toLocaleString('es-MX');
  }
  function counterDecimals(el) {
    return el.dataset.decimals != null ? parseInt(el.dataset.decimals, 10) : undefined;
  }

  function setupScrollDrivenCounters() {
    var grid = document.querySelector('.mls-stats-grid');
    if (!grid) return;
    var counters = Array.prototype.slice.call(grid.querySelectorAll('.mls-count'));

    if (reduce) {
      grid.classList.add('is-revealed');
      counters.forEach(function (el) {
        el.textContent = formatNumber(parseFloat(el.dataset.target) || 0, el.dataset.format || 'int', counterDecimals(el));
      });
      return;
    }

    // Cada KPI llega al 100% en un punto distinto del progreso -> stagger natural.
    var data = counters.map(function (el, i) {
      return {
        el: el,
        target: parseFloat(el.dataset.target) || 0,
        format: el.dataset.format || 'int',
        decimals: counterDecimals(el),
        completeAt: 0.5 + (i / counters.length) * 0.45  // KPI0: 0.5, KPI5: ~0.875
      };
    });
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    var ticking = false;

    function updateCounters() {
      var rect = grid.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      // progress 0 = el grid entra por abajo; 1 = el grid sale por arriba.
      var progress = 1 - (rect.top / vh);
      progress = Math.max(0, Math.min(1, progress));
      // Empieza a contar tras un 20% de entrada.
      var adjusted = Math.max(0, (progress - 0.2) / 0.8);

      data.forEach(function (d) {
        var localProgress = Math.min(1, adjusted / d.completeAt);
        var current = d.target * easeOut(localProgress);
        var display = current;
        // Wobble sutil (slot-machine feel) en la zona media del progreso.
        if (localProgress > 0.3 && localProgress < 0.9) {
          display = current + (Math.random() - 0.5) * current * 0.015;
        }
        d.el.textContent = formatNumber(Math.abs(display), d.format, d.decimals);
      });
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(updateCounters); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', updateCounters, { passive: true });
    updateCounters();

    // Revela el grid (anima labels/dividers/deltas vía CSS) al asomar al viewport.
    if ('IntersectionObserver' in window) {
      var go = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio > 0.15) { entry.target.classList.add('is-revealed'); }
        });
      }, { threshold: [0, 0.1, 0.15, 0.3] });
      go.observe(grid);
    } else {
      grid.classList.add('is-revealed');
    }
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.mls-reveal'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.mls-section'));
  var aspectos = Array.prototype.slice.call(document.querySelectorAll('.mls-aspecto'));

  setupScrollDrivenCounters();

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-revealed'); });
    sections.forEach(function (el) { el.classList.add('is-in-view'); });
    aspectos.forEach(function (el) { el.classList.add('is-revealed'); });
    return;
  }

  /* Scroll reveals (.mls-reveal -> .is-revealed). El trigger se ADELANTA: rootMargin
     inferior +12% (la marca extiende el viewport hacia abajo) + threshold 0, así el reveal
     dispara JUSTO ANTES de que el elemento entre y la animación ocurre MIENTRAS sube a la
     vista (no después → se siente fluido, no "salta"). Lo above-the-fold se revela de una. */
  function isAboveFold(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return r.top < vh && r.bottom > 0;
  }
  function revealNow(el) {
    var delay = parseInt(el.dataset.revealDelay || '0', 10);
    setTimeout(function () { el.classList.add('is-revealed'); }, delay);
  }
  var revealObserver = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      revealNow(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 12% 0px' });
  reveals.forEach(function (el) {
    if (isAboveFold(el)) { revealNow(el); } else { revealObserver.observe(el); }
  });

  /* Fade-in sutil del fondo de cada sección */
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.intersectionRatio > 0.15) { entry.target.classList.add('is-in-view'); }
    });
  }, { threshold: [0, 0.15, 0.3] });
  sections.forEach(function (el) { sectionObserver.observe(el); });

  /* Aspectos medulares: reveal con barrido clip-path + línea dorada (timing/stagger en CSS).
     OJO: Chromium incluye clip-path en el cálculo de IntersectionObserver; si observáramos
     cada artículo (que arranca con clip-path inset(0 100% 0 0), área visible 0) su ratio
     sería siempre 0 y nunca se revelaría (deadlock). Por eso observamos el contenedor
     (sin clip) y revelamos los 4; el escalonado del barrido lo da el CSS (nth-child). */
  var aspectosGrid = document.querySelector('.mls-aspectos-grid');
  if (aspectosGrid && aspectos.length) {
    var aspectoObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio > 0.1) {
          aspectos.forEach(function (a) { a.classList.add('is-revealed'); });
          obs.disconnect();
        }
      });
    }, { threshold: [0, 0.05, 0.1, 0.2], rootMargin: '0px 0px -20% 0px' });
    aspectoObserver.observe(aspectosGrid);
  }
})();
