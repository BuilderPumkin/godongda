/**
 * HeritageTopicApp — Khởi tạo 4 trang chuyên đề:
 * - Gắn ảnh từ HERITAGE_MEDIA_CONFIG.images (có fallback SVG khi ảnh ngoài lỗi)
 * - Hiệu ứng B2 (GSAP mask-reveal, scroll-parallax, svg-draw-line, scroll-reveal, spotlight-follow)
 * - Endnote C2 (cuộn mượt + highlight mục chú giải + nhảy ngược ↩)
 * - Lightbox phóng to ảnh + QR góc có Modal phóng to để quét
 */
(function (global) {
  'use strict';

  const reducedMotionQuery = global.matchMedia('(prefers-reduced-motion: reduce)');

  function isReducedMotion() {
    return false;
  }

  function hasGsap() {
    return typeof global.gsap !== 'undefined';
  }

  function hasScrollTrigger() {
    return hasGsap() && typeof global.ScrollTrigger !== 'undefined';
  }

  function createFallbackSvgDataUri(label) {
    const safe = String(label || 'Tư liệu Gò Đống Đa').replace(/[<>&"']/g, '');
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#1A1A19"/><stop offset="100%" stop-color="#252420"/>' +
      '</linearGradient></defs>' +
      '<rect width="1200" height="675" fill="url(#g)"/>' +
      '<rect x="28" y="28" width="1144" height="619" fill="none" stroke="#CFA76E" stroke-opacity="0.3" stroke-width="2"/>' +
      '<text x="600" y="330" text-anchor="middle" fill="#CFA76E" font-family="Georgia,serif" font-size="30">' +
      safe +
      '</text>' +
      '<text x="600" y="374" text-anchor="middle" fill="#948E84" font-family="sans-serif" font-size="18">' +
      'Di tích Quốc gia Đặc biệt Gò Đống Đa' +
      '</text></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function hydrateSlotImages() {
    const config = global.HERITAGE_MEDIA_CONFIG;
    const imageMap = (config && config.images) || {};
    const figures = document.querySelectorAll('[data-img-slot]');

    figures.forEach(function (fig) {
      const slot = fig.getAttribute('data-img-slot');
      const img = fig.querySelector('img');
      const cap = fig.querySelector('figcaption');
      const meta = imageMap[slot];

      if (img) {
        const isLead = fig.classList.contains('article-figure--lead');
        img.decoding = 'async';
        img.loading = isLead ? 'eager' : 'lazy';
        if (isLead && 'fetchPriority' in img) {
          img.fetchPriority = 'high';
        }
        if (meta && meta.url) {
          img.src = meta.url;
        }
        if (meta && meta.alt) {
          img.alt = meta.alt;
        }
        img.addEventListener('error', function onErr() {
          img.removeEventListener('error', onErr);
          img.src = createFallbackSvgDataUri((meta && meta.caption) || img.alt);
        });
      }

      if (cap && meta && meta.caption && !cap.textContent.trim()) {
        cap.textContent = meta.caption;
      }
    });
  }

  function initAnimationsB2() {
    if (global.HeritageMotion) {
      global.HeritageMotion.initScrollProgress();
      global.HeritageMotion.bindSpotlights(document);
    }

    if (isReducedMotion() || !hasGsap()) return;

    if (hasScrollTrigger()) {
      global.gsap.registerPlugin(global.ScrollTrigger);
    }

    const tl = global.gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.62 }
    });

    const eyebrow = document.querySelector('.article-hero__kicker');
    const title = document.querySelector('.article-hero__title');
    const lead = document.querySelector('.article-hero__lead');
    const kpis = document.querySelectorAll('.kpi-card');
    const leadFigure = document.querySelector('.article-figure--lead');

    if (eyebrow) tl.from(eyebrow, { y: 10, opacity: 0, duration: 0.4 });
    if (title) {
      tl.from(
        title,
        {
          clipPath: 'inset(0 0 100% 0)',
          y: 16,
          opacity: 0,
          duration: 0.72,
          clearProps: 'clipPath'
        },
        '-=0.18'
      );
    }
    if (lead) tl.from(lead, { y: 12, opacity: 0, duration: 0.48 }, '-=0.38');
    if (kpis.length) {
      tl.from(
        kpis,
        { y: 12, opacity: 0, duration: 0.44, stagger: 0.06, clearProps: 'transform,opacity' },
        '-=0.32'
      );
    }
    if (leadFigure) {
      tl.from(leadFigure, { opacity: 0, duration: 0.48, clearProps: 'opacity' }, '-=0.28');
    }

    if (!hasScrollTrigger()) return;

    // Parallax nhẹ trên ảnh mở đầu (không đè lên timeline entrance)
    const leadImg = document.querySelector('.article-figure--lead img');
    if (leadFigure && leadImg) {
      global.gsap.fromTo(
        leadImg,
        { yPercent: -3 },
        {
          yPercent: 5,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: leadFigure,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    }

    // SVG Draw Path cho từng đường ngăn cách mục lớn
    document.querySelectorAll('.svg-divider path').forEach(function (pathEl) {
      if (typeof pathEl.getTotalLength !== 'function') return;
      const len = Math.ceil(pathEl.getTotalLength());
      pathEl.style.strokeDasharray = String(len);
      pathEl.style.strokeDashoffset = String(len);
      global.gsap.to(pathEl, {
        strokeDashoffset: 0,
        duration: 0.9,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: pathEl,
          start: 'top 90%',
          once: true
        }
      });
    });

    // Scroll reveal nhẹ cho ảnh nằm ngoài trục timeline (ảnh trong timeline dùng .spine-media)
    global.gsap.utils
      .toArray('.article-figure:not(.article-figure--lead)')
      .forEach(function (el) {
        if (el.closest('.spine-media')) return;
        global.gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.52,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });
  }

  /* ---------- 1.5-Line Scroll Reveal (Fade In Up / Scroll Back Fade Out Down) ---------- */
  let lineRevealState = {
    blocks: [],
    lines: [],
    rafId: null,
    resizeTimer: null
  };

  function wrapHeadingTextForLines(h2) {
    if (h2.querySelector('.lr-h2-text')) return h2.querySelector('.lr-h2-text');
    const secNum = h2.querySelector('.sec-num');
    const span = document.createElement('span');
    span.className = 'lr-h2-text';
    const toMove = [];
    h2.childNodes.forEach(function (child) {
      if (child !== secNum) {
        toMove.push(child);
      }
    });
    toMove.forEach(function (node) {
      span.appendChild(node);
    });
    h2.appendChild(span);
    return span;
  }

  function tokenizeContainer(container) {
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (!node.nodeValue || !node.nodeValue.trim()) {
            return NodeFilter.FILTER_REJECT;
          }
          const parent = node.parentElement;
          if (!parent || parent.closest('.sec-num, .en-ref, .lr-w')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) {
      textNodes.push(current);
    }

    textNodes.forEach(function (tNode) {
      const parts = tNode.nodeValue.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement('span');
          span.className = 'lr-w';
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      tNode.parentNode.replaceChild(frag, tNode);
    });

    // Giữ số mũ Endnote dính liền với từ ngay trước nó để không bị rớt xuống đầu dòng
    container.querySelectorAll('.en-ref').forEach(function (ref) {
      if (ref.parentElement && ref.parentElement.classList.contains('lr-unit')) return;
      const prev = ref.previousSibling;
      if (prev && prev.nodeType === 1 && prev.classList.contains('lr-w')) {
        const unit = document.createElement('span');
        unit.className = 'lr-unit';
        ref.parentNode.insertBefore(unit, prev);
        unit.appendChild(prev);
        unit.appendChild(ref);
        ref.classList.add('lr-w');
      } else {
        ref.classList.add('lr-w');
      }
    });
  }

  function measureAllLines() {
    const lines = [];

    lineRevealState.blocks.forEach(function (block) {
      const tokens = Array.from(block.querySelectorAll('.lr-w'));
      if (!tokens.length) return;

      // Xóa tạm transform để đo đúng tọa độ dòng gốc khi resize / fonts ready
      tokens.forEach(function (tok) {
        tok.style.transform = '';
      });

      const cs = global.getComputedStyle(block);
      const fontSize = parseFloat(cs.fontSize) || 16;
      const parsedLh = parseFloat(cs.lineHeight);
      const lineHeight = Number.isFinite(parsedLh) ? parsedLh : fontSize * 1.65;
      const zoneHeight = lineHeight * 2.5;
      const travelY = Math.max(12, Math.round(lineHeight * 0.56));

      let currentGroup = null;
      tokens.forEach(function (tok) {
        const top = tok.offsetTop;
        if (!currentGroup || Math.abs(top - currentGroup.offsetTop) > lineHeight * 0.45) {
          currentGroup = {
            offsetTop: top,
            anchor: tok,
            tokens: [tok],
            zoneHeight: zoneHeight,
            travelY: travelY,
            currentY: 0,
            lastP: -1
          };
          lines.push(currentGroup);
        } else {
          currentGroup.tokens.push(tok);
        }
      });
    });

    lineRevealState.lines = lines;
  }

  function updateLinesOnScroll() {
    lineRevealState.rafId = null;
    const vh = global.innerHeight || document.documentElement.clientHeight;
    if (!vh) return;

    const lines = lineRevealState.lines;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const baseTop = line.anchor.getBoundingClientRect().top - line.currentY;
      if (baseTop > vh + 140 && line.lastP === 0) {
        continue;
      }
      if (baseTop < -line.zoneHeight - 140 && line.lastP === 1) {
        continue;
      }
      const raw = (vh - baseTop) / line.zoneHeight;
      const clamped = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
      const eased = clamped * clamped * (3 - 2 * clamped);

      if (Math.abs(eased - line.lastP) <= 0.002) {
        continue;
      }

      line.lastP = eased;
      const dy = (1 - eased) * line.travelY;
      line.currentY = dy;

      const opacityStr = eased >= 0.999 ? '1' : eased <= 0.001 ? '0' : eased.toFixed(3);
      const transformStr = dy <= 0.05 ? '' : 'translate3d(0,' + dy.toFixed(2) + 'px,0)';

      const toks = line.tokens;
      for (let j = 0; j < toks.length; j++) {
        toks[j].style.opacity = opacityStr;
        toks[j].style.transform = transformStr;
      }
    }
  }

  function scheduleLineUpdate() {
    if (lineRevealState.rafId !== null) return;
    lineRevealState.rafId = global.requestAnimationFrame(updateLinesOnScroll);
  }

  function initLineScrollReveal() {
    if (isReducedMotion()) return;

    const rawBlocks = document.querySelectorAll(
      '.article-section h2, .article-section h3, .article-section p, .editorial-quote p, .editorial-quote cite'
    );
    if (!rawBlocks.length) return;

    const containers = [];
    rawBlocks.forEach(function (el) {
      const target = el.tagName === 'H2' ? wrapHeadingTextForLines(el) : el;
      tokenizeContainer(target);
      containers.push(target);
    });

    lineRevealState.blocks = containers;
    measureAllLines();
    updateLinesOnScroll();

    global.addEventListener('scroll', scheduleLineUpdate, { passive: true });
    global.addEventListener('resize', function () {
      global.clearTimeout(lineRevealState.resizeTimer);
      lineRevealState.resizeTimer = global.setTimeout(function () {
        measureAllLines();
        updateLinesOnScroll();
      }, 150);
    }, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measureAllLines();
        updateLinesOnScroll();
      });
    }
  }

  /* ---------- Curved Timeline Layout (L1: Gentle S-Curve Spine + Scroll Scrub) ---------- */
  function initCurvedTimelineL1() {
    const articleRoot = document.querySelector('[data-narration-root]');
    if (!articleRoot) return;

    const sections = Array.from(articleRoot.querySelectorAll('.article-section'));
    if (!sections.length) return;

    // Gỡ .svg-divider cũ vì trục cong SVG & nhánh nối thay thế vai trò phân chặng
    articleRoot.querySelectorAll('.svg-divider').forEach(function (div) {
      div.remove();
    });

    const timeline = document.createElement('div');
    timeline.className = 'spine-timeline';
    sections[0].parentNode.insertBefore(timeline, sections[0]);

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'spine-svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(svgNS, 'defs');
    const grad = document.createElementNS(svgNS, 'linearGradient');
    grad.setAttribute('id', 'spine-grad');
    grad.setAttribute('x1', '0');
    grad.setAttribute('y1', '0');
    grad.setAttribute('x2', '0');
    grad.setAttribute('y2', '1');
    const s1 = document.createElementNS(svgNS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#C85A4A');
    const s2 = document.createElementNS(svgNS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#CFA76E');
    grad.append(s1, s2);
    defs.appendChild(grad);

    const bgPath = document.createElementNS(svgNS, 'path');
    bgPath.setAttribute('class', 'spine-path--bg');
    const activePath = document.createElementNS(svgNS, 'path');
    activePath.setAttribute('class', 'spine-path--active');
    svg.append(defs, bgPath, activePath);
    timeline.appendChild(svg);

    const stepRefs = [];

    sections.forEach(function (sec, idx) {
      const step = document.createElement('div');
      step.className = 'spine-step ' + (idx % 2 === 0 ? 'spine-step--left' : 'spine-step--right');
      step.dataset.stepIndex = String(idx + 1);

      const nodeCol = document.createElement('div');
      nodeCol.className = 'spine-node-col';
      const node = document.createElement('span');
      node.className = 'spine-node';
      const numText = (sec.querySelector('.sec-num') && sec.querySelector('.sec-num').textContent.trim()) || ('0' + (idx + 1));
      node.textContent = numText;
      nodeCol.appendChild(node);

      const cardCol = document.createElement('div');
      cardCol.className = 'spine-card-col';
      const card = document.createElement('div');
      card.className = 'spine-card spot';
      const branch = document.createElement('span');
      branch.className = 'spine-branch';
      branch.setAttribute('aria-hidden', 'true');
      card.appendChild(branch);

      // Chuyển ảnh/lưới ảnh sang cột đối diện; nếu chặng chưa có ảnh, tự lấy ảnh từ stepMedia
      const oppCol = document.createElement('div');
      oppCol.className = 'spine-opp-col';
      const mediaBlocks = Array.from(sec.querySelectorAll(':scope > .figure-grid, :scope > .article-figure'));
      const topicId = document.body.dataset.topicId || '';
      const stepMediaCfg = global.HERITAGE_MEDIA_CONFIG &&
        global.HERITAGE_MEDIA_CONFIG.stepMedia &&
        global.HERITAGE_MEDIA_CONFIG.stepMedia[topicId];
      const fallbackStepImg = stepMediaCfg && stepMediaCfg['step-' + (idx + 1)];

      if (mediaBlocks.length) {
        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'spine-media';
        mediaBlocks.forEach(function (mb) {
          mediaWrap.appendChild(mb);
        });
        oppCol.appendChild(mediaWrap);
      } else if (fallbackStepImg && fallbackStepImg.url) {
        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'spine-media';
        const fig = document.createElement('figure');
        fig.className = 'article-figure';
        fig.setAttribute('data-lightbox', '');
        const frame = document.createElement('div');
        frame.className = 'article-figure__frame';
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = fallbackStepImg.url;
        img.alt = fallbackStepImg.alt || '';
        img.addEventListener('error', function onStepErr() {
          img.removeEventListener('error', onStepErr);
          img.src = createFallbackSvgDataUri(fallbackStepImg.caption || img.alt);
        });
        const cap = document.createElement('figcaption');
        cap.textContent = fallbackStepImg.caption || '';
        frame.appendChild(img);
        fig.append(frame, cap);
        mediaWrap.appendChild(fig);
        oppCol.appendChild(mediaWrap);
      } else {
        const emblem = document.createElement('div');
        emblem.className = 'spine-emblem';
        emblem.setAttribute('aria-hidden', 'true');
        const eNum = document.createElement('span');
        eNum.className = 'spine-emblem__num';
        eNum.textContent = numText;
        const h2 = sec.querySelector('h2');
        const eLabel = document.createElement('span');
        eLabel.className = 'spine-emblem__label';
        const cloneH2 = h2 ? h2.cloneNode(true) : null;
        if (cloneH2) {
          const sn = cloneH2.querySelector('.sec-num');
          if (sn) sn.remove();
          eLabel.textContent = cloneH2.textContent.trim();
        }
        emblem.append(eNum, eLabel);
        oppCol.appendChild(emblem);
      }

      card.appendChild(sec);
      cardCol.appendChild(card);
      step.append(cardCol, nodeCol, oppCol);
      timeline.appendChild(step);
      stepRefs.push({ step: step, node: node });
    });

    let totalLen = 0;

    function layoutCurvedSpinePath() {
      const tlRect = timeline.getBoundingClientRect();
      if (!tlRect.width || !tlRect.height) return;

      svg.setAttribute('viewBox', '0 0 ' + tlRect.width.toFixed(1) + ' ' + tlRect.height.toFixed(1));

      const pts = stepRefs.map(function (ref) {
        const r = ref.node.getBoundingClientRect();
        return {
          x: r.left - tlRect.left + r.width / 2,
          y: r.top - tlRect.top + r.height / 2
        };
      });
      if (!pts.length) return;

      const isDesktop = global.innerWidth >= 900;
      const amp = isDesktop ? 26 : 6;
      const startX = pts[0].x;
      const startY = Math.max(0, pts[0].y - 38);

      let d = 'M ' + startX.toFixed(1) + ' ' + startY.toFixed(1);
      d += ' L ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);

      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midY = (p0.y + p1.y) / 2;
        const dir = i % 2 === 0 ? -1 : 1;
        const c1x = p0.x + dir * amp;
        const c2x = p1.x + dir * amp;
        d += ' C ' + c1x.toFixed(1) + ' ' + ((p0.y + midY) / 2).toFixed(1) + ', ' +
             c2x.toFixed(1) + ' ' + ((midY + p1.y) / 2).toFixed(1) + ', ' +
             p1.x.toFixed(1) + ' ' + p1.y.toFixed(1);
      }

      const last = pts[pts.length - 1];
      const endY = Math.min(tlRect.height - 4, last.y + 72);
      d += ' Q ' + (last.x + (pts.length % 2 === 0 ? -amp * 0.5 : amp * 0.5)).toFixed(1) + ' ' + ((last.y + endY) / 2).toFixed(1) + ', ' + last.x.toFixed(1) + ' ' + endY.toFixed(1);

      bgPath.setAttribute('d', d);
      activePath.setAttribute('d', d);

      if (typeof activePath.getTotalLength === 'function') {
        totalLen = activePath.getTotalLength();
        activePath.style.strokeDasharray = String(totalLen.toFixed(1));
      }
    }

    function updateSpineOnScroll() {
      const tlRect = timeline.getBoundingClientRect();
      if (!tlRect.height) return;

      const vh = global.innerHeight || document.documentElement.clientHeight;
      const triggerY = vh * 0.68;
      const rawProgress = (triggerY - tlRect.top) / tlRect.height;
      const progress = rawProgress <= 0 ? 0 : rawProgress >= 1 ? 1 : rawProgress;

      if (totalLen > 0) {
        activePath.style.strokeDashoffset = (totalLen * (1 - progress)).toFixed(1);
      }

      stepRefs.forEach(function (ref, idx) {
        const nRect = ref.node.getBoundingClientRect();
        const reached = nRect.top + nRect.height / 2 <= triggerY + 18 || (idx === 0 && tlRect.top < vh * 0.9);
        ref.node.classList.toggle('is-active', reached);
        ref.step.classList.toggle('is-reached', reached);
      });
    }

    layoutCurvedSpinePath();
    updateSpineOnScroll();

    global.addEventListener('scroll', updateSpineOnScroll, { passive: true });
    let spineResizeTimer = null;
    global.addEventListener('resize', function () {
      global.clearTimeout(spineResizeTimer);
      spineResizeTimer = global.setTimeout(function () {
        layoutCurvedSpinePath();
        updateSpineOnScroll();
      }, 150);
    }, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        layoutCurvedSpinePath();
        updateSpineOnScroll();
      });
    }

    timeline.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('load', function () {
        layoutCurvedSpinePath();
        updateSpineOnScroll();
      });
    });
  }

  function highlightTarget(target) {
    if (!target) return;
    target.classList.remove('is-highlighted');
    // Force reflow để chạy lại animation nếu bấm nhiều lần
    void target.offsetWidth;
    target.classList.add('is-highlighted');
    global.setTimeout(function () {
      target.classList.remove('is-highlighted');
    }, 1700);
  }

  function revealAllUpTo(target) {
    if (!target || isReducedMotion() || !hasGsap()) return;
    const targetTop = target.getBoundingClientRect().top + global.scrollY;
    const revealEls = document.querySelectorAll('.article-figure:not(.article-figure--lead)');

    revealEls.forEach(function (el) {
      const elTop = el.getBoundingClientRect().top + global.scrollY;
      if (elTop <= targetTop + 300) {
        global.gsap.killTweensOf(el);
        global.gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform,opacity' });
      }
    });

    document.querySelectorAll('.svg-divider path').forEach(function (pathEl) {
      const pTop = pathEl.getBoundingClientRect().top + global.scrollY;
      if (pTop <= targetTop + 300) {
        global.gsap.killTweensOf(pathEl);
        pathEl.style.strokeDashoffset = '0';
      }
    });
  }

  function initEndnotesC2() {
    const links = document.querySelectorAll('.en-ref, .en-back');
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href') || '';
        if (!href.startsWith('#')) return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();
        revealAllUpTo(target);
        target.scrollIntoView({
          behavior: isReducedMotion() ? 'auto' : 'smooth',
          block: 'center'
        });
        global.setTimeout(updateLinesOnScroll, 380);
        highlightTarget(target);
        if (typeof target.focus === 'function') {
          if (!target.hasAttribute('tabindex')) {
            target.setAttribute('tabindex', '-1');
          }
          target.focus({ preventScroll: true });
        }
      });
    });
  }

  function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const imgEl = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const capEl = document.getElementById('lightbox-caption');
    const counterEl = document.getElementById('lightbox-counter');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    const triggers = Array.from(document.querySelectorAll('.article-figure[data-lightbox]'));
    if (!triggers.length) return;

    const items = triggers.map(function (fig) {
      const image = fig.querySelector('img');
      const caption = fig.querySelector('figcaption');
      return {
        trigger: fig,
        img: image,
        caption: caption ? caption.textContent.trim() : (image ? image.alt : '')
      };
    });

    let currentIdx = 0;
    let lastFocus = null;

    function render() {
      const item = items[currentIdx];
      if (!item || !item.img) return;
      imgEl.src = item.img.currentSrc || item.img.src;
      imgEl.alt = item.img.alt || '';
      if (titleEl) titleEl.textContent = document.title.split('—')[0].trim();
      if (capEl) capEl.textContent = item.caption;
      if (counterEl) counterEl.textContent = (currentIdx + 1) + ' / ' + items.length;
      if (prevBtn) prevBtn.disabled = items.length <= 1;
      if (nextBtn) nextBtn.disabled = items.length <= 1;
    }

    function openAt(idx) {
      currentIdx = idx;
      lastFocus = document.activeElement;
      render();
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (lightbox.getAttribute('aria-hidden') === 'true') return;
      lightbox.setAttribute('aria-hidden', 'true');
      imgEl.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    function step(delta) {
      if (items.length <= 1) return;
      currentIdx = (currentIdx + delta + items.length) % items.length;
      render();
    }

    triggers.forEach(function (fig, idx) {
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', 'Phóng to ảnh tư liệu');
      fig.addEventListener('click', function () {
        openAt(idx);
      });
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAt(idx);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.getAttribute('aria-hidden') === 'true') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      }
    });
  }

  function initCornerQr() {
    const qrBtn = document.getElementById('corner-qr-btn');
    const qrBox = document.getElementById('corner-qr-box');
    const qrModal = document.getElementById('qr-modal');
    const qrModalBox = document.getElementById('qr-modal-box');
    const qrModalClose = document.getElementById('qr-modal-close');
    const qrModalUrl = document.getElementById('qr-modal-url');

    if (!global.HeritageQR) return;

    const topicId = document.body.dataset.topicId || '';
    const topics = (global.HERITAGE_MEDIA_CONFIG && global.HERITAGE_MEDIA_CONFIG.topics) || [];
    const currentTopic = topics.find(function (t) { return t.id === topicId; });
    const targetUrl = currentTopic
      ? global.HeritageQR.resolveTopicUrl(currentTopic.href)
      : global.location.href;

    if (qrBox) {
      global.HeritageQR.renderTo(qrBox, targetUrl, { size: 72 });
    }
    if (qrModalUrl) {
      qrModalUrl.textContent = targetUrl;
    }

    if (!qrBtn || !qrModal) return;

    let lastFocus = null;
    let modalQrRendered = false;

    function openQrModal() {
      if (!modalQrRendered && qrModalBox) {
        modalQrRendered = global.HeritageQR.renderTo(qrModalBox, targetUrl, { size: 220 });
      }
      lastFocus = document.activeElement;
      qrModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (qrModalClose) qrModalClose.focus();
    }

    function closeQrModal() {
      if (qrModal.getAttribute('aria-hidden') === 'true') return;
      qrModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    qrBtn.addEventListener('click', openQrModal);
    if (qrModalClose) qrModalClose.addEventListener('click', closeQrModal);
    qrModal.addEventListener('click', function (e) {
      if (e.target === qrModal) closeQrModal();
    });
    document.addEventListener('keydown', function (e) {
      if (qrModal.getAttribute('aria-hidden') === 'false' && e.key === 'Escape') {
        e.preventDefault();
        closeQrModal();
      }
    });
  }

  function init() {
    hydrateSlotImages();
    initCurvedTimelineL1();
    initLineScrollReveal();
    initEndnotesC2();
    initLightbox();
    initCornerQr();
    initAnimationsB2();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
