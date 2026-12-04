/**
 * HeritageAudio — Quản lý Nhạc nền (BGM) & Thuyết minh Tự động theo Cuộn (T1 + V1).
 * Quy tắc:
 * - T1: Dây cảm ứng vô hình ở giữa màn hình (50vh) kích hoạt theo cả 2 chiều cuộn mỗi khi tiêu đề mục khác đi qua; không lặp lại nếu vẫn ở cùng một mục.
 * - V1: Giữ dây cảm ứng vô hình hoàn toàn; chỉ gợn sáng nút mốc trục thời gian (.spine-node.is-narrating) đang được đọc.
 * - Nhấn nút giọng đọc CHỈ bật/tắt chế độ thuyết minh tự động, KHÔNG bao giờ tắt nhạc nền.
 * - Khi giọng đọc phát, nhạc nền tự động giảm âm lượng (ducking) xuống dịu nhẹ và tăng lại khi giọng đọc dừng.
 */
(function (global) {
  'use strict';

  function init() {
    const config = (global.HERITAGE_MEDIA_CONFIG && global.HERITAGE_MEDIA_CONFIG.audio) || {};
    const bgmSrc = config.bgm || './audio/bgm-heritage.mp3';
    const sectionBase = config.sectionBase || './audio/sections/';
    const sectionKeys = Array.isArray(config.sectionKeys) && config.sectionKeys.length
      ? config.sectionKeys
      : ['00-intro', '01', '02', '03', '04'];
    const scriptsUrl = config.scriptsUrl || './data/narration-scripts.json';
    const volumeIdle = typeof config.volumeIdle === 'number' ? config.volumeIdle : 0.18;
    const volumeDuck = typeof config.volumeDuck === 'number' ? config.volumeDuck : 0.055;
    const allowSpeechFallback = config.speechFallback !== false;

    const BGM_TIME_KEY = 'heritage_bgm_time';
    const BGM_FADE_MS = 260;

    let bgmAudio = null;
    let bgmAvailable = false;
    let bgmStarted = false;
    let bgmStarting = false;
    let bgmFadeTimer = null;
    let lastSavedAt = 0;

    let voiceEnabled = false;
    let isSpeaking = false;

    function saveBgmTime() {
      if (!bgmAudio || !Number.isFinite(bgmAudio.currentTime)) return;
      try {
        global.sessionStorage.setItem(BGM_TIME_KEY, bgmAudio.currentTime.toFixed(2));
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
    }

    function restoreBgmTime() {
      if (!bgmAudio) return;
      try {
        const raw = global.sessionStorage.getItem(BGM_TIME_KEY);
        const saved = raw !== null ? parseFloat(raw) : NaN;
        if (Number.isFinite(saved) && saved > 0 && (!Number.isFinite(bgmAudio.duration) || saved < bgmAudio.duration)) {
          bgmAudio.currentTime = saved;
        }
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
    }

    function fadeBgmTo(targetVol, durationMs) {
      if (!bgmAudio) return;
      const clampedTarget = Math.min(1, Math.max(0, targetVol));
      global.clearInterval(bgmFadeTimer);
      bgmFadeTimer = null;

      let currentVol = bgmAudio.volume;
      if (Math.abs(currentVol - clampedTarget) < 0.004) {
        bgmAudio.volume = clampedTarget;
        return;
      }

      const ms = typeof durationMs === 'number' && durationMs > 0 ? durationMs : BGM_FADE_MS;
      const stepMs = 25;
      const steps = Math.max(1, Math.round(ms / stepMs));
      const delta = (clampedTarget - currentVol) / steps;
      let count = 0;

      bgmFadeTimer = global.setInterval(function () {
        count += 1;
        if (count >= steps) {
          bgmAudio.volume = clampedTarget;
          global.clearInterval(bgmFadeTimer);
          bgmFadeTimer = null;
        } else {
          bgmAudio.volume = Math.min(1, Math.max(0, currentVol + delta * count));
        }
      }, stepMs);
    }

    function setupBgm() {
      if (!bgmSrc) return;
      bgmAudio = new Audio(bgmSrc);
      bgmAudio.loop = true;
      bgmAudio.preload = 'auto';
      bgmAudio.volume = 0;

      bgmAudio.addEventListener('loadedmetadata', restoreBgmTime);
      bgmAudio.addEventListener('canplay', function () {
        bgmAvailable = true;
      });
      bgmAudio.addEventListener('canplaythrough', function () {
        bgmAvailable = true;
      });
      bgmAudio.addEventListener('error', function () {
        bgmAvailable = false;
      });
      bgmAudio.addEventListener('timeupdate', function () {
        const now = Date.now();
        if (now - lastSavedAt >= 1000) {
          lastSavedAt = now;
          saveBgmTime();
        }
      });
      // Nhạc nền chạy liên tục và không thể tắt khi người dùng đang xem trang
      bgmAudio.addEventListener('pause', function () {
        if (bgmStarted && !document.hidden && !bgmAudio.ended) {
          const p = bgmAudio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {});
          }
        }
      });
    }

    function duckBgm(speaking, durationMs) {
      if (!bgmAudio || (!bgmAvailable && !bgmStarted)) return;
      fadeBgmTo(speaking ? volumeDuck : volumeIdle, durationMs);
    }

    function ensureBgmStarted() {
      if (!bgmAudio || bgmStarted || bgmStarting) return;
      bgmStarting = true;
      const playPromise = bgmAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            bgmAvailable = true;
            bgmStarted = true;
            bgmStarting = false;
            duckBgm(voiceEnabled && isSpeaking, 900);
          })
          .catch(function () {
            bgmStarting = false;
            // Trình duyệt chưa cho autoplay; giữ chờ cử chỉ đầu tiên.
          });
      } else {
        bgmAvailable = true;
        bgmStarted = true;
        bgmStarting = false;
        duckBgm(voiceEnabled && isSpeaking, 900);
      }
    }

    function bindFirstGestureBgm() {
      const gestureEvents = ['pointerdown', 'click', 'touchstart', 'keydown'];
      function onGesture() {
        ensureBgmStarted();
        if (bgmStarted) {
          gestureEvents.forEach(function (evt) {
            document.removeEventListener(evt, onGesture);
          });
        }
      }
      gestureEvents.forEach(function (evt) {
        document.addEventListener(evt, onGesture, { passive: true });
      });
    }

    global.addEventListener('pagehide', saveBgmTime);
    global.addEventListener('beforeunload', saveBgmTime);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && bgmStarted && bgmAudio && bgmAudio.paused) {
        const p = bgmAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      }
    });

    setupBgm();
    bindFirstGestureBgm();
    ensureBgmStarted();

    const voiceBtn = document.getElementById('voice-toggle-btn');
    const articleRoot = document.querySelector('[data-narration-root]');
    if (!voiceBtn || !articleRoot) {
      global.HeritageAudio = {
        getState: function () {
          return {
            enabled: false,
            isSpeaking: false,
            activeMode: null,
            currentKey: null,
            currentSrc: '',
            anchorsCount: 0,
            prefetchedKeys: [],
            bgmPaused: bgmAudio ? bgmAudio.paused : true,
            bgmVolume: bgmAudio ? bgmAudio.volume : 0
          };
        }
      };
      return;
    }

    const topicId = document.body.dataset.topicId || '';
    const DEBOUNCE_MS = 180;
    const FADE_OUT_MS = 160;

    let currentAnchorKey = null;
    let currentSrc = '';
    let activeMode = null; // 'mp3' | 'speech' | null
    let debounceTimer = null;
    let fadeTimer = null;
    let playToken = 0;
    let speechSessionId = 0;

    let anchors = [];
    const prefetchedKeys = Object.create(null);
    let prefetchTimer = null;
    let fallbackScripts = null;

    // Dùng một HTMLAudioElement duy nhất được mở khóa ngay khi người dùng nhấn .voice-fab
    // để đảm bảo các trình duyệt di động (iOS Safari/Chrome) luôn cho phép phát khi cuộn.
    const voicePlayer = new Audio();
    voicePlayer.preload = 'auto';

    function loadFallbackScripts() {
      if (!scriptsUrl || typeof global.fetch !== 'function') return;
      global.fetch(scriptsUrl)
        .then(function (res) {
          if (!res.ok) return null;
          return res.json();
        })
        .then(function (data) {
          if (data && data.topics && data.topics[topicId]) {
            fallbackScripts = data.topics[topicId];
          }
        })
        .catch(function () {
          // Mở qua file:// có thể không fetch được JSON; sẽ dùng text DOM trực tiếp nếu cần fallback.
        });
    }

    function collectAnchors() {
      const list = [];
      const heroTitle = articleRoot.querySelector('.article-hero__title');
      if (heroTitle) {
        const introKey = sectionKeys[0] || '00-intro';
        list.push({
          key: introKey,
          heading: heroTitle,
          container: articleRoot.querySelector('.article-hero') || heroTitle.parentElement,
          node: null,
          src: sectionBase + topicId + '/' + introKey + '.mp3',
          prevMid: null
        });
      }

      const sections = articleRoot.querySelectorAll('.article-section');
      sections.forEach(function (sec, idx) {
        const h2 = sec.querySelector('h2');
        if (!h2) return;
        const key = sectionKeys[idx + 1] || ('0' + (idx + 1));
        const step = sec.closest('.spine-step');
        const node = step ? step.querySelector('.spine-node') : null;
        list.push({
          key: key,
          heading: h2,
          container: sec,
          node: node,
          src: sectionBase + topicId + '/' + key + '.mp3',
          prevMid: null
        });
      });

      anchors = list;
    }

    function refreshAnchorMidpoints() {
      anchors.forEach(function (anchor) {
        if (!anchor.node && anchor.container) {
          const step = anchor.container.closest('.spine-step');
          if (step) anchor.node = step.querySelector('.spine-node');
        }
        const rect = anchor.heading.getBoundingClientRect();
        anchor.prevMid = (rect.top + rect.bottom) * 0.5;
      });
    }

    function clearNarratingNodes() {
      document.querySelectorAll('.spine-node.is-narrating, .spine-step.is-narrating').forEach(function (el) {
        el.classList.remove('is-narrating');
      });
    }

    function setNarratingNode(anchor) {
      clearNarratingNodes();
      if (!anchor) return;
      if (!anchor.node && anchor.container) {
        const step = anchor.container.closest('.spine-step');
        if (step) anchor.node = step.querySelector('.spine-node');
      }
      if (anchor.node) {
        anchor.node.classList.add('is-narrating');
      }
      if (anchor.container) {
        const stepEl = anchor.container.closest('.spine-step');
        if (stepEl) {
          stepEl.classList.add('is-narrating');
        }
      }
    }

    function syncButtonUi() {
      voiceBtn.classList.toggle('is-armed', voiceEnabled);
      voiceBtn.classList.toggle('is-speaking', voiceEnabled && isSpeaking);
      voiceBtn.setAttribute('aria-pressed', voiceEnabled ? 'true' : 'false');

      let label = 'Bật thuyết minh tự động khi cuộn';
      if (voiceEnabled && isSpeaking) {
        label = 'Tắt thuyết minh tự động (đang phát)';
      } else if (voiceEnabled) {
        label = 'Tắt thuyết minh tự động (đang chờ cuộn)';
      }
      voiceBtn.setAttribute('aria-label', label);
      voiceBtn.title = label;
      duckBgm(voiceEnabled && isSpeaking);
    }

    function getCleanSectionText(anchor) {
      if (fallbackScripts && fallbackScripts[anchor.key] && fallbackScripts[anchor.key].script) {
        return fallbackScripts[anchor.key].script;
      }
      const parts = [];
      const titleText = (anchor.heading.textContent || '').replace(/\s+/g, ' ').trim();
      if (titleText) parts.push(titleText);

      if (anchor.container) {
        const firstPara = anchor.container.querySelector('p:not(.article-hero__kicker)');
        if (firstPara) {
          const clone = firstPara.cloneNode(true);
          clone.querySelectorAll('.en-ref').forEach(function (el) { el.remove(); });
          const pText = (clone.textContent || '').replace(/\s+/g, ' ').trim();
          if (pText) parts.push(pText);
        }
      }
      return parts.join('. ');
    }

    function pickVietnameseVoice() {
      if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== 'function') {
        return null;
      }
      const voices = global.speechSynthesis.getVoices();
      if (!voices || !voices.length) return null;

      return (
        voices.find(function (v) {
          return v.lang && v.lang.toLowerCase().startsWith('vi') && /natural|online|google|microsoft|hoaimy|namminh/i.test(v.name);
        }) ||
        voices.find(function (v) {
          return v.lang && v.lang.toLowerCase().startsWith('vi');
        }) ||
        null
      );
    }

    function cancelSpeechFallback() {
      speechSessionId += 1;
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
      }
    }

    function fadeOutCurrentAudio(callback) {
      global.clearTimeout(fadeTimer);
      fadeTimer = null;

      if (voicePlayer.paused) {
        if (typeof callback === 'function') callback();
        return;
      }

      const startVol = voicePlayer.volume;
      const steps = 6;
      const stepMs = Math.max(16, Math.round(FADE_OUT_MS / steps));
      let step = 0;

      function tick() {
        step += 1;
        const ratio = Math.max(0, 1 - step / steps);
        try {
          voicePlayer.volume = startVol * ratio;
        } catch (e) {
          // Bỏ qua nếu trình duyệt khóa thay đổi âm lượng
        }
        if (step >= steps) {
          voicePlayer.pause();
          voicePlayer.volume = 1;
          if (typeof callback === 'function') callback();
        } else {
          fadeTimer = global.setTimeout(tick, stepMs);
        }
      }

      tick();
    }

    function scheduleNextPrefetch(currentIndex) {
      global.clearTimeout(prefetchTimer);
      prefetchTimer = null;
      if (!voiceEnabled || currentIndex < 0) return;
      if (global.location && global.location.protocol === 'file:') return;

      const conn = global.navigator && global.navigator.connection;
      if (conn && conn.saveData) return;

      const nextAnchor = anchors[currentIndex + 1];
      if (!nextAnchor || !nextAnchor.src || prefetchedKeys[nextAnchor.key]) return;
      if (typeof global.fetch !== 'function') return;

      prefetchTimer = global.setTimeout(function () {
        prefetchTimer = null;
        if (!voiceEnabled || prefetchedKeys[nextAnchor.key]) return;
        global.fetch(nextAnchor.src, { cache: 'force-cache' })
          .then(function (res) {
            if (res && res.ok) {
              prefetchedKeys[nextAnchor.key] = true;
            }
          })
          .catch(function () {
            // Bỏ qua lặng lẽ nếu mạng gián đoạn; clip sẽ được tải khi người dùng tới mục đó.
          });
      }, 600);
    }

    function stopVoiceOnly() {
      playToken += 1;
      global.clearTimeout(debounceTimer);
      debounceTimer = null;
      global.clearTimeout(prefetchTimer);
      prefetchTimer = null;
      global.clearTimeout(fadeTimer);
      fadeTimer = null;

      cancelSpeechFallback();
      voicePlayer.pause();
      voicePlayer.volume = 1;

      activeMode = null;
      isSpeaking = false;
      currentAnchorKey = null;
      currentSrc = '';
      clearNarratingNodes();
      syncButtonUi();
    }

    function startSpeechFallbackForAnchor(anchor, token) {
      if (!voiceEnabled || token !== playToken) return;
      if (!allowSpeechFallback || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') {
        isSpeaking = false;
        activeMode = null;
        clearNarratingNodes();
        syncButtonUi();
        return;
      }

      const text = getCleanSectionText(anchor);
      if (!text) {
        isSpeaking = false;
        activeMode = null;
        clearNarratingNodes();
        syncButtonUi();
        return;
      }

      cancelSpeechFallback();
      const mySession = ++speechSessionId;
      activeMode = 'speech';
      currentAnchorKey = anchor.key;
      currentSrc = '';
      isSpeaking = true;
      setNarratingNode(anchor);
      syncButtonUi();

      const viVoice = pickVietnameseVoice();
      const utter = new global.SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = 0.98;
      utter.pitch = 1;
      if (viVoice) {
        utter.voice = viVoice;
      }

      utter.onend = function () {
        if (mySession !== speechSessionId || token !== playToken) return;
        activeMode = null;
        isSpeaking = false;
        clearNarratingNodes();
        syncButtonUi();
      };

      utter.onerror = function () {
        if (mySession !== speechSessionId || token !== playToken) return;
        activeMode = null;
        isSpeaking = false;
        clearNarratingNodes();
        syncButtonUi();
      };

      global.speechSynthesis.speak(utter);
    }

    voicePlayer.addEventListener('ended', function () {
      if (activeMode !== 'mp3') return;
      activeMode = null;
      isSpeaking = false;
      clearNarratingNodes();
      syncButtonUi();
    });

    voicePlayer.addEventListener('error', function () {
      if (!voiceEnabled || activeMode !== 'mp3' || !voicePlayer.error) return;
      const activeAnchor = anchors.find(function (a) { return a.key === currentAnchorKey; });
      if (activeAnchor) {
        startSpeechFallbackForAnchor(activeAnchor, playToken);
      }
    });

    function playAnchor(anchor) {
      if (!voiceEnabled || !anchor) return;
      const myToken = ++playToken;
      currentAnchorKey = anchor.key;
      const anchorIndex = anchors.indexOf(anchor);

      cancelSpeechFallback();

      fadeOutCurrentAudio(function () {
        if (!voiceEnabled || myToken !== playToken) return;

        currentSrc = anchor.src;
        voicePlayer.src = anchor.src;
        try {
          voicePlayer.currentTime = 0;
        } catch (e) {
          // Bỏ qua trước khi metadata sẵn sàng
        }
        voicePlayer.volume = 1;
        activeMode = 'mp3';
        isSpeaking = true;
        setNarratingNode(anchor);
        syncButtonUi();

        const playPromise = voicePlayer.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(function () {
              if (!voiceEnabled || myToken !== playToken) {
                voicePlayer.pause();
                return;
              }
              activeMode = 'mp3';
              isSpeaking = true;
              setNarratingNode(anchor);
              syncButtonUi();
              scheduleNextPrefetch(anchorIndex);
            })
            .catch(function (err) {
              if (!voiceEnabled || myToken !== playToken) return;
              // AbortError xảy ra khi chuyển bài nhanh — không fallback
              if (err && err.name === 'AbortError') return;
              startSpeechFallbackForAnchor(anchor, myToken);
            });
        } else {
          scheduleNextPrefetch(anchorIndex);
        }
      });
    }

    function findInitialAnchor() {
      if (!anchors.length) collectAnchors();
      if (!anchors.length) return null;

      const vh = global.innerHeight || document.documentElement.clientHeight || 800;
      const midY = vh * 0.5;
      let candidate = anchors[0];
      let bestAboveDist = Infinity;
      let fallbackNearest = anchors[0];
      let bestAbsDist = Infinity;

      anchors.forEach(function (anchor) {
        const rect = anchor.heading.getBoundingClientRect();
        const currMid = (rect.top + rect.bottom) * 0.5;
        const absDist = Math.abs(currMid - midY);
        if (absDist < bestAbsDist) {
          bestAbsDist = absDist;
          fallbackNearest = anchor;
        }
        if (currMid <= midY + 48) {
          const dist = Math.abs(midY - currMid);
          if (dist <= bestAboveDist) {
            bestAboveDist = dist;
            candidate = anchor;
          }
        }
      });

      return bestAboveDist < Infinity ? candidate : fallbackNearest;
    }

    // Dây cảm ứng vô hình tại 50vh (T1: bắt giao cắt cả chiều cuộn xuống lẫn cuộn lên)
    function onScrollTripwire() {
      if (!anchors.length) collectAnchors();
      if (!anchors.length) return;

      const vh = global.innerHeight || document.documentElement.clientHeight || 800;
      const midY = vh * 0.5;
      const crossed = [];

      anchors.forEach(function (anchor) {
        const rect = anchor.heading.getBoundingClientRect();
        const currMid = (rect.top + rect.bottom) * 0.5;

        if (voiceEnabled && anchor.prevMid !== null) {
          const crossedDown = anchor.prevMid > midY && currMid <= midY;
          const crossedUp = anchor.prevMid < midY && currMid >= midY;
          if (crossedDown || crossedUp) {
            crossed.push({
              anchor: anchor,
              dist: Math.abs(currMid - midY)
            });
          }
        }

        anchor.prevMid = currMid;
      });

      if (!voiceEnabled || !crossed.length) return;

      crossed.sort(function (a, b) {
        return a.dist - b.dist;
      });
      const winner = crossed[0].anchor;
      if (winner.key === currentAnchorKey) return;

      global.clearTimeout(debounceTimer);
      debounceTimer = global.setTimeout(function () {
        if (!voiceEnabled || winner.key === currentAnchorKey) return;
        playAnchor(winner);
      }, DEBOUNCE_MS);
    }

    voiceBtn.addEventListener('click', function () {
      ensureBgmStarted();
      if (voiceEnabled) {
        voiceEnabled = false;
        stopVoiceOnly();
      } else {
        voiceEnabled = true;
        if (!anchors.length) collectAnchors();
        refreshAnchorMidpoints();
        syncButtonUi();
        const initial = findInitialAnchor();
        if (initial) {
          playAnchor(initial);
        }
      }
    });

    global.addEventListener('scroll', onScrollTripwire, { passive: true });
    global.addEventListener('resize', function () {
      if (anchors.length) refreshAnchorMidpoints();
    }, { passive: true });

    if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
      global.speechSynthesis.addEventListener('voiceschanged', function () {
        pickVietnameseVoice();
      });
    }

    global.addEventListener('beforeunload', function () {
      cancelSpeechFallback();
    });

    global.HeritageAudio = {
      getState: function () {
        return {
          enabled: voiceEnabled,
          isSpeaking: isSpeaking,
          activeMode: activeMode,
          currentKey: currentAnchorKey,
          currentSrc: voicePlayer.src || currentSrc || '',
          anchorsCount: anchors.length,
          prefetchedKeys: Object.keys(prefetchedKeys),
          bgmPaused: bgmAudio ? bgmAudio.paused : true
        };
      }
    };

    collectAnchors();
    refreshAnchorMidpoints();
    loadFallbackScripts();
    syncButtonUi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
