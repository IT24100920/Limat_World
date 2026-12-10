/* LimaT World – site scripts
   1. Mobile menu (hamburger) open / close
   2. Footer year */

(function () {
  'use strict';

  // The continuous homepage already uses the Home/Contact navigation handler.
  var hasSharedMenuHandler = document.body.classList.contains('continuous-page') ||
    document.body.classList.contains('home-page') || document.body.classList.contains('contact-page');
  var header = hasSharedMenuHandler ? null : document.querySelector('.nv');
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
  if (nav && nav.querySelector('a[href="#about"]') && nav.querySelector('a[href="#services"]')) {
    var sectionLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.nav-cta)'))
      .filter(function (link) {
        return link.getAttribute('href') !== '#main';
      });
    var sections = sectionLinks.map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    }).filter(Boolean);

    function updateCurrentSection() {
      var marker = (header ? header.offsetHeight : 0) + 24;
      sections.forEach(function (section) {
        section._navTop = section.getBoundingClientRect().top;
      });
      sections.sort(function (a, b) { return a._navTop - b._navTop; });
      var current = sections[0];
      sections.forEach(function (section) {
        if (section._navTop <= marker) current = section;
      });
      sectionLinks.forEach(function (link) {
        if (current && link.getAttribute('href') === '#' + current.id) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      var homeLink = nav.querySelector('a[href="#main"]');
      if (homeLink && current) homeLink.removeAttribute('aria-current');
    }

    window.addEventListener('scroll', updateCurrentSection, { passive: true });
    window.addEventListener('resize', updateCurrentSection);
    updateCurrentSection();
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Portfolio: reveal the NEWTOZ visit link only after a real URL is configured.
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

  // Keep the visible product badge in sync with its single editable source.
  function syncProductStatus() {
    var card = document.querySelector('[data-product-status]');
    var label = card ? card.querySelector('[data-status-label]') : null;
    if (card && label) label.textContent = card.getAttribute('data-product-status') || '';
  }

  // Theme control is independent from the existing navigation and form handlers.
  function ensureDarkLogoFilter() {
    if (document.getElementById('limat-dark-logo-filter')) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'limat-dark-logo-filter';
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    var filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.id = 'limat-dark-logo';
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    var matrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    matrix.setAttribute('type', 'matrix');
    matrix.setAttribute('values', '0 0 0 0 1 -1 1 0 0 1 -1 0 1 0 1 0 0 0 1 0');
    filter.appendChild(matrix);
    svg.appendChild(filter);
    document.body.insertBefore(svg, document.body.firstChild);
  }

  function initThemeToggle() {
    var root = document.documentElement;
    var toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;
    ensureDarkLogoFilter();

    var label = toggle.querySelector('[data-theme-label]');

    function setTheme(dark, persist) {
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
      document.querySelectorAll('.nishana-design').forEach(function (section) {
        section.setAttribute('data-theme', dark ? 'dark' : 'light');
      });
      document.querySelectorAll('.thulaxshi-design').forEach(function (section) {
        section.setAttribute('data-theme', dark ? 'dark' : 'light');
      });
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
      if (persist) {
        try { localStorage.setItem('limat-world-theme', dark ? 'dark' : 'light'); } catch (error) {}
      }
    }

    var savedTheme;
    try { savedTheme = localStorage.getItem('limat-world-theme'); } catch (error) {}
    setTheme(savedTheme === 'dark' || root.getAttribute('data-theme') === 'dark', false);
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') !== 'dark', true);
    });
  }

  // Careers: add open positions here when roles are approved.
  const POSITIONS = [
    // { title: 'Role title', type: 'Internship', description: 'Short role description.' }
  ];
  const CAREERS_EMAIL = ''; // TODO: add the confirmed careers email address.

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
    initScrollReveal();
  }

  // Careers: validate locally and send only after an endpoint or confirmed email is configured.
  function initCareerForm() {
    var form = document.querySelector('.career-form');
    if (!form) return;
    // The shared form handler submits forms marked with data-form.
    if (form.hasAttribute('data-form')) return;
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
      { field: form.querySelector('[name="name"]'), error: form.querySelector('#career-name-error, #name-error') },
      { field: form.querySelector('[name="email"]'), error: form.querySelector('#career-email-error, #email-error') },
      { field: form.querySelector('[name="message"]'), error: form.querySelector('#career-message-error, #message-error') },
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

  // Reveal new-page content as it enters view; leave it visible when motion is reduced or JS support is unavailable.
  function initScrollReveal() {
    if (document.querySelector('.portfolio-hero, .careers-hero')) {
      document.querySelectorAll('.cd, .steps li, .sec h2, .sec .lead, .gl .box, .faq details').forEach(function (item) {
        item.classList.add('rv');
      });
    }
    var items = document.querySelectorAll('.rv:not(.is-visible)');
    if (!items.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }
    document.documentElement.classList.add('rv-ready');
    document.querySelectorAll('.nishana-design').forEach(function (section) { section.classList.add('rv-ready'); });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    items.forEach(function (item) { observer.observe(item); });
  }

  revealNewtozLink();
  syncProductStatus();
  initThemeToggle();
  renderPositions();
  initCareerForm();
  initScrollReveal();
})();
