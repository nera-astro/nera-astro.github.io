/* =============================================================
   NERA — Home page interactive solar system
   Planets drift along their own orbits. Moving the pointer near
   a planet nudges it off its path; it eases back on its own
   once the pointer moves away. Only runs on index.html.
   ============================================================= */
(function () {
  'use strict';

  var stage = document.getElementById('solarStage');
  if (!stage) return;

  var sunEl = document.getElementById('sun');
  var ringsLayer = document.getElementById('orbitRings');
  var planetsLayer = document.getElementById('planets');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sizes below are in "units" — a screen-adaptive measurement
     (roughly vmin) that is floored and capped in resize() so the
     whole system stays well proportioned on any screen size. */
  var SUN_UNITS = 11;
  var UNIT_MIN = 8;
  var UNIT_MAX = 20;
  var ELLIPSE_RATIO = 0.52;   /* flattens orbits for a tilted, dimensional view */
  var REPEL_RADIUS = 95;      /* px, pointer influence range */
  var REPEL_STRENGTH = 16;
  var DAMPING = 0.90;         /* how quickly a nudged planet eases back */

  var CONFIG = [
    { key: 'mercury', label: 'Mercury', orbit: 13, size: 1.6, speed: 0.0095 },
    { key: 'venus',   label: 'Venus',   orbit: 18, size: 2.3, speed: 0.0072 },
    { key: 'earth',   label: 'Earth',   orbit: 23, size: 2.5, speed: 0.0058 },
    { key: 'mars',    label: 'Mars',    orbit: 28, size: 2.0, speed: 0.0047 },
    { key: 'jupiter', label: 'Jupiter', orbit: 34, size: 4.6, speed: 0.0032 },
    { key: 'saturn',  label: 'Saturn',  orbit: 40, size: 4.0, speed: 0.0024 },
    { key: 'uranus',  label: 'Uranus',  orbit: 45, size: 3.0, speed: 0.0018 },
    { key: 'neptune', label: 'Neptune', orbit: 49, size: 2.9, speed: 0.0014 }
  ];

  var width = 0, height = 0, centerX = 0, centerY = 0, unit = 10;
  var pointerX = -9999, pointerY = -9999, pointerActive = false;

  var planets = CONFIG.map(function (cfg, i) {
    var el = document.createElement('div');
    el.className = 'planet planet--' + cfg.key;
    el.title = cfg.label;
    planetsLayer.appendChild(el);

    var ring = document.createElement('div');
    ring.className = 'orbit-ring';
    ringsLayer.appendChild(ring);

    return {
      orbit: cfg.orbit,
      size: cfg.size,
      speed: cfg.speed,
      el: el,
      ring: ring,
      angle: (i / CONFIG.length) * Math.PI * 2 + Math.random() * 0.6,
      offsetX: 0,
      offsetY: 0,
      orbitPx: 0,
      sizePx: 0
    };
  });

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    centerX = width / 2;
    centerY = height / 2;

    var raw = Math.min(width, height) / 100;
    unit = Math.max(UNIT_MIN, Math.min(UNIT_MAX, raw));

    var sunSize = SUN_UNITS * unit;
    sunEl.style.width = sunSize + 'px';
    sunEl.style.height = sunSize + 'px';

    planets.forEach(function (p) {
      p.orbitPx = p.orbit * unit;
      p.sizePx = p.size * unit;

      p.el.style.width = p.sizePx + 'px';
      p.el.style.height = p.sizePx + 'px';

      var ringW = p.orbitPx * 2;
      var ringH = p.orbitPx * 2 * ELLIPSE_RATIO;
      p.ring.style.width = ringW + 'px';
      p.ring.style.height = ringH + 'px';
      p.ring.style.left = (centerX - ringW / 2) + 'px';
      p.ring.style.top = (centerY - ringH / 2) + 'px';
    });
  }

  function setPointer(x, y) {
    pointerX = x;
    pointerY = y;
    pointerActive = true;
  }

  function clearPointer() {
    pointerActive = false;
    pointerX = -9999;
    pointerY = -9999;
  }

  stage.addEventListener('pointermove', function (e) {
    setPointer(e.clientX, e.clientY);
  });
  stage.addEventListener('pointerleave', clearPointer);
  stage.addEventListener('pointercancel', clearPointer);

  window.addEventListener('resize', resize);
  resize();

  function step() {
    planets.forEach(function (p) {
      if (!reduceMotion) {
        p.angle += p.speed;
      }

      var baseX = centerX + Math.cos(p.angle) * p.orbitPx;
      var baseY = centerY + Math.sin(p.angle) * p.orbitPx * ELLIPSE_RATIO;

      if (!reduceMotion) {
        var curX = baseX + p.offsetX;
        var curY = baseY + p.offsetY;
        var dx = curX - pointerX;
        var dy = curY - pointerY;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;

        if (pointerActive && dist < REPEL_RADIUS) {
          var force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;
          p.offsetX += (dx / dist) * force;
          p.offsetY += (dy / dist) * force;
        }

        p.offsetX *= DAMPING;
        p.offsetY *= DAMPING;
      }

      var finalX = baseX + p.offsetX - p.sizePx / 2;
      var finalY = baseY + p.offsetY - p.sizePx / 2;

      p.el.style.transform = 'translate3d(' + finalX + 'px, ' + finalY + 'px, 0)';
    });

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
