/**
 * HeritageMotion — Curated Motion.Lab & GSAP Choreography
 * Nguồn tham chiếu kỹ thuật: Motion.Lab (MIT License, xem LICENSE-MOTION-LAB.txt)
 * Tối ưu theo nguyên tắc GPU-only (transform, opacity, clip-path) và tôn trọng prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
  const canHoverQuery = global.matchMedia('(hover: hover) and (pointer: fine)');

  let progressBound = false;
  let refreshTimer = null;
  let activeStageTween = null;

  function isReducedMotion() {
    return reducedMotionQuery.matches;
  }

  function hasGsap() {
    return typeof global.gsap !== 'undefined';
  }

  function hasScrollTrigger() {
    return hasGsap() && typeof global.ScrollTrigger !== 'undefined';
  }

  /**
   * Motion.Lab: scroll-progress (tối ưu GPU bằng transform: scaleX thay vì width)
   */
  function initScrollProgress() {
    if (progressBound) return;
    const bar = document.querySelector('.scroll-progress__bar');
    if (!bar) return;

    progressBound = true;
    let ticking = false;

    function updateBar() {
      ticking = false;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, doc.scrollTop / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    global.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          global.requestAnimationFrame(updateBar);
        }
      },
      { passive: true }
    );

    global.addEventListener('resize', updateBar, { passive: true });
    updateBar();
  }

  /**
   * Motion.Lab: mask-reveal + gsap-timeline + svg-draw-path + scroll-parallax
   */
  function initHeroEntrance() {
    if (isReducedMotion() || !hasGsap()) return;

    if (hasScrollTrigger()) {
      global.gsap.registerPlugin(global.ScrollTrigger);
    }

    const tl = global.gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.72 }
    });

    const eyebrow = document.querySelector('.hero__eyebrow');
    const title = document.querySelector('.hero__title');
    const desc = document.querySelector('.hero__desc');
    const actions = document.querySelector('.hero__actions');
    const stats = document.querySelectorAll('.stat-cell');
    const drawPath = document.querySelector('.svg-draw-line path');

    if (eyebrow) {
      tl.from(eyebrow, { y: 12, opacity: 0, duration: 0.45 });
    }

    if (title) {
      tl.from(
        title,
        {
          clipPath: 'inset(0 0 100% 0)',
          y: 18,
          opacity: 0,
          duration: 0.78,
          clearProps: 'clipPath'
        },
        '-=0.2'
      );
    }

    if (desc) {
      tl.from(desc, { y: 14, opacity: 0, duration: 0.55 }, '-=0.42');
    }

    if (actions) {
      tl.from(actions, { y: 12, opacity: 0, duration: 0.48 }, '-=0.35');
    }

    if (stats.length) {
      tl.from(
        stats,
        {
          y: 14,
          opacity: 0,
          duration: 0.46,
          stagger: 0.06
        },
        '-=0.38'
      );
    }

    if (drawPath && typeof drawPath.getTotalLength === 'function') {
      const length = Math.ceil(drawPath.getTotalLength());
      drawPath.style.strokeDasharray = String(length);
      drawPath.style.strokeDashoffset = String(length);
      tl.to(
        drawPath,
        {
          strokeDashoffset: 0,
          duration: 1.05,
          ease: 'power2.inOut'
        },
        '-=0.5'
      );
    }

    // Motion.Lab: scroll-parallax nhẹ trên ảnh nền Hero
    const heroImage = document.querySelector('.hero__image');
    const heroSection = document.querySelector('.hero');
    if (heroImage && heroSection && hasScrollTrigger()) {
      global.gsap.to(heroImage, {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    }
  }

  /**
   * Motion.Lab: spotlight-follow (ánh sáng đồng cổ dịu nhẹ theo con trỏ)
   */
  function bindSpotlights(root) {
    if (isReducedMotion() || !canHoverQuery.matches) return;
    const scope = root || document;
    const targets = scope.querySelectorAll('.spot');

    targets.forEach(function (el) {
      if (el.dataset.spotBound === 'true') return;
      el.dataset.spotBound = 'true';

      let frameId = null;
      let nextX = 0;
      let nextY = 0;

      el.addEventListener('mousemove', function (e) {
        const rect = el.getBoundingClientRect();
        nextX = e.clientX - rect.left;
        nextY = e.clientY - rect.top;

        if (frameId === null) {
          frameId = global.requestAnimationFrame(function () {
            frameId = null;
            el.style.setProperty('--mx', `${nextX.toFixed(1)}px`);
            el.style.setProperty('--my', `${nextY.toFixed(1)}px`);
          });
        }
      });
    });
  }

  /**
   * Motion.Lab: scroll-reveal cho thẻ tổng quan 7 khu vực
   */
  function initOverviewReveals() {
    if (isReducedMotion() || !hasScrollTrigger()) return;

    const cards = global.gsap.utils.toArray('.zone-card');
    if (!cards.length) return;

    global.gsap.from(cards, {
      y: 18,
      opacity: 0,
      duration: 0.48,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#thu-vien',
        start: 'top 84%',
        once: true
      }
    });
  }

  /**
   * Chuyển cảnh sạch sẽ (220ms) khi đổi hạng mục di tích hoặc đổi ảnh
   */
  function animateStageSwap(element) {
    if (!element || isReducedMotion() || !hasGsap()) return;

    if (activeStageTween) {
      activeStageTween.kill();
    }

    activeStageTween = global.gsap.fromTo(
      element,
      { opacity: 0.28, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      }
    );
  }

  /**
   * Đồng bộ lại ScrollTrigger khi chiều cao khối #kham-pha thay đổi động
   */
  function refreshScrollTriggers() {
    if (!hasScrollTrigger()) return;
    global.clearTimeout(refreshTimer);
    refreshTimer = global.setTimeout(function () {
      global.ScrollTrigger.refresh();
    }, 90);
  }

  global.HeritageMotion = {
    initScrollProgress: initScrollProgress,
    initHeroEntrance: initHeroEntrance,
    bindSpotlights: bindSpotlights,
    initOverviewReveals: initOverviewReveals,
    animateStageSwap: animateStageSwap,
    refreshScrollTriggers: refreshScrollTriggers
  };
})(window);
