/**
 * HeritageSourcesFooter — Hiển thị 5 nhóm nguồn tư liệu khảo cứu dạng Accordion (F1).
 * Bên trong mỗi nhóm chỉ hiển thị logo (favicon) của website nguồn; bấm vào mở trang chính thức.
 */
(function (global) {
  'use strict';

  const SOURCE_GROUPS = [
    {
      num: '01',
      title: 'Pháp lý, Cổng thông tin Nhà nước & Quản lý Di sản',
      items: [
        { name: 'Cục Di sản văn hóa (Bộ VHTTDL)', domain: 'dsvh.gov.vn', url: 'https://dsvh.gov.vn', abbr: 'DS' },
        { name: 'LuatVietnam (QĐ 1820/QĐ-TTg)', domain: 'luatvietnam.vn', url: 'https://luatvietnam.vn', abbr: 'LV' },
        { name: 'Thư viện Pháp luật (NQ 1656/NQ-UBTVQH15)', domain: 'thuvienphapluat.vn', url: 'https://thuvienphapluat.vn', abbr: 'TV' },
        { name: 'Dữ liệu Pháp luật', domain: 'dulieuphapluat.vn', url: 'https://dulieuphapluat.vn', abbr: 'DL' },
        { name: 'Cổng thông tin Điện tử Phường Đống Đa', domain: 'dongda.hanoi.gov.vn', url: 'https://dongda.hanoi.gov.vn', abbr: 'ĐĐ' },
        { name: 'Cổng thông tin Điện tử Khu di tích Gò Đống Đa', domain: 'godongda.vn', url: 'https://godongda.vn', abbr: 'GĐ' },
        { name: 'Quy hoạch Hà Nội (Phân khu H1-3)', domain: 'quyhoachhanoichuan.com', url: 'https://quyhoachhanoichuan.com', abbr: 'QH' },
        { name: 'Bản đồ hành chính Vietbis', domain: 'vietbis.vn', url: 'https://vietbis.vn', abbr: 'VB' },
        { name: 'Nền tảng số hóa Di tích Đống Đa 360', domain: 'dongda360.vn', url: 'https://dongda360.vn', abbr: '360' }
      ]
    },
    {
      num: '02',
      title: 'Nghiên cứu Học thuật, Bảo tàng & Lịch sử Chuyên sâu',
      items: [
        { name: 'Bảo tàng Lịch sử Quốc gia', domain: 'baotanglichsu.vn', url: 'https://baotanglichsu.vn', abbr: 'BT' },
        { name: 'Khoa Lịch sử – ĐH KHXH&NV (ĐHQGHN)', domain: 'his.ussh.vnu.edu.vn', url: 'https://his.ussh.vnu.edu.vn', abbr: 'US' },
        { name: 'Nghiên cứu Lịch sử', domain: 'nghiencuulichsu.com', url: 'https://nghiencuulichsu.com', abbr: 'NC' },
        { name: 'Người Kể Sử', domain: 'nguoikesu.com', url: 'https://nguoikesu.com', abbr: 'NK' },
        { name: 'Câu Chuyện Lịch Sử', domain: 'cauchuyenlichsu.vn', url: 'https://cauchuyenlichsu.vn', abbr: 'CC' },
        { name: 'VietLandmarks', domain: 'vietlandmarks.com', url: 'https://vietlandmarks.com', abbr: 'VL' },
        { name: 'Thư viện Giáo dục QLGD', domain: 'medialib.qlgd.edu.vn', url: 'https://medialib.qlgd.edu.vn', abbr: 'ML' },
        { name: 'Studocu Việt Nam', domain: 'studocu.vn', url: 'https://www.studocu.vn', abbr: 'SD' }
      ]
    },
    {
      num: '03',
      title: 'Sách giáo khoa Lịch sử 10 & Văn học – Chính sử',
      items: [
        { name: 'Luật Minh Khuê (SGK Kết nối tri thức)', domain: 'luatminhkhue.vn', url: 'https://luatminhkhue.vn', abbr: 'MK' },
        { name: 'VietJack (SGK Chân trời sáng tạo & Cánh diều)', domain: 'vietjack.com', url: 'https://vietjack.com', abbr: 'VJ' },
        { name: 'Kênh Giáo Viên', domain: 'kenhgiaovien.com', url: 'https://kenhgiaovien.com', abbr: 'KG' },
        { name: 'Lời Giải Hay', domain: 'loigiaihay.com', url: 'https://loigiaihay.com', abbr: 'LG' },
        { name: 'Download.vn', domain: 'download.vn', url: 'https://download.vn', abbr: 'DL' },
        { name: 'ZIM Academy', domain: 'zim.vn', url: 'https://zim.vn', abbr: 'ZM' },
        { name: 'Scribd', domain: 'scribd.com', url: 'https://www.scribd.com', abbr: 'SC' },
        { name: 'CuongDe.org', domain: 'cuongde.org', url: 'https://cuongde.org', abbr: 'CĐ' }
      ]
    },
    {
      num: '04',
      title: 'Báo chí Chính thống & Tạp chí Văn hóa – Đời sống',
      items: [
        { name: 'Báo Quân đội Nhân dân', domain: 'sknc.qdnd.vn', url: 'https://sknc.qdnd.vn', abbr: 'QĐ' },
        { name: 'Báo Tuổi Trẻ', domain: 'tuoitre.vn', url: 'https://tuoitre.vn', abbr: 'TT' },
        { name: 'Báo VietNamNet', domain: 'vietnamnet.vn', url: 'https://vietnamnet.vn', abbr: 'VN' },
        { name: 'Báo Lao Động', domain: 'laodong.vn', url: 'https://laodong.vn', abbr: 'LĐ' },
        { name: 'Báo An ninh Thủ đô', domain: 'anninhthudo.vn', url: 'https://www.anninhthudo.vn', abbr: 'AN' },
        { name: 'Báo Tin tức (TTXVN)', domain: 'baotintuc.vn', url: 'https://baotintuc.vn', abbr: 'TTX' },
        { name: 'VietnamPlus (TTXVN)', domain: 'vietnamplus.vn', url: 'https://www.vietnamplus.vn', abbr: 'VP' },
        { name: 'Tạp chí Người Hà Nội', domain: 'nguoihanoi.vn', url: 'https://nguoihanoi.vn', abbr: 'NH' },
        { name: 'Báo Sức khỏe & Đời sống', domain: 'suckhoedoisong.vn', url: 'https://suckhoedoisong.vn', abbr: 'SK' },
        { name: 'Tạp chí PetroTimes', domain: 'petrotimes.vn', url: 'https://petrotimes.vn', abbr: 'PT' },
        { name: 'VTC News', domain: 'vtcnews.vn', url: 'https://vtcnews.vn', abbr: 'VT' },
        { name: 'Báo Lâm Đồng', domain: 'baolamdong.vn', url: 'https://baolamdong.vn', abbr: 'LĐ' },
        { name: 'Báo Đắk Lắk', domain: 'baodaklak.vn', url: 'https://baodaklak.vn', abbr: 'ĐL' },
        { name: 'Báo Đồng Tháp', domain: 'baodongthap.vn', url: 'https://baodongthap.vn', abbr: 'ĐT' },
        { name: 'Tạp chí Môi trường', domain: 'moitruong.net.vn', url: 'https://moitruong.net.vn', abbr: 'MT' },
        { name: 'Du lịch Việt Nam', domain: 'vietnamtourism.gov.vn', url: 'https://vietnamtourism.gov.vn', abbr: 'DL' }
      ]
    },
    {
      num: '05',
      title: 'Cẩm nang Du lịch, Di sản Tôn giáo & Bách khoa Mở',
      items: [
        { name: 'An Phát – Tư liệu Chùa Đồng Quang', domain: 'anphat.org', url: 'https://anphat.org', abbr: 'AP' },
        { name: 'Traveloka', domain: 'traveloka.com', url: 'https://www.traveloka.com', abbr: 'TR' },
        { name: 'Vinpearl', domain: 'vinpearl.com', url: 'https://vinpearl.com', abbr: 'VP' },
        { name: 'Xanh SM', domain: 'greensm.com', url: 'https://www.greensm.com', abbr: 'XS' },
        { name: 'Nam Thiên Travel', domain: 'namthientravel.com.vn', url: 'https://namthientravel.com.vn', abbr: 'NT' },
        { name: 'VNTravelGuide', domain: 'vntravelguide.vn', url: 'https://vntravelguide.vn', abbr: 'VG' },
        { name: 'Nhaphonet', domain: 'nhaphonet.vn', url: 'https://nhaphonet.vn', abbr: 'NP' },
        { name: 'KidsUP', domain: 'kidsup.net', url: 'https://kidsup.net', abbr: 'KU' },
        { name: 'Ai-Hay', domain: 'ai-hay.vn', url: 'https://ai-hay.vn', abbr: 'AH' },
        { name: 'Wikipedia Tiếng Việt', domain: 'vi.wikipedia.org', url: 'https://vi.wikipedia.org', abbr: 'W' }
      ]
    }
  ];

  function createLogoLink(item) {
    const a = document.createElement('a');
    a.className = 'source-logo-link';
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = item.name + ' (' + item.domain + ')';
    a.setAttribute('aria-label', item.name);

    const img = document.createElement('img');
    img.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(item.domain) + '&sz=64';
    img.alt = item.name;
    img.loading = 'lazy';
    img.decoding = 'async';

    img.addEventListener('error', function onErr() {
      img.removeEventListener('error', onErr);
      img.remove();
      const mono = document.createElement('span');
      mono.className = 'source-logo-link__mono';
      mono.textContent = item.abbr || item.domain.slice(0, 2).toUpperCase();
      a.appendChild(mono);
    });

    a.appendChild(img);
    return a;
  }

  function renderSourcesFooter(root) {
    const isTopicPage = root.dataset.variant === 'topic';
    const section = document.createElement('section');
    section.className = isTopicPage ? 'sources-footer sources-footer--topic' : 'sources-footer';
    section.setAttribute('aria-labelledby', 'sources-footer-heading');

    const wrapper = document.createElement('div');
    if (!isTopicPage) {
      wrapper.className = 'container';
    }

    const header = document.createElement('div');
    header.className = 'sources-footer__header';

    const title = document.createElement('h2');
    title.id = 'sources-footer-heading';
    title.className = 'sources-footer__title';
    title.textContent = 'Nguồn tư liệu khảo cứu (5 nhóm)';

    const hint = document.createElement('span');
    hint.className = 'sources-footer__hint';
    hint.textContent = 'Chọn nhóm và nhấn vào biểu tượng để mở trang chính thức';

    header.append(title, hint);

    const acc = document.createElement('div');
    acc.className = 'sources-acc';

    SOURCE_GROUPS.forEach(function (group, idx) {
      const item = document.createElement('div');
      item.className = 'sources-acc__item';
      item.dataset.open = 'false';

      const panelId = 'sources-panel-' + idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sources-acc__trigger';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', panelId);

      const labelWrap = document.createElement('span');
      labelWrap.className = 'sources-acc__label';
      const num = document.createElement('span');
      num.className = 'sources-acc__num';
      num.textContent = group.num;
      const text = document.createElement('span');
      text.textContent = group.title;
      labelWrap.append(num, text);

      const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chevron.setAttribute('class', 'sources-acc__chevron');
      chevron.setAttribute('viewBox', '0 0 24 24');
      chevron.setAttribute('fill', 'none');
      chevron.setAttribute('stroke', 'currentColor');
      chevron.setAttribute('stroke-width', '2');
      chevron.setAttribute('stroke-linecap', 'round');
      chevron.setAttribute('stroke-linejoin', 'round');
      chevron.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'm6 9 6 6 6-6');
      chevron.appendChild(path);

      btn.append(labelWrap, chevron);

      const panel = document.createElement('div');
      panel.id = panelId;
      panel.className = 'sources-acc__panel';
      panel.hidden = true;

      const logoGrid = document.createElement('div');
      logoGrid.className = 'sources-logo-grid';

      let logosRendered = false;
      btn.addEventListener('click', function () {
        const nextOpen = item.dataset.open !== 'true';
        item.dataset.open = nextOpen ? 'true' : 'false';
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        panel.hidden = !nextOpen;

        if (nextOpen && !logosRendered) {
          logosRendered = true;
          group.items.forEach(function (srcItem) {
            logoGrid.appendChild(createLogoLink(srcItem));
          });
        }
      });

      panel.appendChild(logoGrid);
      item.append(btn, panel);
      acc.appendChild(item);
    });

    wrapper.append(header, acc);
    section.appendChild(wrapper);
    root.replaceWith(section);
  }

  function init() {
    const root = document.getElementById('sources-footer-root');
    if (root) {
      renderSourcesFooter(root);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
