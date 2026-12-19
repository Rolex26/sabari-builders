/* ==========================================================================
   SABARI BUILDERS — Enterprise Damped 3D & Scroll-Driven Motion Engine
   Handles: Damped Scroll Lerp, Multi-Plane Hero 3D Depth, Inner Image
            Scrub Parallax, Column Depth Offsets, 3D Tilt & Spotlight,
            Isometric Building Assembly Sync, Masked Lines & Counters
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  /**
   * Smoothly interpolates numeric ranges (used by Cost Estimator & Counters).
   */
  SabariSite.animateRange = function (fromMin, toMin, fromMax, toMax, durationMs, onFrame, cancelRef) {
    if (cancelRef) {
      if (cancelRef.id) {
        global.cancelAnimationFrame(cancelRef.id);
        cancelRef.id = null;
      }
      if (cancelRef.timerId) {
        global.clearTimeout(cancelRef.timerId);
        cancelRef.timerId = null;
      }
    }

    if (prefersReducedMotion() || durationMs <= 0) {
      onFrame(toMin, toMax);
      return;
    }

    var startTime = performance.now ? performance.now() : Date.now();
    var completed = false;

    function finish() {
      if (completed) return;
      completed = true;
      onFrame(toMin, toMax);
      if (cancelRef) {
        cancelRef.id = null;
        cancelRef.timerId = null;
      }
    }

    function step() {
      if (completed) return;
      var now = performance.now ? performance.now() : Date.now();
      var progress = Math.min((now - startTime) / durationMs, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var curMin = fromMin + (toMin - fromMin) * eased;
      var curMax = fromMax + (toMax - fromMax) * eased;
      onFrame(curMin, curMax);

      if (progress < 1) {
        var nextId = global.requestAnimationFrame(step);
        if (cancelRef) cancelRef.id = nextId;
      } else {
        finish();
      }
    }

    var id = global.requestAnimationFrame(step);
    var timerId = global.setTimeout(finish, durationMs + 40);
    if (cancelRef) {
      cancelRef.id = id;
      cancelRef.timerId = timerId;
    }
  };

  SabariSite.initMotion = function () {
    var reduced = prefersReducedMotion();
    var finePointer = Boolean(global.matchMedia && global.matchMedia('(pointer: fine)').matches);

    var hero = document.querySelector('.hero');
    var heroMedia = document.querySelector('.hero__media');
    var heroGrid = document.getElementById('heroBlueprintGrid');
    var heroMain = document.querySelector('.hero__main');
    var navProgress = document.getElementById('navProgress');

    // 1. Trigger hero masked line & rule choreography immediately after paint
    if (hero) {
      global.requestAnimationFrame(function () {
        hero.classList.add('is-ready');
      });
    }

    // 2. Scroll-triggered masked lines, drafting rules, curtains & rises
    var revealTargets = Array.prototype.slice.call(document.querySelectorAll('.line-mask, .draw-rule, .curtain-frame, .reveal-up'));
    var pendingReveals = [];

    function checkVisibleReveals(vh) {
      if (!pendingReveals.length) return;
      var remaining = [];
      for (var r = 0; r < pendingReveals.length; r++) {
        var el = pendingReveals[r];
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > -40) {
          el.classList.add('is-visible');
        } else {
          remaining.push(el);
        }
      }
      pendingReveals = remaining;
    }

    if (revealTargets.length) {
      if (reduced || !('IntersectionObserver' in global)) {
        revealTargets.forEach(function (el) {
          el.classList.add('is-visible');
        });
      } else {
        revealTargets.forEach(function (el) {
          if (el.closest('.hero')) {
            el.classList.add('is-visible');
          } else {
            pendingReveals.push(el);
          }
        });

        var revealObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
                pendingReveals = pendingReveals.filter(function (n) { return n !== entry.target; });
              }
            });
          },
          {
            threshold: 0.05,
            rootMargin: '0px 0px -16px 0px'
          }
        );

        pendingReveals.forEach(function (el) {
          revealObserver.observe(el);
        });
      }
    }

    // 3. Number counter animations
    var countElements = document.querySelectorAll('[data-count-target]');
    if (countElements.length && !reduced && 'IntersectionObserver' in global) {
      var countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            var target = parseInt(el.getAttribute('data-count-target'), 10);
            var suffix = el.getAttribute('data-count-suffix') || '';
            if (!isNaN(target)) {
              SabariSite.animateRange(0, target, 0, target, 950, function (val) {
                el.textContent = Math.round(val) + suffix;
              });
            }
            countObserver.unobserve(el);
          });
        },
        { threshold: 0.35 }
      );

      countElements.forEach(function (el) {
        countObserver.observe(el);
      });
    }

    // 4. Scroll-synced Roadmap Ring + 3D Isometric Building Assembly
    var stages = Array.prototype.slice.call(document.querySelectorAll('.stage-item[data-stage]'));
    var roadmapSticky = document.getElementById('roadmapSticky');
    var roadmapRing = document.getElementById('roadmapRing');
    var roadmapCode = document.getElementById('roadmapCode');
    var roadmapName = document.getElementById('roadmapName');
    var roadmapTiming = document.getElementById('roadmapTiming');
    var ringCircumference = 188.5;
    var lastStageIndex = -1;

    function syncRoadmapToViewport(vh) {
      if (!stages.length) return;
      var viewportAnchor = vh * 0.44;
      var activeStage = stages[0];
      var bestDistance = Infinity;

      for (var i = 0; i < stages.length; i++) {
        var rect = stages[i].getBoundingClientRect();
        var center = rect.top + rect.height * 0.5;
        var dist = Math.abs(center - viewportAnchor);
        if (dist < bestDistance) {
          bestDistance = dist;
          activeStage = stages[i];
        }
      }

      var stageIndex = parseInt(activeStage.getAttribute('data-stage'), 10) || 1;
      if (stageIndex === lastStageIndex) return;
      lastStageIndex = stageIndex;

      var stageName = activeStage.getAttribute('data-stage-name') || '';
      var stageTiming = activeStage.getAttribute('data-stage-timing') || '';

      stages.forEach(function (stage) {
        stage.classList.toggle('is-active', stage === activeStage);
      });

      if (roadmapSticky) {
        roadmapSticky.setAttribute('data-active-stage', String(stageIndex));
      }
      if (roadmapCode) roadmapCode.textContent = 'STAGE 0' + stageIndex + ' / 06';
      if (roadmapName && stageName) roadmapName.textContent = stageName;
      if (roadmapTiming && stageTiming) roadmapTiming.textContent = stageTiming;
      if (roadmapRing) {
        var dashOffset = ringCircumference * (1 - stageIndex / stages.length);
        roadmapRing.style.strokeDashoffset = dashOffset.toFixed(1);
      }
    }

    // 5. Damped 3D Parallax & Interactive Tilt Engine (0% CPU when settled)
    var scroll3dNodes = Array.prototype.slice.call(document.querySelectorAll('[data-scroll-3d]'));
    var parallaxImgs = Array.prototype.slice.call(document.querySelectorAll('[data-parallax-img]'));
    var floatNodes = Array.prototype.slice.call(document.querySelectorAll('[data-depth-float]'));
    var colNodes = Array.prototype.slice.call(document.querySelectorAll('[data-parallax-col]'));
    var tiltNodes = Array.prototype.slice.call(document.querySelectorAll('[data-tilt-3d]'));

    var targetScrollY = global.scrollY || global.pageYOffset || 0;
    var currentScrollY = targetScrollY;
    var heroMouseTargetX = 0;
    var heroMouseTargetY = 0;
    var heroMouseCurX = 0;
    var heroMouseCurY = 0;

    var tiltStates = tiltNodes.map(function (el) {
      return { el: el, tx: 0, ty: 0, cx: 0, cy: 0 };
    });

    var rafId = null;

    function runPhysicsFrame() {
      rafId = null;
      var vh = global.innerHeight || 900;
      var vw = global.innerWidth || 1440;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - vh);

      // Smoothly damp scroll and hero pointer motion
      var scrollDiff = targetScrollY - currentScrollY;
      currentScrollY = Math.abs(scrollDiff) < 0.15 ? targetScrollY : lerp(currentScrollY, targetScrollY, 0.14);

      heroMouseCurX = Math.abs(heroMouseTargetX - heroMouseCurX) < 0.05 ? heroMouseTargetX : lerp(heroMouseCurX, heroMouseTargetX, 0.1);
      heroMouseCurY = Math.abs(heroMouseTargetY - heroMouseCurY) < 0.05 ? heroMouseTargetY : lerp(heroMouseCurY, heroMouseTargetY, 0.1);

      var needsAnotherFrame =
        Math.abs(targetScrollY - currentScrollY) > 0.15 ||
        Math.abs(heroMouseTargetX - heroMouseCurX) > 0.05 ||
        Math.abs(heroMouseTargetY - heroMouseCurY) > 0.05;

      // Batch DOM Reads FIRST
      var scroll3dRects = !reduced ? scroll3dNodes.map(function (el) { return el.getBoundingClientRect(); }) : [];
      var imgRects = !reduced ? parallaxImgs.map(function (el) { return el.getBoundingClientRect(); }) : [];
      var floatRects = !reduced ? floatNodes.map(function (el) { return el.getBoundingClientRect(); }) : [];
      var colRects = !reduced && vw > 1080 ? colNodes.map(function (el) { return el.getBoundingClientRect(); }) : [];

      // Sync Roadmap stage & viewport reveals cleanly using batched DOM reads
      syncRoadmapToViewport(vh);
      checkVisibleReveals(vh);

      // Batch DOM Writes SECOND
      if (navProgress) {
        var progressRatio = clamp(currentScrollY / docHeight, 0, 1);
        navProgress.style.transform = 'scaleX(' + progressRatio.toFixed(4) + ')';
      }

      if (!reduced) {
        // Multi-Plane Hero 3D Depth
        if (hero && currentScrollY < vh * 1.35) {
          var heroProg = clamp(currentScrollY / vh, 0, 1);
          if (heroMedia) {
            heroMedia.style.setProperty('--hero-parallax', (heroProg * 115).toFixed(1) + 'px');
            heroMedia.style.setProperty('--hero-scale', (1.05 + heroProg * 0.11).toFixed(4));
            heroMedia.style.setProperty('--hero-mx', heroMouseCurX.toFixed(1) + 'px');
            heroMedia.style.setProperty('--hero-my', heroMouseCurY.toFixed(1) + 'px');
          }
          if (heroGrid) {
            heroGrid.style.setProperty('--hero-grid-y', (-heroProg * 54).toFixed(1) + 'px');
            heroGrid.style.setProperty('--hero-mx', heroMouseCurX.toFixed(1) + 'px');
          }
          if (heroMain) {
            heroMain.style.setProperty('--hero-copy-y', (-heroProg * 36).toFixed(1) + 'px');
            heroMain.style.setProperty('--hero-copy-o', (1 - heroProg * 0.78).toFixed(3));
          }
        }

        // Scroll-driven 3D perspective frames
        for (var s = 0; s < scroll3dNodes.length; s++) {
          var sr = scroll3dRects[s];
          if (sr.bottom < -120 || sr.top > vh + 120) continue;
          var centerOffset = ((sr.top + sr.height * 0.5) - vh * 0.55) / (vh * 0.7);
          var clampedOffset = clamp(centerOffset, -1, 1);
          // Positive offset (entering from bottom) -> subtle architectural 3D tilt settling flat to 0
          var entryProgress = clamp(clampedOffset, 0, 1);
          var rx = vw >= 768 ? entryProgress * 7.5 : entryProgress * 3.5;
          var ty = entryProgress * 22;
          var sc = 1 - entryProgress * 0.045;
          var node = scroll3dNodes[s];
          node.style.setProperty('--scroll-rx', rx.toFixed(2) + 'deg');
          node.style.setProperty('--scroll-ty', ty.toFixed(1) + 'px');
          node.style.setProperty('--scroll-sc', sc.toFixed(4));
        }

        // Inner photograph window parallax
        for (var p = 0; p < parallaxImgs.length; p++) {
          var ir = imgRects[p];
          if (ir.bottom < -80 || ir.top > vh + 80) continue;
          var norm = clamp(((ir.top + ir.height * 0.5) / vh) * 2 - 1, -1, 1);
          var imgEl = parallaxImgs[p].querySelector('img');
          if (imgEl) {
            imgEl.style.setProperty('--img-py', (-norm * 22).toFixed(1) + 'px');
          }
        }

        // Floating Z-depth architectural plaque
        for (var f = 0; f < floatNodes.length; f++) {
          var fr = floatRects[f];
          if (fr.bottom < -80 || fr.top > vh + 80) continue;
          var fNorm = clamp(((fr.top + fr.height * 0.5) / vh) * 2 - 1, -1, 1);
          floatNodes[f].style.setProperty('--depth-float-y', (fNorm * 26).toFixed(1) + 'px');
        }

        // Multi-column depth stagger on desktop
        for (var c = 0; c < colNodes.length; c++) {
          if (colNodes[c].classList.contains('is-hidden')) continue;
          var cr = colRects[c];
          if (!cr || cr.bottom < -120 || cr.top > vh + 120) continue;
          var mult = parseFloat(colNodes[c].getAttribute('data-parallax-col')) || 0;
          var cNorm = clamp(((cr.top + cr.height * 0.5) / vh) * 2 - 1, -1, 1);
          colNodes[c].style.setProperty('--col-py', (cNorm * mult * 18).toFixed(1) + 'px');
        }

        // Damped 3D hover tilts
        for (var t = 0; t < tiltStates.length; t++) {
          var st = tiltStates[t];
          var dx = st.tx - st.cx;
          var dy = st.ty - st.cy;
          if (Math.abs(dx) > 0.02 || Math.abs(dy) > 0.02) {
            st.cx = lerp(st.cx, st.tx, 0.14);
            st.cy = lerp(st.cy, st.ty, 0.14);
            st.el.style.setProperty('--tilt-rx', st.cx.toFixed(2) + 'deg');
            st.el.style.setProperty('--tilt-ry', st.cy.toFixed(2) + 'deg');
            needsAnotherFrame = true;
          } else if (st.cx !== st.tx || st.cy !== st.ty) {
            st.cx = st.tx;
            st.cy = st.ty;
            st.el.style.setProperty('--tilt-rx', st.cx.toFixed(2) + 'deg');
            st.el.style.setProperty('--tilt-ry', st.cy.toFixed(2) + 'deg');
          }
        }
      }

      if (needsAnotherFrame) {
        rafId = global.requestAnimationFrame(runPhysicsFrame);
      }
    }

    function schedulePhysics() {
      if (!rafId) {
        rafId = global.requestAnimationFrame(runPhysicsFrame);
      }
    }

    global.addEventListener('scroll', function () {
      targetScrollY = global.scrollY || global.pageYOffset || 0;
      schedulePhysics();
    }, { passive: true });

    global.addEventListener('resize', function () {
      targetScrollY = global.scrollY || global.pageYOffset || 0;
      schedulePhysics();
    }, { passive: true });

    // Interactive Desktop 3D Pointer Tracking (fine pointer + non-reduced-motion only)
    if (finePointer && !reduced) {
      if (hero) {
        hero.addEventListener('mousemove', function (e) {
          var rect = hero.getBoundingClientRect();
          var nx = (e.clientX - rect.left) / rect.width - 0.5;
          var ny = (e.clientY - rect.top) / rect.height - 0.5;
          heroMouseTargetX = -nx * 16;
          heroMouseTargetY = -ny * 12;
          schedulePhysics();
        });
        hero.addEventListener('mouseleave', function () {
          heroMouseTargetX = 0;
          heroMouseTargetY = 0;
          schedulePhysics();
        });
      }

      tiltStates.forEach(function (st) {
        st.el.addEventListener('mousemove', function (e) {
          var rect = st.el.getBoundingClientRect();
          var px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
          var py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
          st.tx = (0.5 - py) * 6.5;
          st.ty = (px - 0.5) * 7.5;
          schedulePhysics();
        });
        st.el.addEventListener('mouseleave', function () {
          st.tx = 0;
          st.ty = 0;
          schedulePhysics();
        });
      });

      document.querySelectorAll('[data-spotlight]').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
          var rect = el.getBoundingClientRect();
          el.style.setProperty('--spot-x', (e.clientX - rect.left).toFixed(0) + 'px');
          el.style.setProperty('--spot-y', (e.clientY - rect.top).toFixed(0) + 'px');
        });
      });

      document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
        btn.addEventListener('mousemove', function (e) {
          var rect = btn.getBoundingClientRect();
          var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
          var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
          btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
        });
        btn.addEventListener('mouseleave', function () {
          btn.style.transform = '';
        });
      });
    }

    // Initial run on load
    runPhysicsFrame();
  };
})(window);
