/**
 * HeritageQR — Sinh mã QR SVG sắc nét (chuẩn ISO/IEC 18004) từ thư viện cục bộ qrcode.min.js.
 */
(function (global) {
  'use strict';

  function resolveTopicUrl(relativeHref) {
    const config = global.HERITAGE_MEDIA_CONFIG || {};
    const base = typeof config.qrBaseUrl === 'string' ? config.qrBaseUrl.trim() : '';

    if (base) {
      const normalizedBase = base.endsWith('/') ? base : base + '/';
      try {
        return new URL(relativeHref, normalizedBase).href;
      } catch (e) {
        return normalizedBase + relativeHref.replace(/^\.\//, '');
      }
    }

    try {
      return new URL(relativeHref, global.location.href).href;
    } catch (e) {
      return relativeHref;
    }
  }

  function buildQrSvg(text, sizePx) {
    if (typeof global.qrcode !== 'function') {
      return '';
    }

    const qr = global.qrcode(0, 'M');
    qr.addData(String(text || global.location.href), 'Byte');
    qr.make();

    const count = qr.getModuleCount();
    const quiet = 3;
    const total = count + quiet * 2;
    const cells = [];

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          cells.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }

    const sizeAttr = sizePx ? ' width="' + sizePx + '" height="' + sizePx + '"' : '';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      total +
      ' ' +
      total +
      '"' +
      sizeAttr +
      ' shape-rendering="crispEdges" role="img" aria-label="Mã QR truy cập chuyên đề">' +
      '<rect width="' +
      total +
      '" height="' +
      total +
      '" fill="#F6F3EC"/>' +
      '<path d="' +
      cells.join('') +
      '" fill="#121212"/>' +
      '</svg>'
    );
  }

  function renderTo(container, text, options) {
    if (!container) return false;
    const opts = options || {};
    const svg = buildQrSvg(text, opts.size || null);
    if (!svg) return false;
    container.innerHTML = svg;
    return true;
  }

  global.HeritageQR = {
    resolveTopicUrl: resolveTopicUrl,
    renderTo: renderTo
  };
})(window);
