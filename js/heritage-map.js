/**
 * HeritageMap — Bản đồ SVG tương tác nhẹ (Tuyến tiến công 1789 & Quần thể di tích vệ tinh).
 * - Đồng bộ hai chiều với các chặng trục thời gian (.spine-step) khi cuộn trang.
 * - Hiển thị nút nổi (.map-fab) kèm popover khi bản đồ chính đi khỏi khung nhìn.
 */
(function (global) {
  'use strict';

  const MAP_SPECS = {
    'chien-thuat-1789': {
      kicker: 'Bản đồ tương tác · Chiến dịch Kỷ Dậu 1789',
      title: 'Tuyến hành quân Thần tốc & Hợp vây Thăng Long',
      phases: [
        {
          step: 1,
          shortLabel: 'Hành quân',
          caption: 'Chặng 01: Từ Phú Xuân lên ngôi tại núi Bân (22/12/1788), tuyển quân ở Nghệ An, Thệ sư ở Thọ Hạc và hội quân Tam Điệp – Biện Sơn với tốc độ 30–40 km/ngày.'
        },
        {
          step: 2,
          shortLabel: 'Bố phòng',
          caption: 'Chặng 02: Quân Thanh chốt giữ bốn cụm quanh Thăng Long: cung Tây Long (Tôn Sĩ Nghị), đại đồn Ngọc Hồi (Hứa Thế Hanh) và đồn Khương Thượng – Đống Đa (Sầm Nghi Đống).'
        },
        {
          step: 3,
          shortLabel: 'Tổng công kích',
          caption: 'Chặng 03: Đêm 30 Tết hạ Gián Khẩu, mùng 3 thu Hà Hồi; rạng sáng mùng 5 Đô đốc Long đánh Rồng lửa Đống Đa còn đại quân 100 voi chiến phá Ngọc Hồi.'
        },
        {
          step: 4,
          shortLabel: 'Giải phóng',
          caption: 'Chặng 04: Trưa mùng 5 Tết Kỷ Dậu (30/01/1789), hai mũi tiến công hợp điểm giải phóng hoàn toàn kinh thành Thăng Long trước hạn 2 ngày.'
        }
      ],
      buildSvg: function () {
        return (
          '<svg class="heritage-map__svg" viewBox="0 0 880 320" role="img" aria-label="Bản đồ tuyến tiến công Ngọc Hồi – Đống Đa năm 1789">' +
          '  <defs>' +
          '    <pattern id="hm-grid-1" width="44" height="44" patternUnits="userSpaceOnUse">' +
          '      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(207,167,110,0.06)" stroke-width="1"/>' +
          '    </pattern>' +
          '  </defs>' +
          '  <rect width="880" height="320" fill="#141413"/>' +
          '  <rect width="880" height="320" fill="url(#hm-grid-1)"/>' +
          '  <!-- Địa hình Sông Hồng & La bàn -->' +
          '  <path d="M 702,0 C 724,78 752,118 768,186 C 782,246 806,286 832,320" fill="none" stroke="rgba(116,158,192,0.16)" stroke-width="22" stroke-linecap="round"/>' +
          '  <path d="M 702,0 C 724,78 752,118 768,186 C 782,246 806,286 832,320" fill="none" stroke="rgba(116,158,192,0.38)" stroke-width="1.5" stroke-dasharray="6 6"/>' +
          '  <text x="804" y="54" fill="#9BB8CE" font-size="12" font-weight="600" text-anchor="middle">Sông Hồng</text>' +
          '  <g transform="translate(848, 30)" opacity="0.72">' +
          '    <circle r="13" fill="none" stroke="#CFA76E" stroke-width="1"/>' +
          '    <path d="M0,-9 L3,2 L0,-1 L-3,2 Z" fill="#CFA76E"/>' +
          '    <text y="10" fill="#CFA76E" font-size="8" font-weight="700" text-anchor="middle">B</text>' +
          '  </g>' +
          '  <!-- Tuyến nền tham chiếu -->' +
          '  <path d="M 74,246 Q 210,162 396,192 T 648,136" fill="none" stroke="rgba(234,230,223,0.11)" stroke-width="2" stroke-dasharray="4 5"/>' +
          '  <!-- PHASE 1: Hành quân thần tốc -->' +
          '  <g class="map-phase" data-phase="1">' +
          '    <path class="map-route map-route--flow" d="M 74,246 C 122,226 146,210 182,196 C 228,178 256,170 292,166 C 336,162 362,178 396,192" stroke="#CFA76E" stroke-width="3.2"/>' +
          '    <rect x="190" y="136" width="112" height="22" rx="11" fill="#1F1D19" stroke="#CFA76E" stroke-opacity="0.55"/>' +
          '    <text x="246" y="151" fill="#EED09D" font-size="11.5" font-weight="600" text-anchor="middle">30–40 km/ngày</text>' +
          '    <g data-jump-step="1">' +
          '      <circle class="map-node" cx="74" cy="246" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="74" y="271" fill="#EAE6DF" font-size="13" font-weight="600" text-anchor="middle">Phú Xuân</text>' +
          '      <text x="74" y="287" fill="#B8B2A7" font-size="11" text-anchor="middle">Núi Bân (25/11)</text>' +
          '      <circle class="map-node" cx="182" cy="196" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="176" y="182" fill="#EAE6DF" font-size="12.5" font-weight="600" text-anchor="middle">Nghệ An</text>' +
          '      <circle class="map-node" cx="292" cy="166" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="292" y="191" fill="#EAE6DF" font-size="12.5" font-weight="600" text-anchor="middle">Thọ Hạc</text>' +
          '      <circle class="map-pulse" cx="396" cy="192" r="14" fill="none" stroke="#EED09D" stroke-width="1.8"/>' +
          '      <circle class="map-node map-node--main" cx="396" cy="192" r="9" fill="#8E3427" stroke="#EED09D" stroke-width="2.4"/>' +
          '      <text x="396" y="219" fill="#EED09D" font-size="13" font-weight="700" text-anchor="middle">Tam Điệp – Biện Sơn</text>' +
          '      <text x="396" y="235" fill="#B8B2A7" font-size="11" text-anchor="middle">Hội quân 10 vạn</text>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 2: Bố phòng quân Thanh -->' +
          '  <g class="map-phase" data-phase="2">' +
          '    <circle cx="634" cy="158" r="88" fill="rgba(200,90,74,0.06)" stroke="rgba(200,90,74,0.34)" stroke-width="1.5" stroke-dasharray="5 5"/>' +
          '    <g data-jump-step="2">' +
          '      <circle class="map-pulse" cx="596" cy="222" r="13" fill="none" stroke="#C85A4A" stroke-width="1.6"/>' +
          '      <polygon class="map-node map-node--main" points="596,213 605,222 596,231 587,222" fill="#8E3427" stroke="#F4C4BC" stroke-width="2"/>' +
          '      <text x="606" y="251" fill="#F4C4BC" font-size="12.5" font-weight="600" text-anchor="middle">Đại đồn Ngọc Hồi</text>' +
          '      <polygon class="map-node map-node--main" points="568,120 577,129 568,138 559,129" fill="#8E3427" stroke="#F4C4BC" stroke-width="2"/>' +
          '      <text x="545" y="102" fill="#F4C4BC" font-size="12.5" font-weight="600" text-anchor="end">Đồn Đống Đa (Loa Sơn)</text>' +
          '      <polygon class="map-node" points="694,132 702,140 694,148 686,140" fill="#8E3427" stroke="#F4C4BC" stroke-width="1.8"/>' +
          '      <text x="712" y="144" fill="#F4C4BC" font-size="12.5" font-weight="600" text-anchor="start">Cung Tây Long</text>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 3: Tổng công kích chớp nhoáng -->' +
          '  <g class="map-phase" data-phase="3">' +
          '    <path class="map-route map-route--flow" d="M 396,192 Q 440,224 474,234 L 534,232 L 596,222 L 648,144" stroke="#EED09D" stroke-width="3"/>' +
          '    <path class="map-route map-route--flow" d="M 412,182 Q 486,104 568,129 L 686,139" stroke="#C85A4A" stroke-width="3"/>' +
          '    <rect x="444" y="88" width="122" height="22" rx="11" fill="#251715" stroke="#C85A4A" stroke-opacity="0.72"/>' +
          '    <text x="505" y="103" fill="#F4C4BC" font-size="11.5" font-weight="600" text-anchor="middle">Rồng lửa · Đô đốc Long</text>' +
          '    <g data-jump-step="3">' +
          '      <circle class="map-node" cx="474" cy="234" r="5.5" fill="#1A1A19" stroke="#EED09D" stroke-width="2"/>' +
          '      <text x="472" y="256" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="middle">Gián Khẩu</text>' +
          '      <text x="472" y="271" fill="#B8B2A7" font-size="10.5" text-anchor="middle">Đêm 30 Tết</text>' +
          '      <circle class="map-node" cx="534" cy="232" r="5.5" fill="#1A1A19" stroke="#EED09D" stroke-width="2"/>' +
          '      <text x="534" y="218" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="middle">Hà Hồi</text>' +
          '      <circle class="map-pulse" cx="568" cy="129" r="14" fill="none" stroke="#C85A4A" stroke-width="1.8"/>' +
          '      <circle class="map-pulse" cx="596" cy="222" r="14" fill="none" stroke="#EED09D" stroke-width="1.8"/>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 4: Giải phóng Thăng Long -->' +
          '  <g class="map-phase" data-phase="4">' +
          '    <path class="map-route" d="M 596,222 L 648,140" stroke="#CFA76E" stroke-width="2.5"/>' +
          '    <path class="map-route" d="M 568,129 L 648,140" stroke="#CFA76E" stroke-width="2.5"/>' +
          '    <g data-jump-step="4">' +
          '      <circle class="map-pulse" cx="648" cy="138" r="19" fill="none" stroke="#EED09D" stroke-width="2"/>' +
          '      <circle cx="648" cy="138" r="16" fill="rgba(207,167,110,0.16)" stroke="#CFA76E" stroke-width="1.2"/>' +
          '      <circle class="map-node map-node--main" cx="648" cy="138" r="8.5" fill="#C85A4A" stroke="#EED09D" stroke-width="2.4"/>' +
          '      <text x="648" y="62" fill="#EED09D" font-size="14" font-weight="700" text-anchor="middle">Thăng Long</text>' +
          '      <text x="648" y="80" fill="#EAE6DF" font-size="11.5" font-weight="600" text-anchor="middle">Trưa mùng 5 · 30/01/1789</text>' +
          '      <line x1="648" y1="88" x2="648" y2="119" stroke="#CFA76E" stroke-opacity="0.7" stroke-width="1.2"/>' +
          '    </g>' +
          '  </g>' +
          '</svg>'
        );
      }
    },

    'kien-truc-hien-vat': {
      kicker: 'Sơ đồ không gian · Phường Đống Đa',
      title: 'Quần thể Gò Đống Đa & Mạng lưới Di tích Vệ tinh',
      phases: [
        {
          step: 1,
          shortLabel: 'Địa giới 2025',
          caption: 'Chặng 01: Từ ngày 01/7/2025 theo Nghị quyết 1656, Di tích Quốc gia Đặc biệt Gò Đống Đa (22.120,8 m² tại số 4 Đặng Tiến Đông) thuộc phường Đống Đa, Hà Nội.'
        },
        {
          step: 2,
          shortLabel: 'Xứ Đống Đa',
          caption: 'Chặng 02: Đối chiếu truyền thuyết 12 gò (cộng gò thứ 13 năm 1851) với địa danh Xứ Đống Đa năm 1724 quanh trường thi Bác Cử và gò Loa Sơn.'
        },
        {
          step: 3,
          shortLabel: '4 Hạng mục',
          caption: 'Chặng 03: Bốn công trình trọng điểm bên trong quần thể: Gò & Tam Quan Trung Liệt Miếu, Tượng đài Quang Trung & Phù điêu, Đền thờ chữ Nhị và Nhà trưng bày.'
        },
        {
          step: 4,
          shortLabel: '5 Di tích vệ tinh',
          caption: 'Chặng 04: Cụm di tích xung quanh gồm Chùa Đồng Quang, Chùa Nam Đồng, Chùa Kim Sơn, Chùa Bộc – Hồ Tắm Tượng và tuyến rước từ Đình Khương Thượng.'
        }
      ],
      buildSvg: function () {
        return (
          '<svg class="heritage-map__svg" viewBox="0 0 880 320" role="img" aria-label="Sơ đồ quần thể Gò Đống Đa và cụm di tích vệ tinh">' +
          '  <defs>' +
          '    <pattern id="hm-grid-2" width="44" height="44" patternUnits="userSpaceOnUse">' +
          '      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(207,167,110,0.06)" stroke-width="1"/>' +
          '    </pattern>' +
          '  </defs>' +
          '  <rect width="880" height="320" fill="#141413"/>' +
          '  <rect width="880" height="320" fill="url(#hm-grid-2)"/>' +
          '  <!-- Trục đường & cảnh quan -->' +
          '  <path d="M 110,278 L 780,68" fill="none" stroke="rgba(234,230,223,0.11)" stroke-width="13" stroke-linecap="round"/>' +
          '  <path d="M 405,185 L 310,48" fill="none" stroke="rgba(234,230,223,0.09)" stroke-width="9" stroke-linecap="round"/>' +
          '  <path d="M 555,138 L 692,262" fill="none" stroke="rgba(234,230,223,0.09)" stroke-width="9" stroke-linecap="round"/>' +
          '  <text x="278" y="236" fill="#948E84" font-size="11" font-weight="600" text-anchor="middle" transform="rotate(-17 278 236)">Phố Tây Sơn</text>' +
          '  <text x="304" y="92" fill="#948E84" font-size="11" text-anchor="end">Đặng Tiến Đông</text>' +
          '  <text x="636" y="192" fill="#948E84" font-size="11" text-anchor="start">Phố Chùa Bộc</text>' +
          '  <ellipse cx="448" cy="272" rx="44" ry="16" fill="rgba(116,158,192,0.14)" stroke="rgba(116,158,192,0.34)" stroke-width="1.2"/>' +
          '  <text x="448" y="302" fill="#9BB8CE" font-size="11" text-anchor="middle">Khu Hồ Đắc Di</text>' +
          '  <g transform="translate(848, 30)" opacity="0.72">' +
          '    <circle r="13" fill="none" stroke="#CFA76E" stroke-width="1"/>' +
          '    <path d="M0,-9 L3,2 L0,-1 L-3,2 Z" fill="#CFA76E"/>' +
          '    <text y="10" fill="#CFA76E" font-size="8" font-weight="700" text-anchor="middle">B</text>' +
          '  </g>' +
          '  <!-- PHASE 1: Ranh giới Di tích Quốc gia Đặc biệt -->' +
          '  <g class="map-phase" data-phase="1">' +
          '    <rect x="358" y="114" width="128" height="82" rx="14" fill="rgba(207,167,110,0.09)" stroke="#CFA76E" stroke-width="2" stroke-dasharray="6 4"/>' +
          '    <g data-jump-step="1">' +
          '      <circle class="map-pulse" cx="422" cy="155" r="18" fill="none" stroke="#EED09D" stroke-width="1.8"/>' +
          '      <circle class="map-node map-node--main" cx="422" cy="155" r="8" fill="#8E3427" stroke="#EED09D" stroke-width="2.4"/>' +
          '      <text x="422" y="96" fill="#EED09D" font-size="13.5" font-weight="700" text-anchor="middle">Gò Đống Đa (22.120,8 m²)</text>' +
          '      <text x="422" y="216" fill="#B8B2A7" font-size="11" text-anchor="middle">Số 4 Đặng Tiến Đông · Phường Đống Đa</text>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 2: Địa danh Xứ Đống Đa (1724) -->' +
          '  <g class="map-phase" data-phase="2">' +
          '    <ellipse cx="404" cy="162" rx="46" ry="28" fill="none" stroke="#CFA76E" stroke-opacity="0.55" stroke-width="1.5"/>' +
          '    <ellipse cx="404" cy="162" rx="28" ry="16" fill="none" stroke="#CFA76E" stroke-opacity="0.8" stroke-width="1.5"/>' +
          '    <circle cx="516" cy="144" r="38" fill="rgba(200,90,74,0.07)" stroke="#C85A4A" stroke-width="1.6" stroke-dasharray="5 4"/>' +
          '    <g data-jump-step="2">' +
          '      <circle class="map-pulse" cx="404" cy="162" r="14" fill="none" stroke="#EED09D" stroke-width="1.6"/>' +
          '      <text x="350" y="152" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="end">Gò thiên tạo</text>' +
          '      <text x="516" y="138" fill="#F4C4BC" font-size="12" font-weight="600" text-anchor="middle">Trường thi</text>' +
          '      <text x="516" y="154" fill="#B8B2A7" font-size="11" text-anchor="middle">Bác Cử (1724)</text>' +
          '      <circle class="map-node" cx="696" cy="248" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="712" y="246" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="start">Gò Loa Sơn</text>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 3: 4 Hạng mục trọng điểm -->' +
          '  <g class="map-phase" data-phase="3">' +
          '    <g data-jump-step="3">' +
          '      <circle class="map-node map-node--main" cx="390" cy="172" r="6.5" fill="#CFA76E" stroke="#141413" stroke-width="2"/>' +
          '      <line x1="390" y1="172" x2="328" y2="172" stroke="#CFA76E" stroke-opacity="0.7" stroke-width="1.2"/>' +
          '      <text x="322" y="176" fill="#EED09D" font-size="12" font-weight="600" text-anchor="end">Tam Quan &amp; Bia 8 tấn</text>' +
          '      <circle class="map-pulse" cx="424" cy="148" r="12" fill="none" stroke="#EED09D" stroke-width="1.6"/>' +
          '      <circle class="map-node map-node--main" cx="424" cy="148" r="7" fill="#C85A4A" stroke="#EED09D" stroke-width="2"/>' +
          '      <line x1="424" y1="148" x2="404" y2="68" stroke="#EED09D" stroke-opacity="0.7" stroke-width="1.2"/>' +
          '      <text x="404" y="58" fill="#EED09D" font-size="12.5" font-weight="700" text-anchor="middle">Tượng đài Quang Trung (14,65 m)</text>' +
          '      <circle class="map-node map-node--main" cx="448" cy="134" r="6.5" fill="#CFA76E" stroke="#141413" stroke-width="2"/>' +
          '      <line x1="448" y1="134" x2="508" y2="82" stroke="#CFA76E" stroke-opacity="0.7" stroke-width="1.2"/>' +
          '      <text x="514" y="84" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="start">Đền thờ chữ Nhị</text>' +
          '      <circle class="map-node map-node--main" cx="462" cy="166" r="6.5" fill="#CFA76E" stroke="#141413" stroke-width="2"/>' +
          '      <line x1="462" y1="166" x2="506" y2="206" stroke="#CFA76E" stroke-opacity="0.7" stroke-width="1.2"/>' +
          '      <text x="512" y="210" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="start">Nhà trưng bày</text>' +
          '    </g>' +
          '  </g>' +
          '  <!-- PHASE 4: Mạng lưới Di tích Vệ tinh -->' +
          '  <g class="map-phase" data-phase="4">' +
          '    <path class="map-route map-route--flow" d="M 164,250 L 390,172" stroke="#C85A4A" stroke-width="2.8"/>' +
          '    <path class="map-route" d="M 424,155 L 558,112 M 424,155 L 664,88 M 424,155 L 774,116 M 424,155 L 682,246" stroke="rgba(207,167,110,0.48)" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          '    <g data-jump-step="4">' +
          '      <circle class="map-pulse" cx="164" cy="250" r="14" fill="none" stroke="#C85A4A" stroke-width="1.8"/>' +
          '      <circle class="map-node map-node--main" cx="164" cy="250" r="7.5" fill="#8E3427" stroke="#F4C4BC" stroke-width="2"/>' +
          '      <text x="164" y="281" fill="#F4C4BC" font-size="12.5" font-weight="700" text-anchor="middle">Đình Khương Thượng</text>' +
          '      <text x="164" y="297" fill="#B8B2A7" font-size="10.5" text-anchor="middle">Đoàn rước mùng 5 Tết</text>' +
          '      <circle class="map-node" cx="558" cy="112" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="558" y="96" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="middle">Chùa Đồng Quang</text>' +
          '      <circle class="map-node" cx="664" cy="88" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="664" y="64" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="middle">Chùa Nam Đồng</text>' +
          '      <text x="664" y="78" fill="#B8B2A7" font-size="10.5" text-anchor="middle">Bia 1621 &amp; 1697</text>' +
          '      <circle class="map-node" cx="774" cy="116" r="6" fill="#1A1A19" stroke="#CFA76E" stroke-width="2"/>' +
          '      <text x="774" y="140" fill="#EAE6DF" font-size="12" font-weight="600" text-anchor="middle">Chùa Kim Sơn</text>' +
          '      <circle class="map-pulse" cx="682" cy="246" r="13" fill="none" stroke="#EED09D" stroke-width="1.6"/>' +
          '      <circle class="map-node map-node--main" cx="682" cy="246" r="7" fill="#8E3427" stroke="#EED09D" stroke-width="2"/>' +
          '      <text x="682" y="274" fill="#EED09D" font-size="12.5" font-weight="700" text-anchor="middle">Chùa Bộc</text>' +
          '      <text x="682" y="290" fill="#B8B2A7" font-size="10.5" text-anchor="middle">Hồ Tắm Tượng &amp; Loa Sơn</text>' +
          '    </g>' +
          '  </g>' +
          '</svg>'
        );
      }
    }
  };

  function init() {
    const topicId = document.body.dataset.topicId || '';
    const spec = MAP_SPECS[topicId];
    const articleRoot = document.querySelector('[data-narration-root]');
    if (!spec || !articleRoot) return;

    const timeline = articleRoot.querySelector('.spine-timeline');
    if (!timeline) return;

    const steps = Array.from(timeline.querySelectorAll('.spine-step'));
    if (!steps.length) return;

    let activePhase = 1;
    let fabVisible = false;
    let popoverOpen = false;
    let manualLockUntil = 0;

    function buildTabsHtml() {
      return spec.phases
        .map(function (p) {
          return (
            '<button class="heritage-map__tab" type="button" data-map-tab="' +
            p.step +
            '" aria-pressed="false">0' +
            p.step +
            ' · ' +
            p.shortLabel +
            '</button>'
          );
        })
        .join('');
    }

    function buildCompactTabsHtml() {
      return spec.phases
        .map(function (p) {
          return (
            '<button class="heritage-map__tab" type="button" data-map-tab="' +
            p.step +
            '" aria-pressed="false">0' +
            p.step +
            '</button>'
          );
        })
        .join('');
    }

    // 1. Tạo bản đồ inline ngay phía trên .spine-timeline
    const inlineSection = document.createElement('section');
    inlineSection.className = 'heritage-map';
    inlineSection.setAttribute('aria-label', spec.title);
    inlineSection.innerHTML =
      '<div class="heritage-map__head">' +
      '  <div>' +
      '    <span class="heritage-map__kicker">' + spec.kicker + '</span>' +
      '    <h2 class="heritage-map__title">' + spec.title + '</h2>' +
      '  </div>' +
      '  <div class="heritage-map__tabs" role="tablist" aria-label="Chọn chặng trên bản đồ">' +
      buildTabsHtml() +
      '  </div>' +
      '</div>' +
      '<div class="heritage-map__canvas">' +
      spec.buildSvg() +
      '</div>' +
      '<div class="heritage-map__caption-bar">' +
      '  <p class="heritage-map__caption" data-map-caption></p>' +
      '  <button class="heritage-map__jump" type="button" data-map-jump>Đi tới mục 01 ↓</button>' +
      '</div>';

    timeline.parentNode.insertBefore(inlineSection, timeline);

    // 2. Tạo nút Map nổi (.map-fab) & Popover đồng bộ cuộn
    const mapFab = document.createElement('button');
    mapFab.id = 'map-toggle-btn';
    mapFab.className = 'map-fab';
    mapFab.type = 'button';
    mapFab.setAttribute('aria-expanded', 'false');
    mapFab.setAttribute('aria-controls', 'map-popover-panel');
    mapFab.setAttribute('aria-label', 'Mở bản đồ di tích đồng bộ theo mục đang đọc');
    mapFab.title = 'Xem bản đồ chặng hiện tại';
    mapFab.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>' +
      '  <line x1="9" y1="3" x2="9" y2="18"/>' +
      '  <line x1="15" y1="6" x2="15" y2="21"/>' +
      '</svg>' +
      '<span class="map-fab__badge" data-map-badge>01</span>';

    const popover = document.createElement('aside');
    popover.id = 'map-popover-panel';
    popover.className = 'map-popover';
    popover.setAttribute('aria-hidden', 'true');
    popover.setAttribute('aria-label', spec.title);
    popover.innerHTML =
      '<div class="map-popover__head">' +
      '  <h3 class="map-popover__title">' + spec.title + '</h3>' +
      '  <button class="map-popover__close" type="button" aria-label="Đóng bản đồ nhanh">×</button>' +
      '</div>' +
      '<div class="heritage-map__tabs" role="tablist" aria-label="Chọn chặng bản đồ nhanh">' +
      buildCompactTabsHtml() +
      '</div>' +
      '<div class="heritage-map__canvas">' +
      spec.buildSvg() +
      '</div>' +
      '<div class="heritage-map__caption-bar">' +
      '  <p class="heritage-map__caption" data-map-caption></p>' +
      '  <button class="heritage-map__jump" type="button" data-map-jump>Đi tới mục 01 ↓</button>' +
      '</div>';

    document.body.append(mapFab, popover);

    const badgeEl = mapFab.querySelector('[data-map-badge]');
    const popoverCloseBtn = popover.querySelector('.map-popover__close');
    const containers = [inlineSection, popover];

    function setActivePhase(stepNum) {
      const target = Math.max(1, Math.min(spec.phases.length, Number(stepNum) || 1));
      activePhase = target;
      const phaseMeta = spec.phases.find(function (p) { return p.step === target; }) || spec.phases[0];
      const padStep = '0' + target;

      if (badgeEl) {
        badgeEl.textContent = padStep;
      }

      containers.forEach(function (root) {
        root.querySelectorAll('[data-map-tab]').forEach(function (tab) {
          const isMatch = Number(tab.getAttribute('data-map-tab')) === target;
          tab.classList.toggle('is-active', isMatch);
          tab.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });

        root.querySelectorAll('.map-phase').forEach(function (group) {
          const isMatch = Number(group.getAttribute('data-phase')) === target;
          group.classList.toggle('is-active', isMatch);
        });

        const captionEl = root.querySelector('[data-map-caption]');
        if (captionEl && phaseMeta) {
          captionEl.textContent = phaseMeta.caption;
        }

        const jumpBtn = root.querySelector('[data-map-jump]');
        if (jumpBtn) {
          jumpBtn.textContent = 'Đi tới mục ' + padStep + ' ↓';
        }
      });
    }

    function setPopoverOpen(open) {
      popoverOpen = Boolean(open);
      popover.setAttribute('aria-hidden', popoverOpen ? 'false' : 'true');
      mapFab.setAttribute('aria-expanded', popoverOpen ? 'true' : 'false');
      if (!popoverOpen && document.activeElement && popover.contains(document.activeElement)) {
        mapFab.focus();
      }
    }

    function jumpToStep(stepNum) {
      const idx = Math.max(1, Math.min(steps.length, Number(stepNum) || 1));
      const targetStep =
        timeline.querySelector('.spine-step[data-step-index="' + idx + '"]') || steps[idx - 1];
      if (!targetStep) return;

      manualLockUntil = Date.now() + 900;
      setActivePhase(idx);
      setPopoverOpen(false);
      targetStep.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    containers.forEach(function (root) {
      root.addEventListener('click', function (e) {
        const tabBtn = e.target.closest('[data-map-tab]');
        if (tabBtn) {
          const phase = Number(tabBtn.getAttribute('data-map-tab'));
          manualLockUntil = Date.now() + 900;
          setActivePhase(phase);
          return;
        }

        const jumpBtn = e.target.closest('[data-map-jump]');
        if (jumpBtn) {
          jumpToStep(activePhase);
          return;
        }

        const svgNode = e.target.closest('[data-jump-step]');
        if (svgNode) {
          const stepIdx = Number(svgNode.getAttribute('data-jump-step'));
          jumpToStep(stepIdx);
        }
      });
    });

    mapFab.addEventListener('click', function () {
      setPopoverOpen(!popoverOpen);
    });

    if (popoverCloseBtn) {
      popoverCloseBtn.addEventListener('click', function () {
        setPopoverOpen(false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && popoverOpen) {
        e.preventDefault();
        setPopoverOpen(false);
      }
    });

    // Đồng bộ pha bản đồ theo chặng .spine-step gần trục 50vh nhất khi cuộn
    let scrollRaf = null;
    function syncPhaseFromScroll() {
      scrollRaf = null;
      if (Date.now() < manualLockUntil) return;

      const vh = global.innerHeight || document.documentElement.clientHeight || 800;
      const midY = vh * 0.5;
      let bestStep = 1;
      let bestScore = Infinity;

      steps.forEach(function (step, idx) {
        const h2 = step.querySelector('h2') || step;
        const rect = h2.getBoundingClientRect();
        const center = (rect.top + rect.bottom) * 0.5;
        const dist = Math.abs(center - midY);
        if (dist < bestScore) {
          bestScore = dist;
          bestStep = Number(step.dataset.stepIndex) || (idx + 1);
        }
      });

      if (bestStep !== activePhase) {
        setActivePhase(bestStep);
      }
    }

    global.addEventListener('scroll', function () {
      if (scrollRaf !== null) return;
      scrollRaf = global.requestAnimationFrame(syncPhaseFromScroll);
    }, { passive: true });

    // Hiện nút .map-fab khi bản đồ chính cuộn khỏi khung nhìn
    if ('IntersectionObserver' in global) {
      const obs = new global.IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            fabVisible = !entry.isIntersecting;
            mapFab.classList.toggle('is-visible', fabVisible);
            if (!fabVisible && popoverOpen) {
              setPopoverOpen(false);
            }
          });
        },
        { threshold: 0.12 }
      );
      obs.observe(inlineSection);
    }

    setActivePhase(1);
    if (global.HeritageMotion && typeof global.HeritageMotion.refreshScrollTriggers === 'function') {
      global.HeritageMotion.refreshScrollTriggers();
    }
    global.dispatchEvent(new Event('resize'));

    global.HeritageMap = {
      getState: function () {
        return {
          topicId: topicId,
          activePhase: activePhase,
          fabVisible: fabVisible,
          popoverOpen: popoverOpen,
          phasesCount: spec.phases.length
        };
      },
      setPhase: setActivePhase
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
