/* LimaT World – site scripts
   1. Mobile menu (hamburger) open / close
   2. Footer year */

(function () {
  'use strict';

  var header = document.querySelector('.nv');
  var button = header ? header.querySelector('.mb') : null;
  var nav = header ? header.querySelector('nav') : null;

  function setMenu(open) {
    if (!header || !button) return;
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (button && nav) {
    // Open / close with the hamburger button
    button.addEventListener('click', function () {
      setMenu(!header.classList.contains('open'));
    });

    // Close after choosing a link
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    // Close with the Escape key (and return focus to the button)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        setMenu(false);
        button.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener('click', function (e) {
      if (header.classList.contains('open') && !header.contains(e.target)) setMenu(false);
    });

    // Reset when the window grows back to desktop width
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  // Highlight the navigation link for the section currently being viewed.
  if (nav) {
    var sectionLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.nav-cta)'))
      .filter(function (link) {
        return link.getAttribute('href') !== '#main';
      });
    var sections = sectionLinks.map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    }).filter(Boolean);

    function updateCurrentSection() {
      var marker = (header ? header.offsetHeight : 0) + 24;
      var current = sections[0];
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= marker) current = section;
      });
      sectionLinks.forEach(function (link) {
        if (current && link.getAttribute('href') === '#' + current.id) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    window.addEventListener('scroll', updateCurrentSection, { passive: true });
    window.addEventListener('resize', updateCurrentSection);
    updateCurrentSection();
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
