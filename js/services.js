/* ==========================================================================
   SABARI BUILDERS — Interactive Architectural Services Index
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  SabariSite.initServices = function () {
    var list = document.getElementById('servicesIndexList');
    var stageImg = document.getElementById('serviceStageImg');
    var stageTag = document.getElementById('serviceStageTag');
    var stageScope = document.getElementById('serviceStageScope');

    if (!list) return;

    var rows = Array.prototype.slice.call(list.querySelectorAll('.service-row'));
    var currentImgSrc = stageImg ? stageImg.getAttribute('src') : '';
    var swapTimer = null;

    function activateRow(targetRow) {
      if (!targetRow || targetRow.classList.contains('is-active')) return;

      rows.forEach(function (row) {
        var isTarget = row === targetRow;
        row.classList.toggle('is-active', isTarget);
        var btn = row.querySelector('.service-row__trigger');
        if (btn) btn.setAttribute('aria-expanded', String(isTarget));
      });

      var nextImg = targetRow.getAttribute('data-preview-img');
      var nextTag = targetRow.getAttribute('data-preview-tag');
      var nextScope = targetRow.getAttribute('data-preview-scope');

      if (stageTag && nextTag) stageTag.textContent = nextTag;
      if (stageScope && nextScope) stageScope.textContent = nextScope;

      if (stageImg && nextImg && nextImg !== currentImgSrc) {
        currentImgSrc = nextImg;
        stageImg.classList.add('is-swapping');
        if (swapTimer) global.clearTimeout(swapTimer);
        swapTimer = global.setTimeout(function () {
          stageImg.src = nextImg;
          global.requestAnimationFrame(function () {
            stageImg.classList.remove('is-swapping');
          });
        }, 180);
      }
    }

    rows.forEach(function (row) {
      var trigger = row.querySelector('.service-row__trigger');
      if (trigger) {
        trigger.addEventListener('click', function () {
          activateRow(row);
        });
      }

      row.addEventListener('mouseenter', function () {
        if (global.innerWidth > 1080) {
          activateRow(row);
        }
      });
    });

    // Wire service enquiry CTAs to prefill quote form
    list.querySelectorAll('[data-prefill-type]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var buildType = link.getAttribute('data-prefill-type');
        if (!buildType || typeof SabariSite.prefillQuoteForm !== 'function') return;
        event.preventDefault();
        SabariSite.prefillQuoteForm({
          buildType: buildType,
          bannerText: 'Service selected: ' + buildType
        });
      });
    });
  };
})(window);
