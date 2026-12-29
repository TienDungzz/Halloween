# Kế hoạch triển khai Halloween E-card

**Phase 3 đã hoàn tất. Tiếp theo là Phase 4.** [Gothic Moonlight v01](art/references/README.md) đã được duyệt. Giữ đường đi và ID tương tác đã thử khi thay khối tạm bằng GLB.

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

Bắt đầu khi Phase 3 xác nhận được tỉ lệ và lối đi.

- [ ] 4.1 Ghi kích thước, trục, điểm gốc, tên node, ID tương tác và dung lượng dự kiến của từng model. Thử xuất và tải lại một món bằng GLTFLoader.
- [ ] 4.2 Dựng kiến trúc, vòm Gothic, cửa sổ trăng, sàn và phào trang trí. So sánh ảnh cùng góc camera với mockup đã duyệt.
- [ ] 4.3 Dựng giá sách, lò sưởi, bàn ghế, thảm, các món chứa lời nhắn, hộp quà và bóng ma. Tách phần chuyển động khỏi phần tĩnh.
- [ ] 4.4 Dùng lại vật liệu, nén khi có lợi và thay từng khối tạm bằng GLB. Kiểm tra texture, tỉ lệ, vùng chọn, va chạm và thời gian giải mã.

**Hoàn tất khi** cảnh tải đủ model, tổng GLB kể cả texture nhúng không quá 5 MB và mọi món vẫn tiếp cận được.

## Phase 5 — Ánh sáng và trải nghiệm người nhận

Cần cảnh đã tích hợp ở Phase 4.

- [ ] 5.1 Tạo vùng sáng di chuyển theo bóng ma. Giữ dấu sáng nhỏ ở món đã đọc và gợi hướng sau 15–20 giây không có tiến triển.
- [ ] 5.2 Hiển thị lời nhắn dưới dạng văn bản an toàn. Hỗ trợ đóng, đọc lại, khôi phục tiêu điểm và tránh thao tác xuyên qua hộp thoại.
- [ ] 5.3 Khi mở quà, lan ánh sáng từ bóng ma, bật lò sưởi và ánh trăng, lùi camera và hiện lời chúc. Hỗ trợ giảm chuyển động.
- [ ] 5.4 Cung cấp chế độ đọc nhanh bằng HTML từ đầu, kể cả khi WebGL không khả dụng hoặc GLB tải lỗi.

**Hoàn tất khi** cảnh chỉ sáng toàn bộ sau khi mở quà, đọc lại không tăng tiến độ và mọi nội dung vẫn đọc được khi tắt WebGL.

## Phase 6 — Tạo thiệp và chia sẻ

Có thể làm biểu mẫu sau Phase 2. Tích hợp xem trước sau Phase 5.

- [ ] 6.1 Chọn cách lưu và truyền thiệp theo độ dài nội dung, quyền truy cập, thời hạn lưu và khả năng thu hồi. Ghi quyết định trước khi triển khai liên kết.
- [ ] 6.2 Tạo biểu mẫu chọn món, nhập lời nhắn, báo lỗi tại từng trường và giữ dữ liệu khi quay lại chỉnh sửa.
- [ ] 6.3 Dùng cùng màn hình người nhận để xem trước. Tách tiến độ xem thử khỏi lượt mở thiệp thật.
- [ ] 6.4 Tạo và sao chép đường dẫn. Xử lý liên kết lỗi hoặc hết hạn, tránh ghi nội dung riêng tư vào nhật ký.

**Hoàn tất khi** mở liên kết trên thiết bị khác cho đúng tên, đúng lời nhắn và tiến độ ban đầu bằng 0.

## Phase 7 — Kiểm thử và phát hành

Cần hoàn tất luồng gửi và nhận ở Phase 6.

- [ ] 7.1 Chạy `npm ci`, kiểm thử Phase 2, `npm run build` và `npm run preview`. Kiểm tra lỗi console và tài nguyên tải thất bại.
- [ ] 7.2 Thử tạo, gửi và đọc thiệp 3 và 6 món trên máy tính và điện thoại thật. Kiểm tra xoay màn hình, tiếng Việt dài, mạng chậm, đọc nhanh và mở lại.
- [ ] 7.3 Đo tải khi tắt cache, FPS lúc tối và sáng, bộ nhớ sau nhiều lượt. Ghi thiết bị, trình duyệt và kết quả theo [ngân sách dự án](README.md). Mục tiêu tải đầu ≤ 4 MB, tổng ≤ 8 MB, mobile ≥ 30 FPS.
- [ ] 7.4 Thử với người nhận lần đầu, ghi thời gian tìm món đầu và hoàn thành thiệp. Mục tiêu 2–3 phút cho cả lượt. Điều chỉnh gợi ý nếu người dùng bị kẹt.
- [ ] 7.5 Sửa lỗi chặn luồng, kiểm tra lại, ghi giới hạn còn tồn tại và chuẩn bị hướng dẫn triển khai, khôi phục phiên bản trước.

**Sẵn sàng phát hành khi** luồng gửi nhận và đọc nhanh đã đạt trên thiết bị mục tiêu, có số đo đối chiếu ngân sách và không còn lỗi làm mất hoặc hiển thị sai lời nhắn.
