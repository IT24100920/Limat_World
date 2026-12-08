/* LimaT World – site scripts (merged: Person 1 + Person 2)
   1. Mobile menu            5. Counters
   2. Header shadow, progress bar, back-to-top   6. Contact form (validation only)
   3. Scroll reveal (one system: .rv + .in)       7. Careers: positions, form, NEWTOZ link
   4. Services ticker        8. Footer year, optional theme toggle */

(function () {
  'use strict';

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var header = document.querySelector('.nv');
  var button = header ? header.querySelector('.mb') : null;
  var nav = header ? header.querySelector('nav') : null;

  /* ---------- 1. Mobile menu ---------- */
  function setMenu(open) {
    if (!header || !button) return;
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (button && nav) {
    button.addEventListener('click', function () {
      setMenu(!header.classList.contains('open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        setMenu(false);
        button.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('open') && !header.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setMenu(false);
    });
  }

  /* ---------- 2. Header shadow, progress bar, back-to-top ---------- */
  var bar = document.createElement('div');
  bar.className = 'pb';
  document.body.appendChild(bar);
  var topBtn = document.createElement('button');
  topBtn.className = 'top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label', 'Back to top');
  topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  document.body.appendChild(topBtn);

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('sc', y > 10);
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    topBtn.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Scroll reveal (single system) ----------
     CSS: ".js .rv" hides, ".js .rv.in" shows. Elements that already carry
     class "rv" in the HTML (careers / portfolio cards) are included too. */
  var REVEAL = '.sec h2, .sec .lead, .cd, .steps li, .stat, .qs span, .sy .w > *, .gl .box, .faq details, .rv';
  var io = null;

  function initReveal(scope) {
    var nodes = (scope || document).querySelectorAll(REVEAL);
    if (reduce) return; // CSS already shows everything when motion is reduced
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nodes, function (el) { el.classList.add('in'); });
      return;
    }
    document.documentElement.classList.add('js');
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          el.classList.add('in');
          io.unobserve(el);
          // remove the stagger delay afterwards so card hover stays instant
          setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
        });
      }, { threshold: 0.15 });
    }
    Array.prototype.forEach.call(nodes, function (el) {
      if (el._rvDone) return;
      el._rvDone = true;
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('rv');
      el.style.transitionDelay = Math.min(i, 5) * 80 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- 4. Endless ticker (duplicate items so there is no gap) ---------- */
  document.querySelectorAll('.mq-track').forEach(function (t) {
    var copy = t.cloneNode(true);
    Array.from(copy.children).forEach(function (c) { t.appendChild(c); });
    t.setAttribute('aria-hidden', 'true');
  });

  /* ---------- 5. Counters ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseInt(el.dataset.count, 10);
    el.textContent = reduce ? end : 0;
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = end; return; }
    var co = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      co.disconnect();
      var start = performance.now();
      (function tick(now) {
        var p = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.6 });
    co.observe(el);
  });

  /* ---------- 6. Contact form: validate locally; never imply delivery ---------- */
  var enquiry = document.getElementById('enquiry-form');
  if (enquiry) {
    enquiry.noValidate = true;
    document.getElementById('send-enquiry').disabled = false;
    var requiredFields = ['name', 'email', 'message'];
    var validateField = function (id) {
      var field = document.getElementById(id);
      var error = !field.value.trim() ? 'Please enter your ' + (id === 'name' ? 'name' : id === 'email' ? 'email address' : 'message') + '.' : '';
      if (!error && id === 'email' && field.validity.typeMismatch) error = 'Please enter a valid email address, such as name@example.com.';
      document.getElementById(id + '-error').textContent = error;
      if (error) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !error;
    };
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

  /* ---------- 7. Portfolio + Careers ---------- */
  function revealNewtozLink() {
    var link = document.querySelector('[data-newtoz-url]');
    if (!link) return;
    var url = (link.getAttribute('data-newtoz-url') || '').trim();
    if (!/^https?:\/\//i.test(url)) return;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.hidden = false;
  }

  function syncProductStatus() {
    var card = document.querySelector('[data-product-status]');
    var label = card ? card.querySelector('[data-status-label]') : null;
    if (card && label) label.textContent = card.getAttribute('data-product-status') || '';
  }

  // Optional theme toggle (only runs if a .theme-toggle button exists in the HTML)
  function initThemeToggle() {
    var root = document.documentElement;
    var toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;
    var label = toggle.querySelector('[data-theme-label]');
    var moon = toggle.querySelector('[data-theme-moon]');
    var sun = toggle.querySelector('[data-theme-sun]');
    function setTheme(dark, persist) {
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
      if (moon) moon.hidden = dark;
      if (sun) sun.hidden = !dark;
      if (persist) {
        try { localStorage.setItem('limat-world-theme', dark ? 'dark' : 'light'); } catch (error) {}
      }
    }
    setTheme(root.getAttribute('data-theme') === 'dark', false);
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') !== 'dark', true);
    });
  }

  // Add open positions here when roles are approved.
  var POSITIONS = [
    // { title: 'Role title', type: 'Internship', description: 'Short role description.' }
  ];
  var CAREERS_EMAIL = 'limatworldweb@gmail.com'; // careers applications open the visitor's email app

  function renderPositions() {
    var container = document.querySelector('[data-open-positions]');
    if (!container) return;
    container.replaceChildren();

    if (POSITIONS.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'position-empty';
      empty.textContent = 'No open positions right now. Send us your CV and we’ll keep it on file.';
      container.appendChild(empty);
      return;
    }

    POSITIONS.forEach(function (position) {
      var card = document.createElement('article');
      card.className = 'cd rv';
      var title = document.createElement('h3');
      title.textContent = position.title;
      var type = document.createElement('p');
      type.className = 'position-type';
      type.textContent = position.type;
      var description = document.createElement('p');
      description.textContent = position.description;
      var apply = document.createElement('a');
      apply.className = 'bt position-apply';
      apply.href = '#apply';
      apply.textContent = 'Apply';
      apply.addEventListener('click', function () {
        var select = document.querySelector('#applicant-area');
        if (select && position.title) {
          var exists = Array.prototype.some.call(select.options, function (option) { return option.value === position.title; });
          if (!exists) select.add(new Option(position.title, position.title));
          select.value = position.title;
        }
      });
      card.append(title, type, description, apply);
      container.appendChild(card);
    });
    initReveal(container);
  }

  function initCareerForm() {
    var form = document.querySelector('.career-form');
    if (!form) return;
    var status = form.querySelector('[data-form-status]');
    var submit = form.querySelector('[type="submit"]');
    var notice = form.querySelector('.form-notice');
    var fileInput = form.querySelector('[name="cv"]');
    var honey = form.querySelector('[name="company_website"]');
    if (notice) {
      var configuredEndpoint = (form.getAttribute('data-endpoint') || '').trim();
      if (configuredEndpoint) notice.hidden = true;
      else if (CAREERS_EMAIL) notice.textContent = 'Your email app will open. Attach your CV manually before sending.';
    }
    var fields = [
      { field: form.querySelector('[name="name"]'), error: form.querySelector('#name-error') },
      { field: form.querySelector('[name="email"]'), error: form.querySelector('#email-error') },
      { field: form.querySelector('[name="message"]'), error: form.querySelector('#message-error') },
      { field: fileInput, error: form.querySelector('#cv-error') }
    ];

    function validate(field, error) {
      if (!field || !error) return true;
      var message = '';
      var value = field.value.trim();
      if (field.name === 'name' && !value) message = 'Please enter your name.';
      if (field.name === 'email') {
        if (!value) message = 'Please enter your email address.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Please enter a valid email address.';
      }
      if (field.name === 'message' && !value) message = 'Please add a short message.';
      if (field.name === 'cv' && field.files && field.files.length) {
        var file = field.files[0];
        var allowed = /\.(pdf|doc|docx)$/i.test(file.name);
        if (!allowed) message = 'Please upload a PDF or Word document.';
        else if (file.size > 5 * 1024 * 1024) message = 'The file must be 5 MB or smaller.';
      }
      error.textContent = message;
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !message;
    }

    fields.forEach(function (item) {
      if (!item.field) return;
      var eventName = item.field.type === 'file' ? 'change' : 'blur';
      item.field.addEventListener(eventName, function () { validate(item.field, item.error); });
      if (item.field.type !== 'file') item.field.addEventListener('input', function () {
        if (item.field.getAttribute('aria-invalid') === 'true') validate(item.field, item.error);
      });
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      status.textContent = '';
      if (honey && honey.value.trim()) return;
      var valid = true;
      var firstInvalid = null;
      fields.forEach(function (item) {
        if (!validate(item.field, item.error)) {
          valid = false;
          if (!firstInvalid) firstInvalid = item.field;
        }
      });
      if (!valid) {
        status.textContent = 'Please correct the highlighted fields and try again.';
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var endpoint = (form.getAttribute('data-endpoint') || '').trim();
      if (!endpoint) {
        if (CAREERS_EMAIL) {
          var data = new FormData(form);
          var subject = encodeURIComponent('Careers application – ' + (data.get('position') || 'General interest'));
          var body = encodeURIComponent('Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\nPhone: ' + data.get('phone') + '\nArea: ' + data.get('position') + '\n\n' + data.get('message') + '\n\nPlease attach your CV file manually.');
          window.location.href = 'mailto:' + CAREERS_EMAIL + '?subject=' + subject + '&body=' + body;
          status.textContent = 'Your email app should open. Attach your CV manually before sending.';
        } else {
          status.textContent = 'This form is not connected yet. Your information has not been sent. Please check back after the careers email or application service is configured.';
        }
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Sending…';
      status.textContent = 'Sending your application…';
      try {
        var response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('Application submission failed.');
        form.reset();
        fields.forEach(function (item) { validate(item.field, item.error); });
        status.textContent = 'Thank you. Your application has been sent.';
      } catch (error) {
        status.textContent = 'We couldn’t send your application. Please try again later.';
      } finally {
        submit.disabled = false;
        submit.textContent = 'Submit application';
      }
    });
  }

  /* ---------- 8. Footer year + start-up ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  revealNewtozLink();
  syncProductStatus();
  initThemeToggle();
  renderPositions();
  initCareerForm();
  initReveal(document);
})();
