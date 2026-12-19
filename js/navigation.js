/* ==========================================================================
   SABARI BUILDERS — Navigation, Scrollspy, Mobile Drawer & Back-to-Top
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  SabariSite.initNavigation = function () {
    var navbar = document.getElementById('navbar');
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');
    var navOverlay = document.getElementById('navOverlay');
    var backToTopBtn = document.getElementById('backToTopBtn');
    var navLinkItems = document.querySelectorAll('.nav__link');
    var sections = document.querySelectorAll('main section[id]');

    if (!navbar) return;

    var mobileBreakpoint = 960;
    var scrollTicking = false;

    function syncDrawerInertState() {
      if (!navLinks) return;
      var isMobile = global.innerWidth <= mobileBreakpoint;
      var isOpen = navLinks.classList.contains('open');
      if (isMobile && !isOpen) {
        navLinks.setAttribute('inert', '');
      } else {
        navLinks.removeAttribute('inert');
      }
    }

    function openMobileMenu() {
      if (!navLinks || !navToggle || !navOverlay) return;
      navLinks.classList.add('open');
      navToggle.classList.add('active');
      navOverlay.classList.add('active');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close navigation menu');
      navLinks.removeAttribute('inert');
      document.body.style.overflow = 'hidden';

      var firstLink = navLinks.querySelector('.nav__link');
      if (firstLink) {
        global.setTimeout(function () {
          firstLink.focus();
        }, 50);
      }
    }

    function closeMobileMenu(restoreFocus) {
      if (!navLinks || !navToggle || !navOverlay) return;
      var wasOpen = navLinks.classList.contains('open');
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
      navOverlay.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
      syncDrawerInertState();
      document.body.style.overflow = '';

      if (wasOpen && restoreFocus) {
        navToggle.focus();
      }
    }

    function updateScrollState() {
      var scrollY = global.scrollY || global.pageYOffset || 0;

      navbar.classList.toggle('scrolled', scrollY > 48);

      if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollY > 520);
      }

      var offset = navbar.offsetHeight + 140;
      var activeId = '';
      sections.forEach(function (section) {
        var top = section.offsetTop;
        var height = section.offsetHeight;
        if (scrollY + offset >= top && scrollY + offset < top + height) {
          activeId = section.getAttribute('id') || '';
        }
      });

      if (activeId) {
        navLinkItems.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
        });
      }

      scrollTicking = false;
    }

    if (navToggle) {
      navToggle.addEventListener('click', function () {
        if (navLinks && navLinks.classList.contains('open')) {
          closeMobileMenu(true);
        } else {
          openMobileMenu();
        }
      });
    }

    if (navOverlay) {
      navOverlay.addEventListener('click', function () {
        closeMobileMenu(true);
      });
    }

    document.querySelectorAll('.nav__link, .nav__cta').forEach(function (item) {
      item.addEventListener('click', function () {
        closeMobileMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navLinks && navLinks.classList.contains('open')) {
        closeMobileMenu(true);
      }
    });

    global.addEventListener('resize', function () {
      if (global.innerWidth > mobileBreakpoint && navLinks && navLinks.classList.contains('open')) {
        closeMobileMenu(false);
      }
      syncDrawerInertState();
    });

    var prefersReducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        var targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        var targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        var navHeight = navbar.offsetHeight || 76;
        var destinationY = targetEl.getBoundingClientRect().top + global.scrollY - navHeight - 8;

        global.scrollTo({
          top: Math.max(0, destinationY),
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', function () {
        global.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    }

    global.addEventListener('scroll', function () {
      var immediateScrollY = global.scrollY || global.pageYOffset || 0;
      navbar.classList.toggle('scrolled', immediateScrollY > 48);
      if (!scrollTicking) {
        global.requestAnimationFrame(updateScrollState);
        scrollTicking = true;
      }
    }, { passive: true });

    syncDrawerInertState();
    updateScrollState();
  };
})(window);
