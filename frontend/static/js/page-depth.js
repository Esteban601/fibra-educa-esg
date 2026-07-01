/* =============================================================================
   Fibra Educa ASG — Page Depth (helper reutilizable de profundidad)
   Parallax de hero de 3 planos + orbes flotantes, sobre scroll (rAF + passive),
   NO scroll-jacking. Empaqueta el tratamiento que estaba inline en HOME/Medio
   Ambiente para propagarlo a las demás páginas sin copiar-pegar.

   OPT-IN (declarativo), para NO tocar páginas que ya tienen su propio parallax:
   - Hero: añade  data-depth-hero  a la sección .mls-hero; el helper desplaza su
     .mls-hero__image (~0.3) y .mls-hero__shapes (~0.15). El contenido lo mueve el kit.
   - Orbes: coloca  <div class="ms-orb-layer"><div class="ms-orb" data-orb="0.06"
     style="--size:34vw;--top:-6%;--left:80%;--c:rgba(89,169,113,0.09)"></div></div>
     dentro de una .ms-section; el helper los desplaza relativo a su sección.

   Móvil (lite): solo parallax de imagen del hero (sin formas ni orbes). Reduced-motion:
   nada (y el CSS oculta formas/orbes). Solo transform → sin thrash de layout.
   ============================================================================= */
(function () {
  'use strict';
  var mq = window.matchMedia;
  var reduce = mq && mq('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // reduced-motion: sin parallax ni orbes
  var narrow = mq && mq('(max-width: 820px)').matches;
  var canHover = mq && mq('(hover: hover)').matches;
  var lite = reduce || narrow || !canHover;

  var hero = document.querySelector('[data-depth-hero]');
  var img = hero && hero.querySelector('.mls-hero__image');
  var shapes = hero && hero.querySelector('.mls-hero__shapes');

  var orbs = [];
  if (!lite) {
    Array.prototype.slice.call(document.querySelectorAll('.ms-orb')).forEach(function (o) {
      var host = o.closest('.ms-section') || o.parentElement;
      orbs.push({ el: o, host: host, speed: parseFloat(o.dataset.orb) || 0.05, center: 0 });
    });
  }
  if (!hero && !orbs.length) return; // página sin profundidad declarada → no-op

  function measure() {
    var sy = window.scrollY || window.pageYOffset;
    orbs.forEach(function (ob) { var r = ob.host.getBoundingClientRect(); ob.center = r.top + sy + ob.host.offsetHeight / 2; });
  }
  var ticking = false;
  function update() {
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight || 1;
    if (hero) {
      var h = hero.offsetHeight || 1;
      if (y <= h * 1.2) {
        if (img) img.style.transform = 'translate3d(0,' + (y * 0.3) + 'px,0)';
        if (shapes && !lite) shapes.style.transform = 'translate3d(0,' + (y * 0.15) + 'px,0)';
      }
    }
    for (var i = 0; i < orbs.length; i++) {
      var ob = orbs[i];
      ob.el.style.transform = 'translate3d(0,' + ((ob.center - (y + vh / 2)) * ob.speed) + 'px,0)';
    }
    ticking = false;
  }
  function onScroll() { if (!ticking) { requestAnimationFrame(update); ticking = true; } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); }, { passive: true });
  window.addEventListener('load', function () { measure(); update(); });
  measure(); update();
})();
