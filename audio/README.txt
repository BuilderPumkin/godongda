THƯ MỤC ÂM THANH — DI TÍCH QUỐC GIA ĐẶC BIỆT GÒ ĐỐNG ĐA

1. Nhạc nền chính (dùng chung cho 4 trang chuyên đề):
   - bgm-heritage.mp3

2. Thuyết minh từng mục theo dây cảm ứng vô hình (sinh tự động bởi VieNeu-TTS v3 Turbo):
   - go-dong-da/audio/sections/<topicId>/00-intro.mp3
   - go-dong-da/audio/sections/<topicId>/01.mp3
   - go-dong-da/audio/sections/<topicId>/02.mp3
   - go-dong-da/audio/sections/<topicId>/03.mp3
   - go-dong-da/audio/sections/<topicId>/04.mp3

   Khi muốn đổi giọng hoặc clone giọng mới từ file ghi âm mẫu:
   Chạy trong thư mục tools/VieNeu-TTS:
     uv run python generate_godongda_audio.py --voice "<Tên giọng>" --overwrite
   hoặc:
     uv run python generate_godongda_audio.py --ref-audio "<đường dẫn mẫu .wav>" --overwrite

3. Kịch bản gốc nằm tại go-dong-da/data/narration-scripts.json; cấu hình phát tại go-dong-da/js/media-config.js.
