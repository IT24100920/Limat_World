// Submit Contact and Careers forms to the Vercel API endpoint.
(function () {
  'use strict';

  var MAX_CV_SIZE = 4 * 1024 * 1024;
  var successMessage = 'Thank you! Your message has been sent. We will get back to you soon.';
  var namePattern = /^(?=.{2,100}$)[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u;
  var emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
  var phonePattern = /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/;

  function validPhone(value) {
    var digits = value.replace(/\D/g, '');
    return phonePattern.test(value) && digits.length >= 7 && digits.length <= 15;
  }

  function sanitizeName(value) {
    return value.replace(/[^\p{L}\p{M} '\u2019-]/gu, '').replace(/\s{2,}/g, ' ');
  }

  function sanitizePhone(value) {
    var cleaned = value.replace(/[^0-9+() -]/g, '');
    if (cleaned.startsWith('+')) return '+' + cleaned.slice(1).replace(/\+/g, '');
    return cleaned.replace(/\+/g, '');
  }

  function errorElement(field) {
    var describedBy = field.getAttribute('aria-describedby');
    if (describedBy) {
      var errorId = describedBy.split(/\s+/).find(function (id) {
        return /(?:error|invalid)$/.test(id);
      });
      if (errorId) return document.getElementById(errorId);
    }
    return field.closest('.form-field')?.querySelector('.form-error, .field-error');
  }

  function fieldMessage(field) {
    if (field.validity.valueMissing || (field.required && field.type !== 'file' && !field.value.trim())) {
      if (field.name === 'email') return 'Please enter your email address.';
      var label = field.labels && field.labels[0] ? field.labels[0].textContent : 'This field';
      label = label.replace('*', '').replace(/\(optional\)/i, '').trim().toLowerCase();
      return 'Please enter ' + (/^[aeiou]/.test(label) ? 'an ' : 'your ') + label + '.';
    }
    if (field.name === 'name' && field.value.trim() && !namePattern.test(field.value.trim())) {
      return 'Use 2–100 letters. Spaces, apostrophes, and hyphens are allowed.';
    }
    if (field.type === 'email' && field.value.trim() && (!field.validity.valid || !emailPattern.test(field.value.trim()))) {
      return 'Please enter a valid email address.';
    }
    if (field.validity.typeMismatch && field.type === 'email') return 'Please enter a valid email address.';
    if (field.type === 'tel' && field.value.trim() && !validPhone(field.value.trim())) {
      return 'Enter a valid phone number, or leave this field blank.';
    }
    return field.validationMessage || 'Please check this field.';
  }

  function fieldIsValid(field) {
    if (field.required && field.type !== 'file' && !field.value.trim()) return false;
    if (!field.validity.valid) return false;
    if (field.name === 'name' && field.value.trim() && !namePattern.test(field.value.trim())) return false;
    if (field.type === 'email' && field.value.trim() && !emailPattern.test(field.value.trim())) return false;
    return field.type !== 'tel' || !field.value.trim() || validPhone(field.value.trim());
  }

  function clearFieldError(field) {
    field.removeAttribute('aria-invalid');
    var error = errorElement(field);
    if (error) error.textContent = '';
  }

  function setFieldError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    var error = errorElement(field);
    if (error) error.textContent = message;
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    if (!status) {
      status = document.createElement('p');
      status.className = 'form-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      form.appendChild(status);
    }

    var controls = Array.from(form.querySelectorAll('input:not([type="hidden"]):not([name="website"]), select, textarea'));
    controls.forEach(function (field) {
      function recheck() {
        if (field.name === 'name') field.value = sanitizeName(field.value);
        if (field.type === 'tel') field.value = sanitizePhone(field.value);
        if (fieldIsValid(field)) clearFieldError(field);
        else if (field.hasAttribute('aria-invalid')) setFieldError(field, fieldMessage(field));
      }
      field.addEventListener('input', recheck);
      field.addEventListener('change', recheck);
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      status.textContent = '';
      status.classList.remove('success', 'error');
      var invalidFields = controls.filter(function (field) { return !fieldIsValid(field); });
      controls.filter(fieldIsValid).forEach(clearFieldError);
      invalidFields.forEach(function (field) { setFieldError(field, fieldMessage(field)); });
      if (invalidFields.length) {
        invalidFields[0].reportValidity();
        return;
      }

      var cv = form.querySelector('input[name="cv"]');
      if (cv && cv.files && cv.files[0] && !/\.(pdf|doc|docx)$/i.test(cv.files[0].name)) {
        setFieldError(cv, 'Choose a PDF or Word document, or leave this field blank.');
        cv.focus();
        return;
      }
      if (cv && cv.files && cv.files[0] && cv.files[0].size > MAX_CV_SIZE) {
        setFieldError(cv, 'The CV must be 4 MB or smaller.');
        cv.focus();
        return;
      }

      var button = form.querySelector('button[type="submit"], input[type="submit"]');
      var originalText = button ? (button.tagName === 'INPUT' ? button.value : button.textContent) : '';
      if (button) {
        button.disabled = true;
        if (button.tagName === 'INPUT') button.value = 'Sending…';
        else button.textContent = 'Sending…';
      }
      status.textContent = 'Sending…';

      try {
        var formData = new FormData(form);
        formData.append('formType', form.dataset.form);
        var response = await fetch('/api/send-form', {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' }
        });
        var result = await response.json().catch(function () { return {}; });
        if (!response.ok || !result.ok) {
          throw new Error(result.error || 'We could not send your message. Please try again.');
        }
        form.reset();
        controls.forEach(clearFieldError);
        status.textContent = successMessage;
        status.classList.add('success');
      } catch (error) {
        status.textContent = error instanceof TypeError
          ? 'A network error stopped the message from being sent. Please check your connection and try again.'
          : (error.message || 'We could not send your message. Please try again.');
        status.classList.add('error');
      } finally {
        if (button) {
          button.disabled = false;
          if (button.tagName === 'INPUT') button.value = originalText;
          else button.textContent = originalText;
        }
      }
    });
  });
})();
