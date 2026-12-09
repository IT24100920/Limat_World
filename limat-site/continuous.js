(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var sections = Array.from(document.querySelectorAll('[data-page-section]'));
  var links = Array.from(document.querySelectorAll('#site-nav a:not(.nav-cta)'));
  var scheduled = false;
  function update() {
    scheduled = false;
    var height = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--header-height', height + 'px');
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= height + 32) current = section;
    });
    links.forEach(function (link) {
      if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    var themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) themeToggle.hidden = current.id === 'home' || current.id === 'contact';
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('load', schedule);
  // Fonts can shift earlier sections after the browser's first fragment jump.
  // Align a direct section URL once layout settles, unless the visitor intervenes.
  var initialHash = window.location.hash;
  var interrupted = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (eventName) {
    window.addEventListener(eventName, function () { interrupted = true; }, { once: true, passive: true });
  });
  window.addEventListener('load', function () {
    Promise.resolve(document.fonts ? document.fonts.ready : undefined).then(function () {
      requestAnimationFrame(function () {
        if (!initialHash || interrupted || window.location.hash !== initialHash) return;
        var target = document.getElementById(decodeURIComponent(initialHash.slice(1)));
        if (target) { update(); target.scrollIntoView({ behavior: 'instant' }); schedule(); }
      });
    });
  }, { once: true });
  if ('ResizeObserver' in window) {
    var observer = new ResizeObserver(schedule);
    observer.observe(header);
    sections.forEach(function (section) { observer.observe(section); });
  }
  update();
})();
