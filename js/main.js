/* ==========================================================================
   SABARI BUILDERS — Application Bootstrap
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  function initDynamicYear() {
    var yearEl = document.getElementById('currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof SabariSite.initMotion === 'function') SabariSite.initMotion();
    if (typeof SabariSite.initNavigation === 'function') SabariSite.initNavigation();
    if (typeof SabariSite.initServices === 'function') SabariSite.initServices();
    if (typeof SabariSite.initEstimator === 'function') SabariSite.initEstimator();
    if (typeof SabariSite.initProjects === 'function') SabariSite.initProjects();
    if (typeof SabariSite.initFaq === 'function') SabariSite.initFaq();
    if (typeof SabariSite.initForm === 'function') SabariSite.initForm();

    initDynamicYear();
  });
})(window);
