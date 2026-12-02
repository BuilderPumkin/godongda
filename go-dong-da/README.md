# Di tích Quốc gia Đặc biệt Gò Đống Đa

Website giới thiệu 7 hạng mục kiến trúc, điêu khắc, lưu trữ sử liệu và di sản văn hóa phi vật thể tại Quần thể Di tích Quốc gia Đặc biệt Gò Đống Đa (Hà Nội).

## Cấu trúc thư mục

```text
go-dong-da/
├── index.html               # Trang chính HTML5 ngữ nghĩa
├── css/
│   └── styles.css           # Hệ thống giao diện Dark Heritage Museum & Responsive
├── data/
│   └── landmarks.json       # Dữ liệu JSON chuẩn của 7 hạng mục di tích & 17 ảnh tư liệu
├── js/
│   ├── data-fallback.js     # Dữ liệu dự phòng khi mở trực tiếp file:// không lỗi CORS
│   ├── motion.js            # Hiệu ứng Motion.Lab + GSAP ScrollTrigger tiết chế
│   └── app.js               # Điều hướng 7 khu vực, gallery và Lightbox
├── LICENSE-MOTION-LAB.txt   # Giấy phép MIT cho các kỹ thuật tham chiếu từ Motion.Lab
└── README.md
```

## Cách mở xem

1. **Mở trực tiếp trên máy (Local):** Nhấp đúp vào `index.html` để mở bằng trình duyệt (không cần cài đặt thêm công cụ).
2. **Chạy qua Local Server:**
   ```bash
   npx serve .
   ```
3. **Đưa lên GitHub & bật GitHub Pages:**
   - Upload toàn bộ nội dung thư mục `go-dong-da/` lên repository GitHub của bạn.
   - Vào **Settings → Pages → Build and deployment**, chọn branch `main` và thư mục `/ (root)` để xuất bản website trực tuyến.

---
*made by PUMKIN.DEV*
