# 🥑 Tiệm Bơ Dạo Bước (Avocado Park 3D)

Không gian chữa lành **3D Cozy Pastel • Zero-Pressure Gamification** lấy bối cảnh **Công viên Thống Nhất (Hà Nội)** dựng bằng **Three.js 3D thực** (nạp cục bộ từ `vendor/three.module.min.js`, chạy cả khi offline lẫn trên GitHub Pages!), với nhân vật chính là bé **Bơ (Avocado)** đáng yêu.

## Tính năng nổi bật bản 3D

- **Thế giới 3D Công viên Thống Nhất (Three.js Local Bundle):** Bầu trời gradient động, mây bồng bềnh, chim bay, **Hồ Bảy Mẫu** gợn sóng rộng lớn (~300+ đơn vị chu vi), Cổng Trần Nhân Tông, Máy Gắp Thú 3D, Bảng Tin 3D, **cầu gỗ cong đi thẳng lên Đảo Hòa Bình**, Rừng Cọ, Vườn Hoa Giấy, Cổng Đại Cồ Việt, bến vịt đạp & đèn công viên bật sáng lúc hoàng hôn/đêm.
- **2 góc nhìn 3D & Camera tự do:** Nút đổi giữa **Sau lưng** (kiểu *A Short Hike*) và **Góc nghiêng 3D** (kiểu *Animal Crossing*); kéo chuột xoay góc nhìn, cuộn chuột zoom, và nút **Thu gọn ▶** thanh công cụ bên phải để ngắm trọn cảnh 3D!
- **Chữ bay trực tiếp từ đầu Bơ theo từng bước chân:** Mỗi ký tự Bơ gõ (kể cả tiếng Việt có dấu) bật lên ngay lập tức tại vị trí 3D trên đầu Bơ và trôi bồng bềnh phía sau theo nhịp đi của Bơ.
- **Trạm Dự Báo Thời Tiết Tâm Trạng 3D:** Nắng vàng, Nhiều mây (lá rơi 3D), Hoàng hôn tím–hồng, Đêm đom đóm quanh Đảo Hòa Bình (54 đom đóm phát sáng + sao + đèn vàng), Mưa phùn 3D (kèm âm thanh tổng hợp Web Audio API).
- **Cơ chế di chuyển lai 3D:**
  - **Gõ để bước (Typing-to-Walk):** Quán tính mượt mà `v = min(v + Δv, v_max)`, ma sát `0.94`. Gõ siêu nhanh (>7 phím/giây trong 5s) để **đạp xe đạp vịt 3D** hoặc **lướt quả bơ khổng lồ 3D** kèm vệt hạt cầu vồng!
  - **Khám phá tự do:** Phím mũi tên `↑ ↓ ← →` hoặc `WASD` di chuyển theo hướng camera (leo qua cầu gỗ lên Đảo Hòa Bình được luôn!).
- **Từ khóa phép thuật 3D:** `mưa / rain` (bật ô pastel 3D), `mèo / meow` (mèo 3D chạy tới vẫy đuôi), `mệt / ôm` (quả bơ khổng lồ 3D ôm chầm + bong bóng lời nhắn), `trà sữa / matcha` (ly đồ uống 3D mát lạnh).
- **Tương tác trực tiếp trong cảnh 3D (Raycasting):** Click thẳng vào 6 ghế đá bí mật, bé mèo đang ghé thăm, Máy Gắp Thú 3D, hoặc Bảng tin đầu cổng.
- **Tủ Đồ Chibi 3D (9 phụ kiện):** Đổi đồ trực tiếp gắn 3D trên người Bơ (ba lô quả bơ, mũ tai thỏ, vịt vàng đội đầu, kính râm, khăn choàng, biển *"Hôm nay tui rất xinh"*, vòng hoa, mũ nồi họa sĩ).
- **Đầy đủ công cụ đồng hành:** Sổ Tay Mèo, Máy nghe nhạc Walkman YouTube, Phiên Dạo Bước & Việc nhỏ (tối đa 5), Góc Hý Hoáy (xuất ảnh Polaroid), Quái Vật Ăn Muộn Phiền, Hũ Kẹo Ngọt, Sổ Tay & sao lưu JSON.

## Chạy cục bộ

```cmd
python -m http.server 8000 -d e:\HUST\SourceCode\avocado-park
```

Sau đó mở trình duyệt tại `http://localhost:8000` (nhấn `Ctrl + Shift + R` để tải lại sạch cache bản 3D mới!).

## Nhật ký tối ưu chất lượng (bản này)

- **Sửa lỗi chí mạng:** `Object.assign(mesh, { position })` làm sập toàn bộ khởi tạo cảnh 3D trên Three.js r160 (cảnh trắng). Đã thay bằng `position.set()`.
- **Ánh sáng/màu:** bù đơn vị ánh sáng vật lý của Three r155+ (cảnh trước đó tối ~3 lần), bỏ ACES tone-mapping để giữ màu pastel, camera nâng cao hơn để thấy trời.
- **Hiệu năng:** vùng đổ bóng bám theo Bơ (bóng nét hơn, rẻ hơn), tự giảm/tăng độ phân giải theo FPS, shadow map 1024 trên máy yếu/mobile, tắt antialias trên màn nhỏ, xử lý mất WebGL context, preload module, tải font không chặn render.
- **Responsive:** mobile có sidebar dạng bottom-sheet (mặc định thu gọn), HUD gọn, 100dvh, safe-area, touch target lớn.
- **Trợ năng:** focus trap + trả focus cho modal, aria-label/aria-pressed/aria-live, skip link, focus ring rõ, Esc chỉ đóng modal trên cùng, Space/Enter trên nút không còn bị "bắt" thành phím gõ, thả phím khi mất focus cửa sổ.
- **Độ bền:** màn hình loading, thông báo dự phòng khi không có WebGL (các công cụ khác vẫn chạy), meta SEO/OG/theme-color.

## Đợt 1 tính năng mới

- **Camera đỡ chóng mặt:** yaw camera đi theo Bơ chậm, có giới hạn tốc độ xoay.
- **Quái vật ăn muộn phiền:** tờ giấy vo tròn thành cục rồi được ném vào miệng quái vật.
- **Cây Hồng Mộng Mơ** (phía Bắc, gần cổng): cánh hoa rơi 3D + minigame hứng cánh hoa bằng giỏ (chuột/chạm/phím ← →).
- **Sân Xả Stress** (phía Tây): đấm bao cát, viết thứ làm bạn bực lên bao cát; bao cát 3D lắc theo từng cú đấm.
- **Các chị:** Chị Mận (cây hồng), Chị Bạc Hà (phía Nam), Chị Cam (Đảo Hòa Bình). Hội thoại có lựa chọn, độ thân thiết, hẹn đi dạo, xin kẹo, tặng quà.
- **Quầy Xiên Bẩn** của Cô Xiên (phía Đông Nam, gần Rừng Cọ): 8 món, xiên đầu tiên mỗi ngày được mời.
- **Vẽ Áo:** nút "Vẽ Áo" ở dock, vẽ họa tiết lên lưng áo của Bơ (tháo ba lô quả bơ trong Tủ Đồ để thấy rõ hơn).
- **Từ khóa mới:** gõ `đói` để được Cô Xiên mời thêm một món.
- Đến gần các điểm tương tác rồi nhấn `E`, hoặc click/chạm trực tiếp vào vật thể 3D.

## Đợt 2: hội thoại các chị, bơi lội, vịt đạp nước, tối ưu model

**Các chị (js/npc-stories.js)**
- **Chị Bạc Hà**: nhắn tin tâm tình (giao diện chat, chấm "đang nhập…", Bơ chọn câu trả lời). 4 cuộc trò chuyện mở dần theo độ thân thiết.
- **Chị Mận** ("Chiều Cuối Mùa Hồng") và **Chị Cam** ("Vòng Hồ Lúc Bình Minh"): visual novel hẹn hò. Mỗi tình huống chọn 1 trong 2–3 câu, dẫn đến **HE / OE / BE**. BE chỉ là bài học nhẹ nhàng về việc hỏi trước, tôn trọng ranh giới. Tiến trình + kết cục đã mở được lưu trong `extras.npc`.
- Muốn thêm kịch bản: sửa `STORIES` / `CHATS` trong `js/npc-stories.js` (node `{lines, choices:[{text,next|branch,love}]}`, node cuối có `end`).

**Nước & vịt đạp (js/water.js)**
- Bơ rơi xuống hồ sẽ tự **bơi chó** (chậm hơn, gợn sóng, tiếng tõm). Đảo, cầu, bến gỗ không tính là nước.
- **Bến Vịt Đạp** ở phía tây hồ: bấm E / chạm vào vịt để lên. W/S hoặc ↑/↓ đạp, A/D hoặc ←/→ lái, **E** để lên bờ khi cách bờ ≤ 9 đơn vị. Va bờ sẽ nảy nhẹ. Bỏ vịt giữa hồ 20 giây khi đi xa, vịt tự bơi về bến.
- Mô hình vịt mới (thân bụ, phao hồng, cánh, đuôi, má hồng, 2 bánh đạp quay).

**Tối ưu 3D (js/optimize.js)**
- `mergeStatic()` gộp cây, hoa, cổng tĩnh theo (ô không gian × vật liệu) → vẫn culling được. Mesh 1081 → 920, geometry 605 → 509, draw call mỗi khung 386 → 333, số tam giác giữ nguyên.
- Vịt gộp phần tĩnh theo vật liệu (chỉ giữ riêng 2 bánh đạp để quay).
