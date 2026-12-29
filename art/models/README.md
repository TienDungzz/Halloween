# Gothic Moonlight v01 — Mô hình 3D

Cảnh dựng theo [mockup 03 đã duyệt](../references/README.md). Hai ảnh cận cảnh dưới đây chụp phần cửa sổ giữa từ cùng góc camera khám phá, khi bóng ma đứng ở cửa vào. [Toàn cảnh tối](../renders/phase-4-dark.png) và [toàn cảnh sáng](../renders/phase-4-lit.png) lưu lại phiên bản trước khi chỉnh cửa sổ ở cuối Phase 4.

| Khám phá | Sau khi mở quà |
| --- | --- |
| ![Vòm cửa khi phòng tối](../renders/moon-window-dark.png) | ![Vòm cửa khi phòng sáng](../renders/moon-window-lit.png) |

Đối chiếu với [cảnh sáng tham chiếu](../references/gothic-v01/lit.png), vòm trăng nằm trên trục giữa thảm và cửa, kệ ở trái, lò sưởi ở phải. Hai cửa sổ bên và sàn vát góc theo [mockup gốc](../references/room-v01-gothic.png). Mô hình giản lược hoa văn, vân gỗ và bóng đổ để giữ dung lượng nhỏ. Ánh sáng, vân gỗ và bóng tiếp xúc do [shader](../../src/room/view.ts) tạo nên khi chạy web.

## Ngoại cảnh Đảo bay v01

[Cảnh mở đầu đã duyệt](../references/island-v01/README.md) dùng [địa hình và đồ sân](island.mjs) cùng [ngôi nhà và cửa](cottage.mjs). So với mockup, [ảnh chụp WebGL](../renders/island-wide.jpg) có đá góc cạnh hơn, ít chi tiết trên mái và mây giản lược. Đảo bay và căn phòng dùng chung [nền trời sao, dơi và rừng thông](../../src/night.ts). Trăng khuyết và sương tím được vẽ bằng [CSS](../../src/style.css).

[Chuyển động](../../src/room/porch.ts) dùng cùng camera và bóng ma với nội thất. GLB ngoại cảnh được phóng 1,55 lần và dịch đến (0, −0,31, 5,3) để ngưỡng cửa ngang sàn. Cửa xoay quanh bản lề trái. [Shader](../../src/room/island.ts) tạo ánh sáng qua cửa. Sau 4,6 giây hoặc khi bỏ qua, trang giải phóng ngoại cảnh và hai tay tạm của bóng ma.

## Tạo và kiểm tra

Ba tệp GLB đã có sẵn trong [src/models](../../src/models/). Sau `npm ci`, dùng Node.js để thực hiện các bước sau khi thay đổi thiết kế.

1. Sửa hình học trong [house.mjs](house.mjs), [moon-window.mjs](moon-window.mjs), [furniture.mjs](furniture.mjs), [keepsakes.mjs](keepsakes.mjs), [island.mjs](island.mjs), [cottage.mjs](cottage.mjs) hoặc [ghost.mjs](ghost.mjs). [build.mjs](build.mjs) đặt vị trí và góc xoay từng node. Các chi tiết cùng node được gộp thành một mesh.
2. Chạy `npm run models` để dựng lại bằng Three.js và xuất qua glTF Transform. [Trình xuất](export.mjs) kiểm tra GLB gốc, chỉ giữ bản nén Meshopt nếu nhỏ hơn, rồi thử tải bằng GLTFLoader trước khi ghi đè các tệp.
3. Chạy `npm run check:models` để kiểm tra các tệp trên đĩa và tổng dung lượng. Khronos glTF Validator kiểm tra cấu trúc. GLTFLoader cùng MeshoptDecoder giải mã để kiểm tra tên node, hình học, chỉ số đỉnh, pháp tuyến và màu.
4. Khi di chuyển đồ vật, cập nhật [vùng va chạm và điểm tiếp cận](../../src/room/layout.ts), vị trí vùng sáng trong shader nếu cần, rồi chạy `npm test` và `npm run build`. Commit cả mã dựng và GLB tương ứng.

| Tệp | Gốc (byte) | Sau nén (byte) | Tam giác |
| --- | ---: | ---: | ---: |
| room.glb | 1.395.800 | 543.504 | 28.521 |
| ghost.glb | 42.252 | 20.472 | 1.632 |
| island.glb | 1.091.756 | 458.184 | 31.028 |
| **Tổng** | **2.529.808** | **1.022.160** | **61.181** |

Mỗi GLB dùng chung một vật liệu và lưu màu tại đỉnh (`COLOR_0`). Tổng giới hạn là 5.000.000 byte. Sau cảnh mở đầu, phòng và bóng ma dùng 19 lệnh vẽ mỗi khung hình, không tải texture. Các ảnh đối chiếu và mã dựng nằm ngoài gói web.

## Tọa độ và tương tác

Quy ước một đơn vị tương ứng một mét trong cảnh cách điệu. Gốc phòng nằm giữa mặt sàn. Trục +X hướng sang phải, +Y lên trên, +Z về cửa vào. Kích thước tính theo hộp bao dọc trục thế giới sau khi xoay, làm tròn tới 0,01. Tọa độ gốc là vị trí node khi vừa tải xong.

`ghost` thuộc ghost.glb, có gốc cục bộ ở giữa thân và được đặt lơ lửng quanh Y = 1 lúc chạy. Ba node `island`, `cottage`, `door` thuộc island.glb. Các node còn lại thuộc room.glb. Sáu ID lời nhắn trùng tên node `pumpkin`, `letter`, `crystal`, `book`, `painting`, `candles`. Chọn `flames` tương đương chọn `candles`. Chọn `giftLid` tương đương chọn `gift`, chỉ dành cho lời chúc cuối. Nắp hộp, lửa lò và lửa nến chuyển động độc lập.

| Node | Kích thước X × Y × Z | Gốc X, Y, Z |
| --- | --- | --- |
| `island` | 9.38 × 6.59 × 7.92 | 0, 0, 0 |
| `cottage` | 6.44 × 8.12 × 5.86 | 0, 0, 0 |
| `door` | 1.54 × 2.12 × 0.42 | −0.76, 0.2, 0 |
| `ghost` | 1.33 × 1.31 × 1.40 | 0, 0, 0 |
| `floor` | 11.91 × 0.59 × 9.89 | 0, 0, 0 |
| `walls` | 12.19 × 6.94 × 8.25 | 0, 0, 0 |
| `windows` | 11.47 × 5.03 × 5.33 | 0, 0.35, -4.47 |
| `shelf` | 3.10 × 4.65 × 1.79 | -4, 0, -3.65 |
| `book` | 1.59 × 0.85 × 0.82 | -3.925, 1.421, -3.23 |
| `hearth` | 3.12 × 2.44 × 1.80 | 4, 0, -3.65 |
| `fire` | 1.24 × 1.15 × 0.61 | 4, 0.27, -3.62 |
| `candles` | 1.00 × 0.94 × 0.84 | 4.635, 1.818, -3.55 |
| `flames` | 0.85 × 0.80 × 0.69 | 4.635, 1.818, -3.55 |
| `painting` | 1.90 × 2.14 × 0.26 | 3.71, 3.13, -4.41 |
| `desk` | 2.28 × 2.20 × 1.68 | -4.36, 0, 1.45 |
| `stool` | 0.83 × 0.81 × 0.83 | -3.9, 0, 2.65 |
| `letter` | 1.16 × 0.14 × 0.97 | -3.94, 1.268, 1.56 |
| `crystal` | 0.68 × 0.93 × 0.68 | -4.92, 1.234, 1.48 |
| `pumpkin` | 1.17 × 1.35 × 1.09 | 1.94, 0, 3.32 |
| `rug` | 5.02 × 0.12 × 5.02 | 0, 0, 0 |
| `gift` | 1.46 × 0.83 × 1.42 | 0, 0, 0 |
| `giftLid` | 1.58 × 0.65 × 1.58 | 0, 0.846, 0 |
