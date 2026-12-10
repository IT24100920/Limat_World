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

  // Header shadow, progress bar and back-to-top button
  var pageTools = document.getElementById('page-tools') || document.body;
  var bar = document.createElement('div'); bar.className = 'pb'; pageTools.appendChild(bar);
  var top = document.createElement('button'); top.className = 'top'; top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  top.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  var contactFooterBottom = document.querySelector('.contact-page .contact-footer .footer-bottom');
  (contactFooterBottom || pageTools).appendChild(top);
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('sc', y > 10);
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    top.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Scroll reveal
  var items = document.querySelectorAll('.sec h2, .sec .lead, .cd, .steps li, .stat, .qs span, .sy .w > *, .gl .box, .faq details');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    items.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('rv'); el.style.transitionDelay = Math.min(i, 5) * 80 + 'ms'; io.observe(el);
    });
  }

  // Endless ticker: duplicate the items so the loop has no gap
  document.querySelectorAll('.mq-track').forEach(function (t) {
    var copy = t.cloneNode(true); Array.from(copy.children).forEach(function (c) { t.appendChild(c); });
    t.setAttribute('aria-hidden', 'true');
  });

  // Counters: count up when they scroll into view
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseInt(el.dataset.count, 10);
    el.textContent = reduce ? end : 0;
    if (reduce || !('IntersectionObserver' in window)) return;
    var co = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; co.disconnect();
      var start = performance.now();
      (function tick(now) {
        var p = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.6 });
    co.observe(el);
  });

  // W-D4-A: validate locally; never imply delivery without a configured provider.
  var enquiry = document.getElementById('enquiry-form');
  if (enquiry && !enquiry.hasAttribute('data-form')) {
    enquiry.noValidate = true;
    document.getElementById('send-enquiry').disabled = false;
    var requiredFields = ['name', 'email', 'message'];
    function validateField(id) {
      var field = document.getElementById(id);
      var error = !field.value.trim() ? 'Please enter your ' + (id === 'name' ? 'name' : id === 'email' ? 'email address' : 'message') + '.' : '';
      if (!error && id === 'email' && field.validity.typeMismatch) error = 'Please enter a valid email address, such as name@example.com.';
      document.getElementById(id + '-error').textContent = error;
      if (error) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !error;
    }
    requiredFields.forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () {
        if (this.hasAttribute('aria-invalid')) validateField(id);
        document.getElementById('enquiry-status').textContent = '';
      });
    });
    enquiry.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = requiredFields.filter(function (id) { return !validateField(id); });
      var status = document.getElementById('enquiry-status');
      if (invalid.length) {
        status.textContent = 'Please correct the highlighted fields. Your enquiry has not been sent.';
        document.getElementById(invalid[0]).focus();
        return;
      }
      status.textContent = 'Online submission is currently unavailable. Your enquiry has not been sent. Please email limatworldweb@gmail.com using the email link above. Your input has been kept.';
      status.focus();
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
