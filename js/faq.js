/* ==========================================================================
   SABARI BUILDERS — Accessible FAQ Accordion
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  SabariSite.initFaq = function () {
    var triggers = document.querySelectorAll('.faq-trigger');
    if (!triggers.length) return;

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = trigger.closest('.faq-item');
        if (!item) return;

        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        // Collapse other items for tidy reading flow
        triggers.forEach(function (otherTrigger) {
          var otherItem = otherTrigger.closest('.faq-item');
          if (otherItem && otherItem !== item) {
            otherItem.classList.remove('open');
            otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        item.classList.toggle('open', !isExpanded);
        trigger.setAttribute('aria-expanded', String(!isExpanded));
      });
    });
  };
})(window);
