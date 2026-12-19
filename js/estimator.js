/* ==========================================================================
   SABARI BUILDERS — Interactive Build Cost Schedule & Animated Interpolator
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  function formatIndianCurrency(amount) {
    if (amount >= 10000000) {
      return '₹' + (amount / 10000000).toFixed(2).replace(/\.00$/, '') + ' Cr';
    }
    var lakhs = amount / 100000;
    return '₹' + lakhs.toFixed(1).replace(/\.0$/, '') + 'L';
  }

  function formatNumber(value) {
    return Number(value).toLocaleString('en-IN');
  }

  function createCheckSvg() {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var poly = document.createElementNS(svgNS, 'polyline');
    poly.setAttribute('points', '20 6 9 17 4 12');
    svg.appendChild(poly);
    return svg;
  }

  SabariSite.initEstimator = function () {
    var areaRange = document.getElementById('estAreaRange');
    var areaInput = document.getElementById('estAreaInput');
    var areaBadge = document.getElementById('estAreaBadge');
    var budgetRangeEl = document.getElementById('estBudgetRange');
    var rateRangeEl = document.getElementById('estRateRange');
    var durationEl = document.getElementById('estDuration');
    var inclusionsEl = document.getElementById('estInclusions');
    var applyBtn = document.getElementById('estApplyBtn');

    var presetBtns = document.querySelectorAll('[data-area-preset]');
    var floorBtns = document.querySelectorAll('[data-floors]');
    var tierBtns = document.querySelectorAll('[data-tier]');

    if (!areaRange || !areaInput || !budgetRangeEl) return;

    var state = {
      area: 2400,
      floors: 'G+1',
      tier: 'signature'
    };

    var currentDisplayMin = 2400 * 2150;
    var currentDisplayMax = 2400 * 2450;
    var animCancelRef = { id: null };

    function clampArea(val) {
      var parsed = parseInt(val, 10);
      if (isNaN(parsed)) return 2400;
      return Math.min(15000, Math.max(600, parsed));
    }

    function updatePressedStates() {
      presetBtns.forEach(function (btn) {
        var preset = parseInt(btn.getAttribute('data-area-preset'), 10);
        btn.setAttribute('aria-pressed', String(preset === state.area));
      });

      floorBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-floors') === state.floors));
      });

      tierBtns.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-tier') === state.tier));
      });
    }

    function renderEstimate(animateNumbers) {
      var tierData = SabariSite.TIERS[state.tier] || SabariSite.TIERS.signature;
      var floorData = SabariSite.FLOORS[state.floors] || SabariSite.FLOORS['G+1'];

      var targetMin = state.area * tierData.rateMin;
      var targetMax = state.area * tierData.rateMax;

      var minMonths = Math.round(floorData.baseMonths + (state.area / 1000) * floorData.extraMonthsPer1000 * 0.7);
      var maxMonths = minMonths + 2;

      areaInput.value = String(state.area);
      areaRange.value = String(Math.min(12000, state.area));
      if (areaBadge) areaBadge.textContent = formatNumber(state.area) + ' sqft';

      if (animateNumbers && typeof SabariSite.animateRange === 'function') {
        SabariSite.animateRange(
          currentDisplayMin,
          targetMin,
          currentDisplayMax,
          targetMax,
          280,
          function (curMin, curMax) {
            currentDisplayMin = curMin;
            currentDisplayMax = curMax;
            budgetRangeEl.textContent = formatIndianCurrency(curMin) + ' – ' + formatIndianCurrency(curMax);
          },
          animCancelRef
        );
      } else {
        currentDisplayMin = targetMin;
        currentDisplayMax = targetMax;
        budgetRangeEl.textContent = formatIndianCurrency(targetMin) + ' – ' + formatIndianCurrency(targetMax);
      }

      if (rateRangeEl) {
        rateRangeEl.textContent = '₹' + formatNumber(tierData.rateMin) + ' – ₹' + formatNumber(tierData.rateMax) + ' / sqft';
      }
      if (durationEl) {
        durationEl.textContent = minMonths + ' – ' + maxMonths + ' Months';
      }

      if (inclusionsEl) {
        inclusionsEl.textContent = '';
        tierData.inclusions.forEach(function (text) {
          var li = document.createElement('li');
          var span = document.createElement('span');
          span.textContent = text;
          li.appendChild(createCheckSvg());
          li.appendChild(span);
          inclusionsEl.appendChild(li);
        });
      }

      updatePressedStates();
    }

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.area = clampArea(btn.getAttribute('data-area-preset'));
        renderEstimate(true);
      });
    });

    areaRange.addEventListener('input', function () {
      state.area = clampArea(areaRange.value);
      renderEstimate(false);
    });

    areaInput.addEventListener('change', function () {
      state.area = clampArea(areaInput.value);
      renderEstimate(true);
    });

    floorBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var floors = btn.getAttribute('data-floors');
        if (floors && SabariSite.FLOORS[floors]) {
          state.floors = floors;
          renderEstimate(true);
        }
      });
    });

    tierBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tier = btn.getAttribute('data-tier');
        if (tier && SabariSite.TIERS[tier]) {
          state.tier = tier;
          renderEstimate(true);
        }
      });
    });

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var tierData = SabariSite.TIERS[state.tier] || SabariSite.TIERS.signature;
        var floorData = SabariSite.FLOORS[state.floors] || SabariSite.FLOORS['G+1'];
        var minBudget = state.area * tierData.rateMin;
        var maxBudget = state.area * tierData.rateMax;

        if (typeof SabariSite.prefillQuoteForm === 'function') {
          SabariSite.prefillQuoteForm({
            plotSize: formatNumber(state.area) + ' sqft built-up (' + state.floors + ')',
            buildType: floorData.formValue,
            message: 'Interested in ' + tierData.name + ' specification (' +
              '₹' + formatNumber(tierData.rateMin) + '–₹' + formatNumber(tierData.rateMax) + '/sqft, ' +
              'indicative estimate ' + formatIndianCurrency(minBudget) + '–' + formatIndianCurrency(maxBudget) +
              '). Please schedule a site inspection.',
            bannerText: 'Spec schedule attached: ' + formatNumber(state.area) + ' sqft • ' + tierData.name
          });
        }
      });
    }

    renderEstimate(false);
  };
})(window);
