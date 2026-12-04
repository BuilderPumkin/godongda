/**
 * Cấu hình tập trung Media, Audio (.mp3), Mã QR và Hình ảnh cho 4 trang chuyên đề Gò Đống Đa.
 * Khi cần thay đổi file âm thanh, hình ảnh hoặc tên miền QR khi xuất bản, chỉ cần sửa tại đây.
 */
(function (global) {
  'use strict';

  global.HERITAGE_MEDIA_CONFIG = {
    // Điền URL gốc công khai khi xuất bản (ví dụ: "https://example.com/go-dong-da/").
    // Để trống ("") để tự động sinh mã QR theo địa chỉ hiện tại của trình duyệt.
    qrBaseUrl: '',

    audio: {
      bgm: './audio/bgm-heritage.mp3',
      volumeIdle: 0.18,
      volumeDuck: 0.055,
      speechFallback: true,
      sectionBase: './audio/sections/',
      sectionKeys: ['00-intro', '01', '02', '03', '04'],
      scriptsUrl: './data/narration-scripts.json',
      voices: {
        'chien-thuat-1789': './audio/voice-chien-thuat-1789.mp3',
        'kien-truc-hien-vat': './audio/voice-kien-truc-hien-vat.mp3',
        'van-hoc-su-lieu': './audio/voice-van-hoc-su-lieu.mp3',
        'le-hoi-bao-ton': './audio/voice-le-hoi-bao-ton.mp3'
      }
    },

    topics: [
      {
        id: 'chien-thuat-1789',
        order: '01',
        href: './chien-thuat-1789.html',
        kicker: 'Chuyên đề 01 · Chiến dịch Kỷ Dậu',
        shortTitle: 'Chiến thuật 1789',
        title: 'Chiến thuật Thần tốc & Chiến trường Ngọc Hồi – Đống Đa',
        lead: 'Hành trình từ Phú Xuân ra phòng tuyến Tam Điệp – Biện Sơn và cuộc tổng công kích chớp nhoáng giải phóng Thăng Long trưa mùng 5 Tết Kỷ Dậu (30/01/1789).'
      },
      {
        id: 'kien-truc-hien-vat',
        order: '02',
        href: './kien-truc-hien-vat.html',
        kicker: 'Chuyên đề 02 · Không gian & Di tích',
        shortTitle: 'Kiến trúc & Hiện vật',
        title: 'Kiến trúc Quần thể, Hiện vật & Mạng lưới Di tích Vệ tinh',
        lead: 'Hồ sơ Di tích Quốc gia Đặc biệt tại phường Đống Đa, nguồn gốc xứ Đống Đa, các hạng mục tưởng niệm trọng điểm và cụm chùa cổ quanh chiến địa 1789.'
      },
      {
        id: 'van-hoc-su-lieu',
        order: '03',
        href: './van-hoc-su-lieu.html',
        kicker: 'Chuyên đề 03 · Tư tưởng & Văn học',
        shortTitle: 'Văn học & Sử liệu',
        title: 'Dấu ấn Văn học, Sử ký & Tư tưởng Văn hóa Thời Tây Sơn',
        lead: 'Ký ức chiến công 1789 qua Hoàng Lê nhất thống chí, chính sách trọng hiền tài, cải cách học chế, quốc tự chữ Nôm và những áng thi ca bất hủ.'
      },
      {
        id: 'le-hoi-bao-ton',
        order: '04',
        href: './le-hoi-bao-ton.html',
        kicker: 'Chuyên đề 04 · Di sản Đương đại',
        shortTitle: 'Lễ hội & Bảo tồn',
        title: 'Lễ hội Gò Đống Đa, Giáo dục Học đường & Bảo tồn Đô thị',
        lead: 'Diễn trình nghi lễ mùng 5 Tết từ đình Khương Thượng, dấu ấn tổ chức năm 2026, hoạt động số hóa di sản và bài toán bảo tồn giữa lòng đô thị.'
      }
    ],

    // Kho ảnh dùng cho 4 trang (mặc định tái sử dụng ảnh từ website chính, dễ dàng thay thế theo slot)
    images: {
      // Trang 1: Chiến thuật 1789
      't1-lead': {
        url: 'https://godongda.vn/data/uploads/2024/05/a4-1536x1026.jpg',
        alt: 'Bức phù điêu đá xanh dài 47m tái hiện toàn cảnh chiến dịch Ngọc Hồi – Đống Đa năm 1789',
        caption: 'Phù điêu đá xanh tái hiện thế trận tiến công Ngọc Hồi – Đống Đa tại khu di tích'
      },
      't1-elephants': {
        url: 'https://godongda.vn/data/uploads/2024/05/a2-1536x1364.jpg',
        alt: 'Chi tiết chạm khắc đội tượng binh và nghĩa quân Tây Sơn xung trận trên phù điêu đá',
        caption: 'Hoạt cảnh tượng binh và nghĩa quân xung trận khắc trên phù điêu đá xanh'
      },
      't1-dragon': {
        url: 'https://suckhoedoisong.qltns.mediacdn.vn/324455921873985536/2023/1/26/go-dong-da5-1674708412864761951708.jpg',
        alt: 'Tái hiện đội hình Rồng lửa Khương Thượng trong không gian lễ hội Gò Đống Đa',
        caption: 'Hình tượng Rồng lửa Khương Thượng gợi nhớ mũi vu hồi đêm mùng 4 rạng sáng mùng 5 Tết'
      },
      't1-statue': {
        url: 'https://godongda.vn/data/uploads/2024/05/tuongdai2.jpg',
        alt: 'Tượng đài Hoàng đế Quang Trung – Nguyễn Huệ uy nghi trên quảng trường di tích',
        caption: 'Tượng đài Hoàng đế Quang Trung – Nguyễn Huệ, biểu tượng thiên tài quân sự Tây Sơn'
      },

      // Trang 2: Kiến trúc & Hiện vật
      't2-lead': {
        url: 'https://godongda.vn/data/uploads/2024/06/slider001.jpg',
        alt: 'Cổng Tam Quan Trung Liệt Miếu và lối bậc đá dẫn lên đỉnh Gò Đống Đa',
        caption: 'Cổng Tam Quan Trung Liệt Miếu rợp bóng cây xanh tại trung tâm di tích'
      },
      't2-statue': {
        url: 'https://godongda.vn/data/uploads/2024/05/tuongdai2.jpg',
        alt: 'Tượng đài Hoàng đế Quang Trung cao 14,65m nặng 200 tấn',
        caption: 'Tượng đài Quang Trung cao 14,65 m, nặng 200 tấn'
      },
      't2-relief': {
        url: 'https://godongda.vn/data/uploads/2024/05/go3-1-768x437.jpg',
        alt: 'Quảng trường tượng đài và hai bức phù điêu đá trắng diễn biến trận đánh 1789',
        caption: 'Quảng trường tượng đài cùng hệ thống phù điêu đá trắng 1989'
      },
      't2-temple': {
        url: 'https://godongda.vn/data/uploads/2024/05/dentho.jpg',
        alt: 'Mặt tiền Đền thờ Hoàng đế Quang Trung kiến trúc chữ Nhị truyền thống',
        caption: 'Đền thờ Hoàng đế Quang Trung với mái ngói mũi hài và kìm lá cách điệu'
      },
      't2-exhibition': {
        url: 'https://godongda.vn/data/uploads/2024/05/1-5.jpg',
        alt: 'Không gian Nhà trưng bày Quang Trung và chiến thắng Ngọc Hồi với sa bàn cùng hiện vật lịch sử',
        caption: 'Không gian Nhà trưng bày lưu giữ hiện vật lịch sử, tế khí và sa bàn chiến dịch'
      },
      't2-mound': {
        url: 'https://statics.vinpearl.com/go-dong-da-0_1675093628.jpg',
        alt: 'Gò Đống Đa với cây đa cổ thụ tỏa bóng mát giữa lòng đô thị',
        caption: 'Gò Đống Đa và tán đa cổ thụ – chứng tích giao thoa giữa địa hình tự nhiên và ký ức 1789'
      },
      't2-gate': {
        url: 'https://godongda.vn/data/uploads/2024/05/nghimon1.jpg',
        alt: 'Nghi Môn tứ trụ phía phố Tây Sơn dẫn vào Công viên Văn hóa Đống Đa',
        caption: 'Nghi Môn tứ trụ mở ra phố Tây Sơn – trục kết nối chuỗi di tích vệ tinh'
      },

      // Trang 3: Văn học & Sử liệu
      't3-lead': {
        url: 'https://godongda.vn/data/uploads/2024/05/go5.jpg',
        alt: 'Không gian Gò Đống Đa nơi đặt tấm bia đá 8 tấn khắc lời hịch xuất quân của vua Quang Trung',
        caption: 'Không gian Gò Đống Đa – nơi lưu dấu tấm bia đá 8 tấn khắc lời hịch xuất quân'
      },
      't3-archive': {
        url: 'https://godongda.vn/data/uploads/2024/05/2-2.jpg',
        alt: 'Khu vực trưng bày tư liệu lịch sử, bản đồ và thư tịch thời Tây Sơn tại Nhà trưng bày',
        caption: 'Tư liệu lịch sử và không gian giới thiệu sự nghiệp văn trị – võ công triều Tây Sơn'
      },
      't3-shrine': {
        url: 'https://godongda.vn/data/uploads/2024/05/den2.jpg',
        alt: 'Không gian thờ tự trang nghiêm Hoàng đế Quang Trung và Bắc cung Hoàng hậu Lê Ngọc Hân',
        caption: 'Không gian điện thờ tưởng niệm Hoàng đế Quang Trung và Bắc cung Hoàng hậu Lê Ngọc Hân'
      },

      // Trang 4: Lễ hội & Bảo tồn
      't4-lead': {
        url: 'https://suckhoedoisong.qltns.mediacdn.vn/324455921873985536/2023/1/26/go-dong-da16-16747078303321996297682.jpg',
        alt: 'Đoàn rước kiệu và cờ hội truyền thống tiến về Gò Đống Đa sáng mùng 5 Tết',
        caption: 'Đám rước Thần và cờ hội rực rỡ từ đình Khương Thượng tiến về Gò Đống Đa'
      },
      't4-dragon': {
        url: 'https://suckhoedoisong.qltns.mediacdn.vn/324455921873985536/2023/1/26/go-dong-da5-1674708412864761951708.jpg',
        alt: 'Màn rước Rồng lửa Thăng Long và trình diễn sử thi tại Lễ hội Gò Đống Đa',
        caption: 'Nghi thức rước Rồng lửa Thăng Long và sử thi tái hiện chiến thắng Kỷ Dậu'
      },
      't4-procession': {
        url: 'https://godongda.vn/data/uploads/2024/06/lehoi1.jpg',
        alt: 'Nghi lễ rước kiệu Long Đình cùng đội nghi trượng truyền thống trong ngày hội mùng 5 Tết',
        caption: 'Đội nghi trượng và kiệu Long Đình thực hành nghi lễ truyền thống đầu xuân'
      },
      't4-park': {
        url: 'https://godongda.vn/data/uploads/2024/05/den3.jpg',
        alt: 'Không gian kiến trúc gỗ truyền thống và khuôn viên xanh Công viên Văn hóa Đống Đa',
        caption: 'Di sản kiến trúc và cảnh quan văn hóa được gìn giữ giữa lòng đô thị phường Đống Đa'
      }
    },

    // Ảnh tự động lấp đầy các chặng Timeline chưa có ảnh riêng
    stepMedia: {
      'chien-thuat-1789': {
        'step-1': {
          url: 'https://godongda.vn/data/uploads/2024/05/go3-1-768x437.jpg',
          alt: 'Quảng trường tượng đài Quang Trung và dải phù điêu tái hiện hành quân thần tốc',
          caption: 'Quần thể quảng trường ghi dấu cuộc hành quân thần tốc từ Phú Xuân ra Bắc Hà'
        },
        'step-2': {
          url: 'https://godongda.vn/data/uploads/2024/05/go5.jpg',
          alt: 'Không gian Gò Đống Đa – khu vực phòng tuyến Tây Nam Thăng Long năm 1789',
          caption: 'Khu vực Gò Đống Đa – vị trí trọng yếu trên sườn Tây Nam kinh thành Thăng Long'
        }
      },
      'kien-truc-hien-vat': {
        'step-1': {
          url: 'https://godongda.vn/data/uploads/2024/05/go5.jpg',
          alt: 'Toàn cảnh Di tích Quốc gia Đặc biệt Gò Đống Đa tại phường Đống Đa, Hà Nội',
          caption: 'Toàn cảnh Di tích Quốc gia Đặc biệt Gò Đống Đa tại phường Đống Đa, thành phố Hà Nội'
        },
        'step-2': {
          url: 'https://statics.vinpearl.com/go-dong-da-0_1675093628.jpg',
          alt: 'Gò Đống Đa với cây đa cổ thụ tỏa bóng mát giữa lòng Hà Nội',
          caption: 'Gò đất tự nhiên và tán đa cổ thụ – dấu ấn địa danh xứ Đống Đa trong sử sách'
        }
      },
      'van-hoc-su-lieu': {
        'step-1': {
          url: 'https://godongda.vn/data/uploads/2024/05/a4-1536x1026.jpg',
          alt: 'Bức phù điêu đá xanh dài 47m tái hiện chiến công mùa xuân Kỷ Dậu',
          caption: 'Cuốn sử bằng đá tái hiện toàn cảnh chiến dịch ghi trong Hoàng Lê nhất thống chí'
        },
        'step-2': {
          url: 'https://godongda.vn/data/uploads/2024/05/tuongdai2.jpg',
          alt: 'Tượng đài Hoàng đế Quang Trung – Nguyễn Huệ, vị vua trọng dụng hiền tài và chấn hưng học chế',
          caption: 'Hoàng đế Quang Trung – bậc quân vương ban hành Chiếu cầu hiền và Chiếu lập học'
        }
      },
      'le-hoi-bao-ton': {
        'step-1': {
          url: 'https://godongda.vn/data/uploads/2024/05/nghimon1.jpg',
          alt: 'Nghi Môn tứ trụ phía phố Tây Sơn đón đám rước Thần từ đình Khương Thượng',
          caption: 'Nghi Môn tứ trụ – nơi đón đoàn rước kiệu Long Đình và Rồng lửa sáng mùng 5 Tết'
        },
        'step-3': {
          url: 'https://godongda.vn/data/uploads/2024/05/1-5.jpg',
          alt: 'Không gian Nhà trưng bày phục vụ giáo dục di sản học đường và tham quan số hóa',
          caption: 'Không gian trưng bày trực quan phục vụ học sinh và du khách tìm hiểu lịch sử'
        }
      }
    }
  };
})(window);
