/**
 * Ứng dụng Giới thiệu Di tích Quốc gia Đặc biệt Gò Đống Đa
 * Nạp dữ liệu từ ./data/landmarks.json (có fallback window.__HERITAGE_DATA__ khi mở qua file://)
 */
(function () {
  'use strict';

  const state = {
    data: null,
    activeIndex: 0,
    activeImageIndex: 0,
    lightboxLandmarkIndex: 0,
    lightboxImageIndex: 0,
    lastFocusedElement: null
  };

  const dom = {};

  function cacheDom() {
    dom.heroImg = document.getElementById('hero-bg-image');
    dom.heroTitleMain = document.getElementById('hero-title-main');
    dom.heroTitleAccent = document.getElementById('hero-title-accent');
    dom.heroDesc = document.getElementById('hero-description');
    dom.heroStats = document.getElementById('hero-stats');
    dom.tablist = document.getElementById('landmark-tablist');
    dom.stage = document.getElementById('landmark-stage');
    dom.overviewGrid = document.getElementById('overview-grid');
    dom.appStatus = document.getElementById('app-status');
    dom.lightbox = document.getElementById('lightbox');
    dom.lightboxTitle = document.getElementById('lightbox-title');
    dom.lightboxImg = document.getElementById('lightbox-img');
    dom.lightboxCaption = document.getElementById('lightbox-caption');
    dom.lightboxCounter = document.getElementById('lightbox-counter');
    dom.lightboxClose = document.getElementById('lightbox-close');
    dom.lightboxPrev = document.getElementById('lightbox-prev');
    dom.lightboxNext = document.getElementById('lightbox-next');
  }

  async function loadHeritageData() {
    try {
      const response = await fetch('./data/landmarks.json', { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      return await response.json();
    } catch (err) {
      if (window.__HERITAGE_DATA__) {
        return window.__HERITAGE_DATA__;
      }
      throw err;
    }
  }

  function el(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof textContent === 'string') node.textContent = textContent;
    return node;
  }

  function renderHero(site) {
    if (!site) return;

    if (dom.heroImg && site.heroImage) {
      dom.heroImg.src = site.heroImage.url;
      dom.heroImg.alt = site.heroImage.alt;
    }

    if (dom.heroDesc && site.heroDescription) {
      dom.heroDesc.textContent = site.heroDescription;
    }

    if (dom.heroStats && Array.isArray(site.stats)) {
      dom.heroStats.replaceChildren();
      site.stats.forEach(function (stat) {
        const cell = el('div', 'stat-cell');
        const val = el('span', 'stat-cell__value', stat.value);
        const lbl = el('span', 'stat-cell__label', stat.label);
        cell.append(val, lbl);
        dom.heroStats.appendChild(cell);
      });
    }
  }

  function renderTablist(landmarks) {
    if (!dom.tablist) return;
    dom.tablist.replaceChildren();

    landmarks.forEach(function (item, idx) {
      const btn = el('button', 'landmark-tab spot');
      btn.type = 'button';
      btn.role = 'tab';
      btn.id = 'tab-' + item.id;
      btn.dataset.index = String(idx);
      btn.setAttribute('aria-selected', idx === state.activeIndex ? 'true' : 'false');
      btn.setAttribute('aria-controls', 'landmark-stage');
      btn.tabIndex = idx === state.activeIndex ? 0 : -1;

      const order = el('span', 'landmark-tab__order', item.order);
      const meta = el('span', 'landmark-tab__meta');
      const name = el('span', 'landmark-tab__name', item.name);
      const sub = el('span', 'landmark-tab__sub', item.subtitle);

      meta.append(name, sub);
      btn.append(order, meta);

      btn.addEventListener('click', function () {
        selectLandmark(idx, { updateHash: true, scrollIntoTab: true });
      });

      btn.addEventListener('keydown', function (e) {
        handleTabKeydown(e, idx);
      });

      dom.tablist.appendChild(btn);
    });

    if (window.HeritageMotion) {
      window.HeritageMotion.bindSpotlights(dom.tablist);
    }
  }

  function handleTabKeydown(e, currentIdx) {
    const total = state.data.landmarks.length;
    let nextIdx = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (currentIdx + 1) % total;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (currentIdx - 1 + total) % total;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = total - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectLandmark(nextIdx, { updateHash: true, focusTab: true, scrollIntoTab: true });
    }
  }

  function updateTabSelection(options) {
    if (!dom.tablist) return;
    const tabs = dom.tablist.querySelectorAll('.landmark-tab');
    tabs.forEach(function (tab, idx) {
      const isSelected = idx === state.activeIndex;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.tabIndex = isSelected ? 0 : -1;

      if (isSelected) {
        if (options && options.focusTab) {
          tab.focus();
        }
        if (options && options.scrollIntoTab && typeof tab.scrollIntoView === 'function') {
          tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }
    });
  }

  function buildMediaGallery(landmark) {
    const gallery = el('div', 'stage-gallery');
    const images = landmark.images || [];
    const activeImg = images[state.activeImageIndex] || images[0];

    const frame = el('div', 'media-frame img-zoom is-loading');
    const imgEl = el('img', 'media-frame__img');
    imgEl.referrerPolicy = 'no-referrer';
    imgEl.decoding = 'async';

    if (activeImg) {
      imgEl.src = activeImg.url;
      imgEl.alt = activeImg.alt || landmark.name;
    }

    imgEl.addEventListener('load', function () {
      frame.classList.remove('is-loading', 'is-error');
      imgEl.classList.add('is-loaded');
    });

    imgEl.addEventListener('error', function () {
      frame.classList.remove('is-loading');
      frame.classList.add('is-error');
    });

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      frame.classList.remove('is-loading');
      imgEl.classList.add('is-loaded');
    }

    const fallback = el('div', 'media-frame__fallback');
    fallback.append(
      el('strong', '', 'Không thể tải hình ảnh tư liệu'),
      el('span', '', 'Vui lòng kiểm tra kết nối mạng hoặc thử chuyển sang ảnh khác bên dưới.')
    );

    const zoomBtn = el('button', 'media-frame__zoom-btn', 'Phóng to ảnh');
    zoomBtn.type = 'button';
    zoomBtn.setAttribute('aria-label', 'Phóng to ảnh ' + landmark.name);
    zoomBtn.addEventListener('click', function () {
      openLightbox(state.activeIndex, state.activeImageIndex, zoomBtn);
    });

    frame.append(imgEl, fallback, zoomBtn);
    gallery.appendChild(frame);

    const captionBar = el('div', 'media-caption-bar');
    const captionText = el('span', '', activeImg ? activeImg.caption : landmark.subtitle);
    const counterText = el(
      'span',
      '',
      images.length > 1
        ? 'Ảnh ' + (state.activeImageIndex + 1) + ' / ' + images.length
        : 'Tư liệu minh họa'
    );
    captionBar.append(captionText, counterText);
    gallery.appendChild(captionBar);

    if (images.length > 1) {
      const thumbs = el('div', 'media-thumbs');
      thumbs.setAttribute('role', 'group');
      thumbs.setAttribute('aria-label', 'Chọn ảnh của ' + landmark.name);

      images.forEach(function (imgItem, imgIdx) {
        const thumbBtn = el('button', 'thumb-btn');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute('aria-pressed', imgIdx === state.activeImageIndex ? 'true' : 'false');
        thumbBtn.setAttribute('aria-label', 'Xem ảnh ' + (imgIdx + 1) + ': ' + (imgItem.caption || landmark.name));

        const tImg = document.createElement('img');
        tImg.src = imgItem.url;
        tImg.alt = '';
        tImg.loading = 'lazy';
        tImg.referrerPolicy = 'no-referrer';
        thumbBtn.appendChild(tImg);

        thumbBtn.addEventListener('click', function () {
          if (state.activeImageIndex === imgIdx) return;
          state.activeImageIndex = imgIdx;
          const oldGallery = dom.stage.querySelector('.stage-gallery');
          if (oldGallery) {
            const nextGallery = buildMediaGallery(landmark);
            oldGallery.replaceWith(nextGallery);
            if (window.HeritageMotion) {
              window.HeritageMotion.animateStageSwap(nextGallery);
            }
          }
        });

        thumbs.appendChild(thumbBtn);
      });

      gallery.appendChild(thumbs);
    }

    return gallery;
  }

  function renderStage() {
    if (!dom.stage || !state.data) return;
    const landmarks = state.data.landmarks;
    const landmark = landmarks[state.activeIndex];
    if (!landmark) return;

    dom.stage.setAttribute('aria-labelledby', 'tab-' + landmark.id);
    dom.stage.replaceChildren();

    const inner = el('div', 'stage__inner');

    // Top metadata pills
    const topBar = el('div', 'stage__top');
    const badges = el('div', 'stage__badges');
    badges.append(
      el('span', 'pill pill--order', 'Khu vực ' + landmark.order + ' / 0' + landmarks.length),
      el('span', 'pill pill--era', landmark.era),
      el('span', 'pill pill--cat', landmark.category)
    );
    topBar.appendChild(badges);

    const title = el('h3', 'stage__title', landmark.name);
    const subtitle = el('p', 'stage__subtitle', landmark.subtitle);

    inner.append(topBar, title, subtitle);

    // Media gallery
    inner.appendChild(buildMediaGallery(landmark));

    // Structured historical content
    const contentGrid = el('div', 'stage-content');

    // 1. Niên đại
    const datingCard = el('article', 'info-block');
    datingCard.append(
      el('h4', 'info-block__heading', 'Niên đại'),
      el('p', 'info-block__body', landmark.dating)
    );

    // 2. Giá trị lịch sử - văn hóa
    const valueCard = el('article', 'info-block');
    valueCard.append(
      el('h4', 'info-block__heading', 'Giá trị lịch sử – văn hóa'),
      el('p', 'info-block__body', landmark.culturalValue)
    );

    // 3. Đặc trưng kiến trúc / điêu khắc / nghi lễ (full width)
    const archCard = el('article', 'info-block info-block--full');
    archCard.appendChild(el('h4', 'info-block__heading', landmark.architectureTitle));
    const archList = el('ul', 'info-block__list');
    landmark.architecture.forEach(function (line) {
      archList.appendChild(el('li', '', line));
    });
    archCard.appendChild(archList);

    // 4. Thông tin thú vị (full width highlight)
    const factCard = el('article', 'info-block info-block--full info-block--highlight');
    factCard.appendChild(el('h4', 'info-block__heading', 'Thông tin thú vị'));
    if (landmark.interestingFacts.length === 1) {
      factCard.appendChild(el('p', 'info-block__body', landmark.interestingFacts[0]));
    } else {
      const factList = el('ul', 'info-block__list');
      landmark.interestingFacts.forEach(function (fact) {
        factList.appendChild(el('li', '', fact));
      });
      factCard.appendChild(factList);
    }

    contentGrid.append(datingCard, valueCard, archCard, factCard);
    inner.appendChild(contentGrid);

    // Footer Prev / Next controls
    const stageFooter = el('div', 'stage__footer');
    const prevBtn = el('button', 'stage__pager-btn');
    prevBtn.type = 'button';
    if (state.activeIndex > 0) {
      const prevItem = landmarks[state.activeIndex - 1];
      prevBtn.textContent = '← ' + prevItem.order + '. ' + prevItem.name;
      prevBtn.addEventListener('click', function () {
        selectLandmark(state.activeIndex - 1, { updateHash: true, scrollToStage: true, scrollIntoTab: true });
      });
    } else {
      prevBtn.textContent = '← Đang ở hạng mục đầu tiên';
      prevBtn.disabled = true;
    }

    const nextBtn = el('button', 'stage__pager-btn');
    nextBtn.type = 'button';
    if (state.activeIndex < landmarks.length - 1) {
      const nextItem = landmarks[state.activeIndex + 1];
      nextBtn.textContent = nextItem.order + '. ' + nextItem.name + ' →';
      nextBtn.addEventListener('click', function () {
        selectLandmark(state.activeIndex + 1, { updateHash: true, scrollToStage: true, scrollIntoTab: true });
      });
    } else {
      nextBtn.textContent = 'Đang ở hạng mục cuối cùng →';
      nextBtn.disabled = true;
    }

    stageFooter.append(prevBtn, nextBtn);
    inner.appendChild(stageFooter);

    dom.stage.appendChild(inner);

    if (window.HeritageMotion) {
      window.HeritageMotion.animateStageSwap(inner);
      window.HeritageMotion.refreshScrollTriggers();
    }
  }

  function selectLandmark(index, options) {
    if (!state.data || index < 0 || index >= state.data.landmarks.length) return;
    state.activeIndex = index;
    state.activeImageIndex = 0;

    updateTabSelection(options);
    renderStage();

    const landmark = state.data.landmarks[index];
    if (options && options.updateHash && landmark) {
      history.replaceState(null, '', '#' + landmark.id);
    }

    if (options && options.scrollToStage) {
      const explorerSection = document.getElementById('kham-pha');
      if (explorerSection) {
        explorerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function renderOverviewGrid(landmarks) {
    if (!dom.overviewGrid) return;
    dom.overviewGrid.replaceChildren();

    landmarks.forEach(function (item, idx) {
      let cardClass = 'zone-card spot';
      if (idx === 1) {
        cardClass += ' zone-card--featured';
      } else if (idx >= 5) {
        cardClass += ' zone-card--wide';
      }

      const card = el('article', cardClass);
      const media = el('div', 'zone-card__media img-zoom');
      const cover = item.images[0];

      const img = document.createElement('img');
      img.src = cover.url;
      img.alt = cover.alt || item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      media.appendChild(img);

      media.append(
        el('span', 'zone-card__order', item.order),
        el('span', 'zone-card__count', item.images.length + ' ảnh tư liệu')
      );

      const body = el('div', 'zone-card__body');
      body.append(
        el('span', 'zone-card__era', item.era),
        el('h3', 'zone-card__title', item.name),
        el('p', 'zone-card__summary', item.culturalValue)
      );

      const actions = el('div', 'zone-card__actions');

      const detailBtn = el('button', 'zone-card__btn', 'Xem chi tiết khu vực →');
      detailBtn.type = 'button';
      detailBtn.addEventListener('click', function () {
        selectLandmark(idx, { updateHash: true, scrollToStage: true, scrollIntoTab: true });
      });

      const photoBtn = el('button', 'zone-card__btn zone-card__btn--ghost', 'Mở bộ ảnh');
      photoBtn.type = 'button';
      photoBtn.addEventListener('click', function () {
        openLightbox(idx, 0, photoBtn);
      });

      actions.append(detailBtn, photoBtn);
      body.appendChild(actions);
      card.append(media, body);
      dom.overviewGrid.appendChild(card);
    });

    if (window.HeritageMotion) {
      window.HeritageMotion.bindSpotlights(dom.overviewGrid);
      window.HeritageMotion.initOverviewReveals();
    }
  }

  /* ---------- Lightbox Modal & Accessibility Focus Trap ---------- */
  function renderLightboxContent() {
    const landmark = state.data.landmarks[state.lightboxLandmarkIndex];
    if (!landmark) return;
    const images = landmark.images || [];
    const current = images[state.lightboxImageIndex] || images[0];
    if (!current) return;

    dom.lightboxTitle.textContent = landmark.order + '. ' + landmark.name;
    dom.lightboxImg.src = current.url;
    dom.lightboxImg.alt = current.alt || landmark.name;
    dom.lightboxCaption.textContent = current.caption || landmark.subtitle;
    dom.lightboxCounter.textContent = (state.lightboxImageIndex + 1) + ' / ' + images.length;

    const multi = images.length > 1;
    dom.lightboxPrev.disabled = !multi;
    dom.lightboxNext.disabled = !multi;
  }

  function openLightbox(landmarkIndex, imageIndex, triggerEl) {
    if (!dom.lightbox || !state.data) return;
    state.lastFocusedElement = triggerEl || document.activeElement;
    state.lightboxLandmarkIndex = landmarkIndex;
    state.lightboxImageIndex = imageIndex || 0;

    renderLightboxContent();
    dom.lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (dom.lightboxClose) {
      dom.lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!dom.lightbox || dom.lightbox.getAttribute('aria-hidden') === 'true') return;
    dom.lightbox.setAttribute('aria-hidden', 'true');
    if (dom.lightboxImg) {
      dom.lightboxImg.removeAttribute('src');
    }
    document.body.style.overflow = '';

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
      state.lastFocusedElement = null;
    }
  }

  function stepLightbox(delta) {
    const landmark = state.data.landmarks[state.lightboxLandmarkIndex];
    if (!landmark || landmark.images.length <= 1) return;
    const total = landmark.images.length;
    state.lightboxImageIndex = (state.lightboxImageIndex + delta + total) % total;
    renderLightboxContent();
  }

  function bindLightboxEvents() {
    if (!dom.lightbox) return;

    dom.lightboxClose.addEventListener('click', closeLightbox);
    dom.lightboxPrev.addEventListener('click', function () {
      stepLightbox(-1);
    });
    dom.lightboxNext.addEventListener('click', function () {
      stepLightbox(1);
    });

    dom.lightbox.addEventListener('click', function (e) {
      if (e.target === dom.lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (dom.lightbox.getAttribute('aria-hidden') === 'true') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'Tab') {
        const focusables = dom.lightbox.querySelectorAll('button:not(:disabled)');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  function syncFromHash() {
    if (!state.data) return;
    const hash = window.location.hash.replace('#', '').trim();
    if (!hash) return;
    const foundIdx = state.data.landmarks.findIndex(function (item) {
      return item.id === hash;
    });
    if (foundIdx !== -1 && foundIdx !== state.activeIndex) {
      selectLandmark(foundIdx, { updateHash: false, scrollIntoTab: true });
    }
  }

  function renderQrTopicsHub() {
    const grid = document.getElementById('qr-topics-grid');
    const config = window.HERITAGE_MEDIA_CONFIG;
    if (!grid || !config || !Array.isArray(config.topics)) return;

    grid.replaceChildren();

    config.topics.forEach(function (topic) {
      const card = el('a', 'qr-topic-card spot');
      card.href = topic.href;

      const top = el('div', 'qr-topic-card__top');
      const order = el('span', 'qr-topic-card__order', topic.order);
      const qrBox = el('div', 'qr-topic-card__qr');
      qrBox.setAttribute('aria-hidden', 'true');

      if (window.HeritageQR) {
        const targetUrl = window.HeritageQR.resolveTopicUrl(topic.href);
        window.HeritageQR.renderTo(qrBox, targetUrl, { size: 76 });
      }

      top.append(order, qrBox);

      const title = el('h3', 'qr-topic-card__title', topic.title);
      const lead = el('p', 'qr-topic-card__lead', topic.lead);

      const cta = el('div', 'qr-topic-card__cta');
      const ctaLabel = el('span', '', 'Mở trang chuyên đề');
      const ctaArrow = el('span', '', '→');
      cta.append(ctaLabel, ctaArrow);

      card.append(top, title, lead, cta);
      grid.appendChild(card);
    });

    if (window.HeritageMotion) {
      window.HeritageMotion.bindSpotlights(grid);
    }
  }

  async function init() {
    cacheDom();
    bindLightboxEvents();
    renderQrTopicsHub();

    if (window.HeritageMotion) {
      window.HeritageMotion.initScrollProgress();
    }

    try {
      const data = await loadHeritageData();
      state.data = data;

      renderHero(data.site);

      const initialHash = window.location.hash.replace('#', '').trim();
      const matchedIdx = data.landmarks.findIndex(function (item) {
        return item.id === initialHash;
      });
      if (matchedIdx !== -1) {
        state.activeIndex = matchedIdx;
      }

      renderTablist(data.landmarks);
      renderStage();
      renderOverviewGrid(data.landmarks);

      window.addEventListener('hashchange', syncFromHash);

      if (window.HeritageMotion) {
        window.HeritageMotion.initHeroEntrance();
        window.HeritageMotion.refreshScrollTriggers();
      }
    } catch (err) {
      if (dom.appStatus) {
        dom.appStatus.hidden = false;
        dom.appStatus.textContent = 'Không thể nạp dữ liệu di tích (lỗi: ' + err.message + '). Vui lòng kiểm tra file data/landmarks.json.';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
