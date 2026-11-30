(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // Nav background on scroll (single passive listener, rAF throttled)
  var nav = $('#nav'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { nav.classList.toggle('scrolled', window.scrollY > 24); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  // Keep hidden mobile menu links out of tab order
  var mq = window.matchMedia('(max-width: 860px)');
  function syncInert() { var hide = mq.matches && !menu.classList.contains('open'); $$('a', menu).forEach(function (a) { a.tabIndex = hide ? -1 : 0; }); }
  new MutationObserver(syncInert).observe(menu, { attributes: true, attributeFilter: ['class'] });
  if (mq.addEventListener) mq.addEventListener('change', syncInert); syncInert();

  // Reveal on load / scroll
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js');
    var groups = {};
    $$('.rv').forEach(function (el, i) {
      var p = el.parentElement; var n = (p.__n = (p.__n || 0) + 1);
      el.style.setProperty('--d', Math.min(n - 1, 5) * 0.08 + 's');
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });

    $$('.met').forEach(function (m) {
      var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { m.classList.add('in'); mo.disconnect(); } }, { threshold: 0.4 });
      mo.observe(m);
    });
  } else {
    $$('.met').forEach(function (m) { m.classList.add('in'); });
  }

  // Active nav link
  var links = $$('.menu a[href^="#"]:not(.btn)');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['about', 'capabilities', 'work', 'experience', 'credentials', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  // Process system: active step follows scroll position
  var proc = $('#proc');
  if (proc) {
    var steps = $$('.step', proc), fill = $('#trackfill'), cur = -1;
    function setStep(i) {
      if (i === cur) return; cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.classList.toggle('done', k < i); });
      fill.style.transform = 'scaleX(' + (i + 1) / steps.length + ')';
    }
    if (reduce || !('IntersectionObserver' in window)) { setStep(steps.length - 1); }
    else {
      setStep(0);
      var timer = null, started = false;
      var po = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !started) {
          started = true; var i = 0;
          timer = setInterval(function () { i++; if (i >= steps.length) { clearInterval(timer); return; } setStep(i); }, 700);
        }
      }, { threshold: 0.5 });
      po.observe(proc);
      steps.forEach(function (s, k) {
        s.addEventListener('mouseenter', function () { clearInterval(timer); setStep(k); });
        s.addEventListener('focusin', function () { clearInterval(timer); setStep(k); });
        s.tabIndex = 0;
      });
    }
  }

  // Magnetic buttons (fine pointers only)
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.15) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }
})();
