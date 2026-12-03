/**
 * HeritageAudio — Quản lý Nhạc nền (BGM) & Giọng đọc AI (.mp3 ưu tiên + dự phòng Web Speech API vi-VN).
 * Quy tắc:
 * - Nhấn nút giọng đọc CHỈ bật/tắt giọng đọc, KHÔNG bao giờ tắt nhạc nền.
 * - Khi giọng đọc phát, nhạc nền tự động giảm âm lượng (ducking) xuống dịu nhẹ và tăng lại khi giọng đọc dừng.
 */
(function (global) {
  'use strict';

  function init() {
    const voiceBtn = document.getElementById('voice-toggle-btn');
    const articleRoot = document.querySelector('[data-narration-root]');
    if (!voiceBtn || !articleRoot) return;

    const topicId = document.body.dataset.topicId || '';
    const config = (global.HERITAGE_MEDIA_CONFIG && global.HERITAGE_MEDIA_CONFIG.audio) || {};
    const bgmSrc = config.bgm || './audio/bgm-heritage.mp3';
    const voiceSrc = (config.voices && config.voices[topicId]) || '';
    const volumeIdle = typeof config.volumeIdle === 'number' ? config.volumeIdle : 0.28;
    const volumeDuck = typeof config.volumeDuck === 'number' ? config.volumeDuck : 0.11;
    const allowSpeechFallback = config.speechFallback !== false;

    let bgmAudio = null;
    let bgmAvailable = false;
    let bgmStarted = false;
    let voiceAudio = null;
    let voiceMp3Checked = false;
    let voiceMp3Available = false;
    let isSpeaking = false;
    let activeMode = null; // 'mp3' | 'speech' | null
    let speechChunks = [];
    let speechIndex = 0;
    let speechSessionId = 0;

    function setupBgm() {
      if (!bgmSrc) return;
      bgmAudio = new Audio(bgmSrc);
      bgmAudio.loop = true;
      bgmAudio.preload = 'none';
      bgmAudio.volume = volumeIdle;

      bgmAudio.addEventListener('canplaythrough', function () {
        bgmAvailable = true;
      });
      bgmAudio.addEventListener('error', function () {
        bgmAvailable = false;
      });
    }

    function duckBgm(speaking) {
      if (!bgmAudio || !bgmAvailable) return;
      bgmAudio.volume = speaking ? volumeDuck : volumeIdle;
    }

    function ensureBgmStarted() {
      if (!bgmAudio || bgmStarted) return;
      const playPromise = bgmAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            bgmAvailable = true;
            bgmStarted = true;
            duckBgm(isSpeaking);
          })
          .catch(function () {
            // Chưa có file mp3 hoặc trình duyệt chưa cho autoplay; giữ im lặng không báo lỗi.
          });
      }
    }

    // Kích hoạt nhạc nền ở tương tác đầu tiên của người dùng (nếu đã đặt file bgm-heritage.mp3)
    function bindFirstGestureBgm() {
      function onGesture() {
        ensureBgmStarted();
        if (bgmStarted) {
          document.removeEventListener('pointerdown', onGesture);
          document.removeEventListener('keydown', onGesture);
        }
      }
      document.addEventListener('pointerdown', onGesture, { passive: true });
      document.addEventListener('keydown', onGesture, { passive: true });
    }

    function updateButtonUi(speaking) {
      isSpeaking = speaking;
      voiceBtn.classList.toggle('is-speaking', speaking);
      voiceBtn.setAttribute('aria-pressed', speaking ? 'true' : 'false');
      voiceBtn.setAttribute(
        'aria-label',
        speaking ? 'Dừng giọng đọc bài viết' : 'Nghe giọng đọc AI'
      );
      voiceBtn.title = speaking ? 'Dừng giọng đọc' : 'Nghe giọng đọc AI';
      duckBgm(speaking);
    }

    function buildNarrationChunks() {
      const clone = articleRoot.cloneNode(true);
      const excludeSelectors = [
        '.en-ref',
        '.endnotes',
        'figcaption',
        '.kpi-strip',
        '.svg-divider',
        '.return-home-wrap',
        '.topic-pager',
        'script',
        'style'
      ];
      excludeSelectors.forEach(function (sel) {
        clone.querySelectorAll(sel).forEach(function (node) {
          node.remove();
        });
      });

      const blocks = [];
      clone.querySelectorAll('h1, h2, h3, p, li, blockquote').forEach(function (node) {
        const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) {
          blocks.push(text);
        }
      });

      // Chia nhỏ câu <= 220 ký tự để tránh lỗi ngắt quãng của Web Speech API trên Chrome
      const chunks = [];
      blocks.forEach(function (block) {
        if (block.length <= 220) {
          chunks.push(block);
          return;
        }
        const sentences = block.match(/[^.!?;:]+[.!?;:]*/g) || [block];
        let buffer = '';
        sentences.forEach(function (sentence) {
          const part = sentence.trim();
          if (!part) return;
          if ((buffer + ' ' + part).trim().length <= 220) {
            buffer = (buffer + ' ' + part).trim();
          } else {
            if (buffer) chunks.push(buffer);
            buffer = part;
          }
        });
        if (buffer) chunks.push(buffer);
      });

      return chunks;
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

    function stopVoiceOnly() {
      speechSessionId += 1;
      if (activeMode === 'mp3' && voiceAudio) {
        voiceAudio.pause();
      }
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
      }
      activeMode = null;
      updateButtonUi(false);
    }

    function startSpeechFallback() {
      if (!allowSpeechFallback || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') {
        updateButtonUi(false);
        return;
      }

      global.speechSynthesis.cancel();
      speechChunks = buildNarrationChunks();
      if (!speechChunks.length) {
        updateButtonUi(false);
        return;
      }

      activeMode = 'speech';
      speechIndex = 0;
      const mySession = ++speechSessionId;
      const viVoice = pickVietnameseVoice();
      let startFallbackTimer = null;

      function speakNext() {
        if (mySession !== speechSessionId) return;
        if (speechIndex >= speechChunks.length) {
          global.clearTimeout(startFallbackTimer);
          activeMode = null;
          updateButtonUi(false);
          return;
        }

        const utter = new global.SpeechSynthesisUtterance(speechChunks[speechIndex]);
        utter.lang = 'vi-VN';
        utter.rate = 0.98;
        utter.pitch = 1;
        if (viVoice) {
          utter.voice = viVoice;
        }

        utter.onstart = function () {
          if (mySession !== speechSessionId) return;
          global.clearTimeout(startFallbackTimer);
          if (!isSpeaking) {
            updateButtonUi(true);
          }
        };

        utter.onend = function () {
          if (mySession !== speechSessionId) return;
          speechIndex += 1;
          speakNext();
        };

        utter.onerror = function () {
          if (mySession !== speechSessionId) return;
          global.clearTimeout(startFallbackTimer);
          activeMode = null;
          updateButtonUi(false);
        };

        if (speechIndex === 0 && !isSpeaking) {
          startFallbackTimer = global.setTimeout(function () {
            if (mySession === speechSessionId && global.speechSynthesis.speaking && !isSpeaking) {
              updateButtonUi(true);
            }
          }, 250);
        }

        global.speechSynthesis.speak(utter);
      }

      speakNext();
    }

    function tryPlayMp3Voice() {
      if (!voiceSrc) {
        startSpeechFallback();
        return;
      }

      if (voiceMp3Checked && !voiceMp3Available) {
        startSpeechFallback();
        return;
      }

      if (!voiceAudio) {
        voiceAudio = new Audio(voiceSrc);
        voiceAudio.preload = 'auto';
        voiceAudio.addEventListener('ended', function () {
          activeMode = null;
          updateButtonUi(false);
        });
      }

      const playPromise = voiceAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            voiceMp3Checked = true;
            voiceMp3Available = true;
            activeMode = 'mp3';
            updateButtonUi(true);
          })
          .catch(function () {
            voiceMp3Checked = true;
            voiceMp3Available = false;
            startSpeechFallback();
          });
      } else {
        activeMode = 'mp3';
        updateButtonUi(true);
      }
    }

    voiceBtn.addEventListener('click', function () {
      ensureBgmStarted();
      if (isSpeaking) {
        stopVoiceOnly();
      } else {
        tryPlayMp3Voice();
      }
    });

    if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
      global.speechSynthesis.addEventListener('voiceschanged', function () {
        // Nạp sẵn danh sách giọng đọc khi trình duyệt sẵn sàng
        pickVietnameseVoice();
      });
    }

    global.addEventListener('beforeunload', function () {
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
      }
    });

    setupBgm();
    bindFirstGestureBgm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
