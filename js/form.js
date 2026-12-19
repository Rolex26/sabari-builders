/* ==========================================================================
   SABARI BUILDERS — Quote Form Validation, Submission & Prefill Integration
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  function createStatusIcon(type) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (type === 'success') {
      var circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '10');
      var check = document.createElementNS(svgNS, 'path');
      check.setAttribute('d', 'm9 12 2 2 4-4');
      svg.appendChild(circle);
      svg.appendChild(check);
    } else {
      var errCircle = document.createElementNS(svgNS, 'circle');
      errCircle.setAttribute('cx', '12');
      errCircle.setAttribute('cy', '12');
      errCircle.setAttribute('r', '10');
      var line1 = document.createElementNS(svgNS, 'line');
      line1.setAttribute('x1', '12');
      line1.setAttribute('y1', '8');
      line1.setAttribute('x2', '12');
      line1.setAttribute('y2', '12');
      var line2 = document.createElementNS(svgNS, 'line');
      line2.setAttribute('x1', '12');
      line2.setAttribute('y1', '16');
      line2.setAttribute('x2', '12.01');
      line2.setAttribute('y2', '16');
      svg.appendChild(errCircle);
      svg.appendChild(line1);
      svg.appendChild(line2);
    }
    return svg;
  }

  function isValidPhone(rawValue) {
    var stripped = rawValue.replace(/[\s\-()]/g, '');
    if (/^\+91[6-9]\d{9}$/.test(stripped)) return true;
    if (/^0?[6-9]\d{9}$/.test(stripped)) return true;
    return /^\+?[0-9]{10,15}$/.test(stripped);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  SabariSite.initForm = function () {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var submitBtn = document.getElementById('submitBtn');
    var submitBtnLabel = document.getElementById('submitBtnLabel');
    var whatsappSendBtn = document.getElementById('whatsappSendBtn');
    var formStatus = document.getElementById('formStatus');
    var prefillNote = document.getElementById('formPrefillNote');
    var prefillText = document.getElementById('formPrefillText');
    var clearPrefillBtn = document.getElementById('clearPrefillBtn');

    var fields = {
      name: document.getElementById('name'),
      phone: document.getElementById('phone'),
      email: document.getElementById('email'),
      plotSize: document.getElementById('plotSize'),
      buildType: document.getElementById('buildType'),
      location: document.getElementById('location'),
      message: document.getElementById('message')
    };

    var statusTimerId = null;

    var validators = {
      name: function (val) {
        if (!val) return 'Please enter your full name.';
        if (val.length < 2) return 'Name should be at least 2 characters.';
        return '';
      },
      phone: function (val) {
        if (!val) return 'Please enter a contact phone number.';
        if (!isValidPhone(val)) return 'Enter a valid 10-digit Indian mobile or phone number.';
        return '';
      },
      email: function (val) {
        if (!val) return 'Please enter your email address.';
        if (!isValidEmail(val)) return 'Please enter a valid email address (e.g. name@example.com).';
        return '';
      },
      plotSize: function (val) {
        if (!val) return 'Please specify your plot dimensions or built-up sqft.';
        return '';
      },
      buildType: function (val) {
        if (!val) return 'Please select a construction type.';
        return '';
      },
      location: function (val) {
        if (!val) return 'Please mention your plot locality in Bangalore.';
        return '';
      },
      message: function (val) {
        if (!val) return 'Please share brief project requirements or floor count.';
        if (val.length < 8) return 'Please add a few more details so we can quote accurately.';
        return '';
      }
    };

    function setFieldError(key, errorMessage) {
      var input = fields[key];
      var errorEl = document.getElementById(key + 'Error');
      if (!input || !errorEl) return;

      if (errorMessage) {
        input.setAttribute('aria-invalid', 'true');
        errorEl.textContent = errorMessage;
        errorEl.classList.add('visible');
      } else {
        input.removeAttribute('aria-invalid');
        errorEl.textContent = '';
        errorEl.classList.remove('visible');
      }
    }

    function validateField(key) {
      var input = fields[key];
      var validator = validators[key];
      if (!input || !validator) return true;
      var msg = validator(input.value.trim());
      setFieldError(key, msg);
      return !msg;
    }

    function validateAllFields() {
      var firstInvalid = null;
      var allValid = true;

      Object.keys(validators).forEach(function (key) {
        var valid = validateField(key);
        if (!valid) {
          allValid = false;
          if (!firstInvalid && fields[key]) {
            firstInvalid = fields[key];
          }
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
      }
      return allValid;
    }

    function showStatus(message, type) {
      if (!formStatus) return;

      if (statusTimerId) {
        global.clearTimeout(statusTimerId);
        statusTimerId = null;
      }

      formStatus.textContent = '';
      formStatus.className = 'form-status form-status--' + type;

      var span = document.createElement('span');
      span.textContent = message;
      formStatus.appendChild(createStatusIcon(type));
      formStatus.appendChild(span);

      statusTimerId = global.setTimeout(function () {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }, 10000);
    }

    // Validate individual fields on blur and clear errors as user fixes them
    Object.keys(fields).forEach(function (key) {
      var input = fields[key];
      if (!input) return;

      input.addEventListener('blur', function () {
        validateField(key);
      });

      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
    });

    // Submit via Web3Forms with AbortController timeout guard
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!validateAllFields()) {
        showStatus('Please review the highlighted fields before sending your request.', 'error');
        return;
      }

      var originalSubmitText = submitBtnLabel ? submitBtnLabel.textContent : 'Send Quote Request';
      if (submitBtn) {
        submitBtn.disabled = true;
      }
      if (submitBtnLabel) {
        submitBtnLabel.textContent = 'Sending Request...';
      }

      var controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
      var timeoutMs = (SabariSite.CONFIG && SabariSite.CONFIG.fetchTimeoutMs) || 15000;
      var timeoutId = controller
        ? global.setTimeout(function () { controller.abort(); }, timeoutMs)
        : null;

      var endpoint = (SabariSite.CONFIG && SabariSite.CONFIG.web3FormsEndpoint) || form.action;
      var fetchOptions = {
        method: 'POST',
        body: new FormData(form)
      };
      if (controller) {
        fetchOptions.signal = controller.signal;
      }

      fetch(endpoint, fetchOptions)
        .then(function (response) {
          if (!response.ok) {
            throw new Error('HTTP ' + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          if (data && data.success) {
            showStatus(
              'Thank you! Your quote request has been received. Our team will reach out within 24 hours.',
              'success'
            );
            form.reset();
            if (prefillNote) prefillNote.classList.remove('visible');
            Object.keys(fields).forEach(function (k) { setFieldError(k, ''); });
          } else {
            showStatus(
              'We could not submit the form automatically. Please click WhatsApp or call ' +
                ((SabariSite.CONFIG && SabariSite.CONFIG.phoneDisplay) || '+91 98765 43210') + '.',
              'error'
            );
          }
        })
        .catch(function (err) {
          var isTimeout = err && err.name === 'AbortError';
          showStatus(
            isTimeout
              ? 'Request timed out on your connection. Please tap WhatsApp to send your details instantly.'
              : 'Network issue while sending. Please tap WhatsApp or call +91 98765 43210 directly.',
            'error'
          );
        })
        .finally(function () {
          if (timeoutId) global.clearTimeout(timeoutId);
          if (submitBtn) {
            submitBtn.disabled = false;
          }
          if (submitBtnLabel) {
            submitBtnLabel.textContent = originalSubmitText.trim() || 'Send Quote Request';
          }
        });
    });

    // Direct WhatsApp pre-populated summary option
    if (whatsappSendBtn) {
      whatsappSendBtn.addEventListener('click', function () {
        var name = fields.name ? fields.name.value.trim() : '';
        var plot = fields.plotSize ? fields.plotSize.value.trim() : '';
        var type = fields.buildType ? fields.buildType.value.trim() : '';
        var loc = fields.location ? fields.location.value.trim() : '';
        var notes = fields.message ? fields.message.value.trim() : '';

        var lines = ['Hi Sabari Builders, I would like a construction quote.'];
        if (name) lines.push('Name: ' + name);
        if (plot) lines.push('Plot / Area: ' + plot);
        if (type) lines.push('Type: ' + type);
        if (loc) lines.push('Location: ' + loc);
        if (notes) lines.push('Details: ' + notes);

        var phone = (SabariSite.CONFIG && SabariSite.CONFIG.whatsappNumber) || '919876543210';
        var url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
        global.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // Shared prefill bridge for Estimator, Areas, Services & Project Modal
    SabariSite.prefillQuoteForm = function (payload) {
      if (!payload) return;

      if (payload.plotSize && fields.plotSize) fields.plotSize.value = payload.plotSize;
      if (payload.buildType && fields.buildType) fields.buildType.value = payload.buildType;
      if (payload.location && fields.location) fields.location.value = payload.location;
      if (payload.message && fields.message) fields.message.value = payload.message;

      if (prefillNote && prefillText && payload.bannerText) {
        prefillText.textContent = payload.bannerText;
        prefillNote.classList.add('visible');
      }

      var contactSection = document.getElementById('contact');
      if (contactSection) {
        var navbar = document.getElementById('navbar');
        var offset = (navbar ? navbar.offsetHeight : 76) + 12;
        var targetY = contactSection.getBoundingClientRect().top + global.scrollY - offset;
        var prefersReduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
        global.scrollTo({
          top: Math.max(0, targetY),
          behavior: prefersReduced ? 'auto' : 'smooth'
        });
      }

      if (fields.name) {
        global.setTimeout(function () {
          fields.name.focus({ preventScroll: true });
        }, 350);
      }
    };

    if (clearPrefillBtn) {
      clearPrefillBtn.addEventListener('click', function () {
        form.reset();
        if (prefillNote) prefillNote.classList.remove('visible');
        Object.keys(fields).forEach(function (k) { setFieldError(k, ''); });
      });
    }

    // Wire area cards & service cards to prefill quote form smoothly
    document.querySelectorAll('[data-area-select]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var areaName = btn.getAttribute('data-area-select');
        if (areaName) {
          SabariSite.prefillQuoteForm({
            location: areaName,
            bannerText: 'Plot location selected: ' + areaName
          });
        }
      });
    });

    document.querySelectorAll('[data-service-prefill]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var buildType = link.getAttribute('data-service-prefill');
        if (!buildType) return;
        event.preventDefault();
        SabariSite.prefillQuoteForm({
          buildType: buildType,
          bannerText: 'Service selected: ' + buildType
        });
      });
    });
  };
})(window);
