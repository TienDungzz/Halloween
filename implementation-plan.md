# Kế hoạch triển khai Halloween E-card

**Phase 7 đang kiểm chứng trên thiết bị thật.** Đã hoàn tất các kiểm tra tự động. Bản sửa di chuyển được đưa lên `main` sớm để thử trên Vercel. Chưa xác nhận sẵn sàng phát hành. Phòng [Gothic Moonlight v01](art/references/README.md) và ngoại cảnh [Đảo bay v01](art/references/island-v01/README.md) dùng ba [model GLB](art/models/README.md).

**Mục tiêu bản đầu** — Người gửi gắn 3–6 lời nhắn văn bản vào đồ vật trong một phòng và chia sẻ đường dẫn. Người nhận điều khiển bóng ma, khám phá theo thứ tự tùy ý và mở quà để thắp sáng cả phòng. Ảnh tải lên, ghi âm và phòng bổ sung để sau bản đầu.

Đánh dấu từng việc khi đã kiểm tra kết quả. Ghi bằng chứng kiểm thử hoặc ảnh đối chiếu cùng mã việc khi bàn giao. Cập nhật [nhật ký](CHANGELOG.md) cho mỗi đợt thay đổi.

## Phase 0 — Nền tảng đã có

- [x] 0.1 Thiết lập Vite, TypeScript, Three.js, cấu hình GLB và khóa phiên bản bằng npm.
- [x] 0.2 Kiểm tra kiểu, build và chạy thử trang giới thiệu tĩnh.
- [x] 0.3 Chuẩn bị sáu skill dự án và [bộ ảnh tham chiếu](art/references/README.md).

**Kết quả** — Có môi trường chạy trang tĩnh và tài liệu thiết kế. Chưa có cảnh 3D.

## Phase 1 — Chốt mockup 2D

- [x] 1.1 Đối chiếu [mockup gốc](art/references/room-v01-gothic.png) với góc trên và chính diện. Đánh dấu lối đi, điểm xuất phát, vùng tương tác và vị trí hộp quà.
- [x] 1.2 Chốt sáu món có thể chứa lời nhắn. Giữ bí ngô, sách, tranh, nến và thư. Chọn quả cầu trên bàn làm món thứ sáu. Hộp quà dành riêng cho lời chúc cuối.
- [x] 1.3 Thử khung hình dọc và ngang ở cả hai trạng thái sáng, tối. Kiểm tra người nhận nhìn thấy gợi ý đầu tiên và đọc được lời chúc cuối.
- [x] 1.4 Sau khi người dùng xác nhận, ghi tên phiên bản, đường dẫn ảnh, ngày duyệt và điều chỉnh vào [hồ sơ duyệt cảnh](art/references/README.md).

**Hoàn tất khi** có bản được duyệt và xác định được ảnh ưu tiên nếu các góc nhìn khác nhau.

## Phase 2 — Dữ liệu và quy tắc mở thiệp

Đã kiểm tra bằng `npm test` và `npm run build`. Hai tệp kiểm thử trong [src/ecard](src/ecard/) bao phủ 846 thứ tự đọc của ba thiệp mẫu (3, 5 và 6 món), đọc lặp, mở sớm, dữ liệu lỗi và các lượt đọc độc lập.

- [x] 2.1 Định nghĩa kiểu TypeScript cho phiên bản dữ liệu, tên hai bên, lời mở đầu, danh sách cặp ID vật thể và nội dung, lời chúc cuối.
- [x] 2.2 Kiểm tra dữ liệu đầu vào. Từ chối ID trùng, ID lạ, nội dung rỗng và số lời nhắn ngoài khoảng 3–6. Đồng bộ ID với 1.2 trước khi tích hợp.
- [x] 2.3 Viết logic lưu tập ID đã đọc, mở khóa khi đọc đủ và bật sáng khi mở quà. Tách tiến độ người nhận khỏi dữ liệu chia sẻ.
- [x] 2.4 Tạo thiệp mẫu 3, 5 và 6 món. Kiểm thử tự động các thứ tự đọc, đọc lặp, mở quà sớm và dữ liệu lỗi. Ghi lệnh chạy test vào README.

**Hoàn tất khi** các kiểm thử chạy độc lập với WebGL và đồ trang trí không ảnh hưởng tiến độ.

## Phase 3 — Thử một lượt khám phá bằng khối đơn giản

Bản chạy thử dùng [bố cục và tọa độ tiếp cận](src/room/layout.ts) của Gothic Moonlight. Xem [hướng dẫn chạy](README.md).

- [x] 3.1 Tạo scene, camera nghiêng, renderer và một vòng lặp. Xử lý đổi kích thước, ẩn tab và giải phóng tài nguyên.
- [x] 3.2 Dựng sàn, tường, vật cản và các điểm tương tác bằng khối tạm theo bố cục đã duyệt. Giới hạn camera trong phòng.
- [x] 3.3 Cho bóng ma di chuyển bằng WASD, phím mũi tên và chạm hoặc nhấp vào sàn. Kiểm tra đường đến từng món và va chạm ở góc hẹp.
- [x] 3.4 Thử vùng sáng quanh nhân vật, mở lời nhắn bằng phím E hoặc chạm, dừng di chuyển khi đọc và mở quà bằng dữ liệu mẫu.

**Hoàn tất khi** có thể chơi trọn một lượt với 3 món bằng cả bàn phím và cảm ứng. Thử tìm món đầu trong 5–10 giây kể cả khi bí ngô không chứa lời nhắn.

### Kết quả kiểm tra bản build Phase 3

- `npm test` đạt 35/35. Kiểm tra đường từ cửa và từng trạm đến cả bảy điểm, tránh vật cản, trượt dọc cạnh và hủy đường đi khi đổi điều khiển.
- Chromium với WebGL phần mềm, Playwright điều khiển bàn phím (960×660) và mô phỏng chạm (390×844) đều mở được ba lời nhắn và hộp quà. Mở thư đầu sau khoảng 2–4 giây kể từ khi tải bằng kịch bản biết trước vị trí, dù bí ngô không có nội dung. Cần đo lại với người mới ở Phase 7.
- Chạm ngang 844×390 mở đủ sáu món và hộp quà. Mẫu năm món đã thử đổi chiều, chạm sàn, dừng khi đọc, đọc lại và tải lại hai lần. Mỗi lần khởi tạo có một canvas và một vòng lặp.
- `npm run build` thành công. Vite cảnh báo tệp JS khoảng 587 kB sau rút gọn (151 kB gzip). Chromium ghi nhận khoảng 154 kB truyền qua mạng cho trang và tài nguyên khi mở mới trên Vite preview, chưa gồm GLB. Chưa đo FPS trên điện thoại thật.

## Phase 4 — Dựng và tích hợp model GLB

Giữ ID và lối đi của Phase 3, hiệu chỉnh vùng va chạm theo kích thước đồ vật đã dựng.

- [x] 4.1 Ghi kích thước, trục, điểm gốc, tên node, ID tương tác và dung lượng dự kiến của từng model. Thử xuất và tải lại một món bằng GLTFLoader.
- [x] 4.2 Dựng kiến trúc, vòm Gothic, cửa sổ trăng, sàn và phào trang trí. So sánh ảnh cùng góc camera với mockup đã duyệt.
- [x] 4.3 Dựng giá sách, lò sưởi, bàn ghế, thảm, các món chứa lời nhắn, hộp quà và bóng ma. Tách phần chuyển động khỏi phần tĩnh.
- [x] 4.4 Dùng lại vật liệu, nén khi có lợi và thay từng khối tạm bằng GLB. Kiểm tra texture, tỉ lệ, vùng chọn, va chạm và thời gian giải mã.

**Hoàn tất khi** cảnh tải đủ model, tổng GLB kể cả texture nhúng không quá 5 MB và mọi món vẫn tiếp cận được.

### Kết quả kiểm tra Phase 4

- **4.1** — [Thông số và cách dựng lại](art/models/README.md) gồm kích thước, điểm gốc, tên node và dung lượng. Sau `npm ci` trong thư mục sạch, `npm run models` tái tạo hai GLB khớp từng byte. Một lần đo GLTFLoader từ bộ nhớ trên Node.js 24 mất 6,18 ms cho bóng ma và 9,34 ms cho phòng, chưa gồm tải mạng.
- **4.2** — Đối chiếu [mockup 03](art/references/room-v01-gothic.png) với ảnh WebGL [tối](art/renders/phase-4-dark.png) và [sáng](art/renders/phase-4-lit.png) cùng vị trí camera. Giữ hai cửa sổ bên, sàn vát góc và vòm giữa. Viền vòm và bóng đổ được giản lược.
- **4.3** — 18 mesh trong phòng cùng một mesh bóng ma. Nắp quà, lửa lò và lửa nến có chuyển động riêng. Chromium ghi nhận 19 lệnh vẽ và 29.791 tam giác mỗi khung hình ở cả hai trạng thái. Sau khi giải phóng, số geometry do renderer theo dõi về 0.
- **4.4** — `npm run check:models` đạt, tổng 495.632 byte, dưới giới hạn 5.000.000 byte. `npm test` đạt 49/49, gồm đường đi, vùng va chạm và chọn trúng sáu món cùng hộp quà. `npm run build` thành công.
- **4.4** — Chromium trên Vite preview tải khoảng 673 kB khi mở mới. Playwright mở được hộp quà bằng bàn phím ở 960×660 (3 món) và chạm mô phỏng ở 390×844 (3 và 5 món), 844×390 (6 món). Đã thử đổi kích thước, đọc lại, chạm sàn và chặn tải GLB để kiểm tra bản văn bản. WebGL dùng SwiftShader, chưa kiểm chứng FPS trên điện thoại thật.

## Phase 5 — Ánh sáng và trải nghiệm người nhận

Đã chỉnh [vòm cửa sổ giữa](art/models/README.md) sau Phase 4. Cảnh mở đầu dùng cùng phòng và camera với lượt khám phá.

- [x] 5.0 Bổ sung cảnh “Bước vào nhà” trước khi khám phá. Camera bắt đầu ở cận cảnh cửa sổ tối, đi vào phòng rồi chuyển sang góc nghiêng từ trên cao theo bóng ma. Kiểm tra chuyển cảnh trên khung dọc và ngang, hỗ trợ bỏ qua và giảm chuyển động. Thử mục tiêu tìm món đầu trong 5–10 giây kể cả khi bí ngô không có lời nhắn.
- [x] 5.0a Mở rộng cảnh mở đầu theo [Đảo bay v01 đã duyệt](art/references/island-v01/README.md). Theo bóng ma đến nhà, mở cửa và qua ngưỡng cửa trước khi vào cảnh trong phòng. Chờ người xem chọn **Vào nhà** trước khi bắt đầu. Giữ thao tác bỏ qua và chế độ giảm chuyển động.
- [x] 5.1 Tạo vùng sáng di chuyển theo bóng ma. Giữ dấu sáng nhỏ ở món đã đọc và gợi hướng sau 15–20 giây không có tiến triển.
- [x] 5.2 Hiển thị lời nhắn dưới dạng văn bản an toàn. Hỗ trợ đóng, đọc lại, khôi phục tiêu điểm và tránh thao tác xuyên qua hộp thoại.
- [x] 5.3 Khi mở quà, lan ánh sáng từ bóng ma, bật lò sưởi và ánh trăng, lùi camera và hiện lời chúc. Hỗ trợ giảm chuyển động.
- [x] 5.4 Cung cấp chế độ đọc nhanh bằng HTML từ đầu, kể cả khi WebGL không khả dụng hoặc GLB tải lỗi.

**Hoàn tất khi** cảnh chỉ sáng toàn bộ sau khi mở quà, đọc lại không tăng tiến độ và mọi nội dung vẫn đọc được khi tắt WebGL.

### Kết quả kiểm tra 5.0 trước khi thêm đảo bay

- [Cận cửa sổ](art/renders/entrance-window.jpg) → [bóng ma xuất hiện](art/renders/entrance-ghost.jpg) → [điều khiển](art/renders/entrance-play.jpg). Camera bắt đầu từ mặt trong cửa sổ, lùi vào phòng và nâng lên trong 3,5 giây sau khi tải. Cảnh dùng hai GLB hiện có.
- `npm test` đạt 57/57. Kiểm tra thời lượng, bỏ qua, khung hình và đường bay tới một món có lời nhắn với cả 42 tổ hợp từ 3 đến 6 món. `npm run build` thành công.
- Trên Vite preview, Chromium dùng SwiftShader tải khoảng 743 kB khi mở mới. Playwright đo từ lúc điều hướng đến khi hộp thoại đầu tiên xuất hiện, đợi 0,85 giây sau khi nút tương tác xuất hiện rồi gửi phím E hoặc chạm. Mẫu 3 món mở phong thư sau 5,6 giây ở 960×660 và 6,5 giây ở 390×844. Mẫu 6 món mở bí ngô sau 7,3 giây ở 844×390. Kịch bản biết trước vị trí nút. Cần đo lại với người mới trên điện thoại thật ở Phase 7.
- Đã thử bỏ qua bằng chạm, Esc và Tab rồi Enter, đổi hướng màn hình, bật giảm chuyển động từ đầu hoặc giữa cảnh và tắt WebGL. Tải lại vẫn có một canvas và một vòng lặp. Mẫu 6 món mở quà rồi đọc lại nến, tiến độ giữ nguyên 6/6.

### Kết quả kiểm tra 5.0a

- Sau khi thêm nút **Vào nhà**, thời gian ngắm đảo tùy người xem. Tính mục tiêu 5–10 giây từ thao tác bắt đầu. Các số đo từ khi tải trang bên dưới thuộc phiên bản tự phát trước đó.
- Bản có nút chờ đạt 65/65 kiểm thử và build thành công. Đã thử chờ 9 giây, bấm Enter và Space, chạm nút hoặc cảnh, xoay màn hình, bỏ qua và bật giảm chuyển động trên Chromium mô phỏng.

- Từ [đảo bay](art/renders/island-wide.jpg), bóng ma [mở cửa](art/renders/island-door.jpg) rồi [bay vào phòng](art/renders/island-threshold.jpg). Đã kiểm tra cả [bố cục dọc](art/renders/island-phone.jpg). Ngoại cảnh và đoạn qua cửa dài 4,6 giây, camera trong phòng chạy tiếp 2,25 giây.
- `npm run check:models` đạt với 1.022.160 byte cho ba GLB. `npm test` đạt 63/63. Kiểm tra thêm bản lề, đường bay, khung hình và tính liên tục của camera. `npm run build` thành công.
- Chromium dùng SwiftShader trên Vite preview tải khoảng 1,20 MB. Cùng cách đo với 5.0, mẫu 3 món mở phong thư sau 8,8 giây ở 960×660 và 9,5 giây ở 390×844. Mẫu 6 món mở bí ngô sau 9,7 giây ở 844×390. Đây là số đo tự động trên máy đám mây. Chưa đo trên điện thoại thật.
- Bỏ qua bằng chạm, Esc, Tab rồi Enter và bật giảm chuyển động giữa cảnh đều đưa tới món đầu. Đã thử xoay màn hình và tải lại. Bật giảm chuyển động từ đầu không tải đảo. Chặn riêng tệp đảo vẫn xem được cảnh trong phòng và đọc thiệp. Tắt WebGL vẫn có bản văn bản.

### Kết quả kiểm tra 5.1–5.4

- **5.1** — [Gợi ý phong thư](art/renders/phase-5-hint.jpg) sau 16 giây khám phá. Thời gian đọc hộp thoại được loại khỏi bộ đếm. Mỗi món đã đọc giữ một quầng sáng. Khi đọc đủ, gợi ý chuyển sang hộp quà.
- **5.2** — Thử phím E, Esc, chạm, đọc lại và xoay màn hình khi đang đọc. Hộp thoại chặn thao tác với phòng và trả tiêu điểm về nút đã dùng. Đọc lại giữ nguyên tiến độ.
- **5.3** — [Mở quà](art/renders/phase-5-wave.jpg) rồi [ngắm phòng](art/renders/phase-5-lit.jpg). Mẫu ba món ở 960×660 chạy hoạt cảnh 2,2 giây. Mẫu sáu món ở 390×844 với giảm chuyển động hiện lời chúc ngay. Mở lại quà giữ nguyên phòng sáng.
- **5.4** — [Đọc nhanh trên màn hình dọc](art/renders/phase-5-reader.jpg) dùng cùng nội dung với bản HTML khi tắt WebGL hoặc khi chặn riêng GLB phòng hay bóng ma. Thử ở 390×844 và 844×390, cuộn được đến chữ ký. Chặn riêng GLB đảo vẫn cho phép vào phòng.
- `npm test` đạt 75/75. `npm run build` và `npm run check:models` thành công. Ba GLB giữ nguyên 1.022.160 byte và 61.181 tam giác. Trên Vite preview, Chromium dùng SwiftShader tải khoảng 1,21 MB cho lượt 3D mới và 13 kB với `?mode=read`. Bản HTML không yêu cầu GLB. Kích thước tải lấy từ Performance API. Cần đo hiệu năng trên điện thoại thật ở Phase 7.

## Phase 6 — Tạo thiệp và chia sẻ

### Quyết định 6.1 trước khi triển khai

- Giữ triển khai tĩnh trên Vercel. Thiệp văn bản ngắn được kiểm tra bằng `parseCard`, đóng gói với hạn đọc tùy chọn, nén gzip rồi chuyển sang Base64URL. Đường dẫn `/?card=1#…` có dấu hiệu riêng để báo lỗi nếu ứng dụng nhắn tin cắt mất phần sau dấu `#`. Giới hạn liên kết 4.096 ký tự và dữ liệu sau giải nén 16 KiB. Báo lỗi nếu vượt giới hạn, giữ nguyên bản nháp.
- Phần sau dấu `#` không đi trong yêu cầu HTTP. Ứng dụng không ghi nội dung vào log, cơ sở dữ liệu hay bộ nhớ lưu trữ của trình duyệt. Ai có liên kết đều có thể đọc, sửa hoặc chuyển tiếp. Dữ liệu không được mã hóa bảo mật và có thể nằm trong lịch sử trình duyệt hoặc ứng dụng nhắn tin.
- Mặc định không hết hạn. Có thể chọn 7 hoặc 30 ngày kể từ khi tạo liên kết. Trình duyệt kiểm tra thời gian khi mở. Hạn đọc chỉ mang tính nhắc nhở, không xóa bản sao hay ngăn sửa dữ liệu. Không thể thu hồi đường dẫn đã gửi. Nếu cần kiểm soát truy cập, thu hồi hoặc nội dung dài, cần dịch vụ lưu thiệp theo mã định danh.
- Xem trước dùng chính đường dẫn nhận thiệp trong khung riêng. Mỗi lần mở tạo phiên đọc mới. Bản nháp nằm trong biểu mẫu cho đến khi rời trang hoặc tải lại.

### Công việc

- [x] 6.1 Chọn cách lưu và truyền thiệp theo độ dài nội dung, quyền truy cập, thời hạn lưu và khả năng thu hồi. Ghi quyết định trước khi triển khai liên kết.
- [x] 6.2 Tạo biểu mẫu chọn món, nhập lời nhắn, báo lỗi tại từng trường và giữ dữ liệu khi quay lại chỉnh sửa.
- [x] 6.3 Dùng cùng màn hình người nhận để xem trước. Tách tiến độ xem thử khỏi lượt mở thiệp thật.
- [x] 6.4 Tạo và sao chép đường dẫn. Xử lý liên kết lỗi hoặc hết hạn, tránh ghi nội dung riêng tư vào nhật ký.

**Hoàn tất khi** mở liên kết trên thiết bị khác cho đúng tên, đúng lời nhắn và tiến độ ban đầu bằng 0.

### Kết quả kiểm tra 6.1–6.4

- `npm test` đạt 90/90 và `npm run build` thành công. Kiểm tra giới hạn dữ liệu giải nén, ký tự tiếng Việt, emoji, thời hạn, đường dẫn hỏng và tiến độ phiên mới.
- Trên Chromium với Vite preview, tạo thiệp [3 món ở 1240×810](art/renders/phase-6-create.jpg) và [6 món ở 390×844](art/renders/phase-6-messages.jpg). Thử lỗi từng trường, bỏ chọn rồi chọn lại, quay lại sửa và thử trang hẹp 320 px. Thử sao chép thành công và sao chép thủ công khi trình duyệt chặn.
- Đọc một món trong bản xem trước rồi mở liên kết ở ngữ cảnh trình duyệt độc lập với kích thước màn hình khác. Đúng hai tên, từng lời nhắn, lời chúc và tiến độ 0/3 hoặc 0/6. Đã thử bản HTML, thiệp 4 món, đổi liên kết trong cùng tab, link thiếu dữ liệu và hết hạn. Kiểm tra lại mở quà và đọc lại ở thiệp mẫu 3 và 6 món.
- Theo Performance API, trang soạn tải khoảng 315 kB khi chưa có cache, gồm ảnh đảo bay dựng từ GLB của dự án. Chỉ khi xem trước mới cần cảnh 3D. Trang mẫu 3D tải khoảng 1,21 MB. Kiểm tra tự động dùng SwiftShader trên máy đám mây. Thử chuyển liên kết qua ứng dụng nhắn tin và mở trên điện thoại thật thuộc Phase 7.

## Phase 7 — Kiểm thử và phát hành

Xem [hướng dẫn kiểm tra, triển khai và khôi phục](release.md). Các mục còn mở cần số đo trên điện thoại thật và quan sát người nhận lần đầu.

- [x] 7.1 Chạy `npm ci`, kiểm thử Phase 2, `npm run build` và `npm run preview`. Kiểm tra lỗi console và tài nguyên tải thất bại.
- [ ] 7.2 Thử tạo, gửi và đọc thiệp 3 và 6 món trên máy tính và điện thoại thật. Kiểm tra xoay màn hình, tiếng Việt dài, mạng chậm, đọc nhanh và mở lại.
- [ ] 7.3 Đo tải khi tắt cache, FPS lúc tối và sáng, bộ nhớ sau nhiều lượt. Ghi thiết bị, trình duyệt và kết quả theo [ngân sách dự án](README.md). Mục tiêu tải đầu ≤ 4 MB, tổng ≤ 8 MB, mobile ≥ 30 FPS.
- [ ] 7.4 Thử với người nhận lần đầu, ghi thời gian tìm món đầu và hoàn thành thiệp. Mục tiêu 2–3 phút cho cả lượt. Điều chỉnh gợi ý nếu người dùng bị kẹt.
- [x] 7.5 Sửa lỗi chặn luồng, kiểm tra lại, ghi giới hạn còn tồn tại và chuẩn bị hướng dẫn triển khai, khôi phục phiên bản trước.

**Sẵn sàng phát hành khi** luồng gửi nhận và đọc nhanh đã đạt trên thiết bị mục tiêu, có số đo đối chiếu ngân sách và không còn lỗi làm mất hoặc hiển thị sai lời nhắn.

### Kết quả kiểm tra Phase 7 trên máy đám mây

**7.1 và 7.2** — Debian 13, 4 CPU theo hạn mức, Node.js 24.22.3, Chromium 156.0.8078.79, SwiftShader. Đã cài sạch với `npm ci`, chạy `npm test` đạt 105/105, `npm run check:models`, `npm run build` và `npm run preview`. Không có lỗi console hay tài nguyên tải thất bại trong các lượt kiểm tra trình duyệt cuối.

- `npm run test:browser` kiểm tra hai chiều giữa phiên máy tính 1024×680 và phiên cảm ứng mô phỏng 390×844. Kịch bản chức năng dùng giảm chuyển động và DPR 0,65. Thiệp 3 món được mở trên mạng giả lập 1,5 Mbps, độ trễ 150 ms và xoay sang 844×390. Thiệp 6 món đi chiều ngược lại.
- Kiểm tra tên dài 40 ký tự, tiếng Việt, emoji, xuống dòng và nội dung có thẻ HTML. Bản xem trước đã đọc một món, người nhận bắt đầu từ 0, đọc đủ nội dung theo thứ tự khác, mở quà rồi đọc lại. Tải lại về 0, bản HTML có đủ nội dung, liên kết bị cắt hiện thông báo lỗi. Chưa chuyển qua ứng dụng nhắn tin trên hai thiết bị thật.

**7.3** — `npm run test:profile` chạy bản mẫu 3 món có số đo, bật chuyển động, tắt cache, khung 390×844, canvas 390×730 và DPR 1.

| Hạng mục | Kết quả |
| --- | --- |
| Tải qua mạng trước khi điều khiển | 1.210.501 byte theo Performance API, dưới 4 MB |
| Ba GLB trên đĩa | 1.022.160 byte, 61.181 tam giác |
| Toàn bộ tệp trong `dist` trước nén HTTP | 2.036.943 byte, dưới 8 MB |
| Phòng tối, 20 khoảng khung liên tiếp | 1,40 FPS, 712,47 ms/khung |
| Phòng sáng, 20 khoảng khung liên tiếp | 1,55 FPS, 644,97 ms/khung |
| Three.js khi ở trong phòng | 19 draw calls, 30.153 tam giác, 19 geometry và 0 texture |
| Heap JavaScript sau thu gom rác qua 3 lượt | 4.581.228 → 4.604.824 → 4.617.216 byte |

Ba lượt đi qua phong thư, sách, nến và hộp quà trong cùng phiên. Số geometry và texture giữ nguyên. Heap tăng khoảng 36 kB, cần đo lâu hơn để kết luận. Ở phép thử ban đầu, hạ DPR từ 1 xuống 0,65 làm tốc độ cảnh tối trên SwiftShader tăng từ 2,53 lên 3,46 FPS. Không hạ mặc định độ phân giải của người nhận. Kết quả dựng hình bằng CPU thấp hơn 30 FPS và dao động theo tải máy. Vẫn cần đo trên GPU điện thoại.

**7.4 và 7.5** — Người dùng báo phải thử cả bốn hướng để thoát khỏi vật cản. Đã đóng khe cụt giữa ghế và tường trái, thêm trượt sang mép trống khi giữ một phím, chia bước nhỏ cho khung hình chậm. Quét bốn hướng trên lưới cách nhau 0,2 đơn vị trong phòng và thử tại sáu món cùng hộp quà. Đã sửa thêm lỗi sự kiện đóng hộp thoại hủy lệnh di chuyển vừa nhập. Thử đóng phong thư rồi chọn sách ngay trong cùng lượt xử lý, trước khi sửa dừng ở 1/3, sau khi sửa hiện sách ở 2/3.

Chưa có thời gian tìm món đầu và mở quà của người nhận mới. Kịch bản đo FPS cố ý đứng chờ và biết trước vị trí vật thể nên không dùng thời lượng đó để đánh giá trải nghiệm 2–3 phút. Giữ gợi ý sau 16 giây cho đến khi có quan sát thực tế.
