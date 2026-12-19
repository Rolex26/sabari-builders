/* ==========================================================================
   SABARI BUILDERS — Project Lookbook Filtering & Slide-Over Dossier Drawer
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  function createHighlightCheckSvg() {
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

  SabariSite.initProjects = function () {
    var filterBtns = document.querySelectorAll('.filter-tab[data-filter]');
    var projectsGrid = document.getElementById('projectsGrid');
    var projectCards = document.querySelectorAll('.project-plate[data-project-id]');

    var drawer = document.getElementById('projectDrawer');
    var drawerCloseBtn = document.getElementById('drawerCloseBtn');
    var drawerQuoteBtn = document.getElementById('drawerQuoteBtn');
    var drawerImg = document.getElementById('drawerImg');
    var drawerTag = document.getElementById('drawerTag');
    var drawerTitle = document.getElementById('drawerTitle');
    var drawerSummary = document.getElementById('drawerSummary');
    var drawerLocation = document.getElementById('drawerLocation');
    var drawerArea = document.getElementById('drawerArea');
    var drawerConfig = document.getElementById('drawerConfig');
    var drawerDuration = document.getElementById('drawerDuration');
    var drawerHighlights = document.getElementById('drawerHighlights');

    var activeProject = null;
    var lastFocusedElement = null;
    var closeTimerId = null;

    // 1. Category Filtering
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selectedFilter = btn.getAttribute('data-filter') || 'all';

        if (projectsGrid) {
          projectsGrid.setAttribute('data-active-filter', selectedFilter);
        }

        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });

        projectCards.forEach(function (card) {
          var category = card.getAttribute('data-category');
          var visible = selectedFilter === 'all' || category === selectedFilter;
          card.classList.toggle('is-hidden', !visible);
        });
      });
    });

    if (!drawer) return;

    function getFocusableElements() {
      return drawer.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
    }

    function openProjectDrawer(projectId, triggerEl) {
      var project = SabariSite.PROJECTS && SabariSite.PROJECTS[projectId];
      if (!project) return;

      if (closeTimerId) {
        global.clearTimeout(closeTimerId);
        closeTimerId = null;
      }

      activeProject = project;
      lastFocusedElement = triggerEl || document.activeElement;

      if (drawerImg) {
        drawerImg.src = project.image;
        drawerImg.alt = project.alt;
      }
      if (drawerTag) drawerTag.textContent = project.badge.toUpperCase() + ' // ' + project.location.toUpperCase();
      if (drawerTitle) drawerTitle.textContent = project.title;
      if (drawerSummary) drawerSummary.textContent = project.summary;
      if (drawerLocation) drawerLocation.textContent = project.location;
      if (drawerArea) drawerArea.textContent = project.area;
      if (drawerConfig) drawerConfig.textContent = project.config;
      if (drawerDuration) drawerDuration.textContent = project.duration;

      if (drawerHighlights) {
        drawerHighlights.textContent = '';
        project.highlights.forEach(function (text) {
          var li = document.createElement('li');
          var span = document.createElement('span');
          span.textContent = text;
          li.appendChild(createHighlightCheckSvg());
          li.appendChild(span);
          drawerHighlights.appendChild(li);
        });
      }

      drawer.hidden = false;
      void drawer.offsetWidth;
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';

      if (drawerCloseBtn) {
        drawerCloseBtn.focus();
      }
    }

    function closeProjectDrawer() {
      if (drawer.hidden) return;
      drawer.classList.remove('open');
      document.body.style.overflow = '';

      closeTimerId = global.setTimeout(function () {
        if (!drawer.classList.contains('open')) {
          drawer.hidden = true;
        }
      }, 360);

      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
      activeProject = null;
    }

    projectCards.forEach(function (card) {
      card.addEventListener('click', function () {
        var projectId = card.getAttribute('data-project-id');
        if (projectId) openProjectDrawer(projectId, card);
      });
    });

    drawer.querySelectorAll('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', closeProjectDrawer);
    });

    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener('click', closeProjectDrawer);
    }

    if (drawerQuoteBtn) {
      drawerQuoteBtn.addEventListener('click', function () {
        var selected = activeProject;
        closeProjectDrawer();
        if (selected && typeof SabariSite.prefillQuoteForm === 'function') {
          SabariSite.prefillQuoteForm({
            plotSize: selected.areaNumeric,
            buildType: selected.buildType,
            location: selected.location,
            message: 'Interested in a residence similar to "' + selected.title + '" (' + selected.config + ', ~' + selected.area + '). Please share ₹/sqft specifications.',
            bannerText: 'Reference project selected: ' + selected.title
          });
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (drawer.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeProjectDrawer();
        return;
      }

      if (event.key === 'Tab') {
        var focusable = Array.prototype.slice.call(getFocusableElements());
        if (!focusable.length) return;

        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  };
})(window);
