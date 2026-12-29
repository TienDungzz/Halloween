# Nhật ký thay đổi

## 2026-12-29

- Sửa lỗi bóng ma đứng yên khi giữ một phím hướng vào đồ vật. Bóng ma lướt theo mép trống, tránh khe cụt giữa ghế và tường trái. Tách bước di chuyển khi khung hình chậm và giữ lệnh mới nếu người nhận chọn món ngay sau khi đóng lời nhắn.
- Thêm chế độ `?qa=1` để xem số đo tại máy, các kiểm thử va chạm và hai lệnh kiểm tra trình duyệt, tải, bộ nhớ, FPS. Playwright chỉ dùng khi phát triển.
- Cập nhật trạng thái Phase 7, kết quả chạy thử, hướng dẫn kiểm tra trên điện thoại, triển khai Vercel và khôi phục bản trước trong `release.md`.

- Hoàn tất Phase 6. Thêm **Tạo thiệp** với ba bước, chọn 3–6 món, báo lỗi từng ô và giữ nội dung khi quay lại sửa. Bản xem trước dùng màn hình người nhận với tiến độ riêng. Khi bật giảm chuyển động, cảnh đứng yên không cần vẽ lại liên tục.
- Thêm liên kết chứa nội dung thiệp sau dấu `#`, sao chép tự động hoặc thủ công, hạn đọc tùy chọn 7 hoặc 30 ngày. Báo lỗi khi link hỏng hoặc hết hạn. Không dùng dịch vụ lưu thiệp.
- Cập nhật README và kế hoạch với hướng dẫn gửi thiệp, giới hạn quyền riêng tư, ảnh màn hình và kết quả kiểm thử Phase 6.

- Hoàn tất Phase 5. Món đã đọc giữ một quầng sáng. Sau 16 giây chưa có tiến triển, ngôi sao gợi ý món tiếp theo. Mở quà lần đầu làm sáng dần cả phòng và lùi camera trước khi hiện lời chúc. Hỗ trợ giảm chuyển động.
- Thêm **Đọc nhanh** từ màn hình đầu và đường dẫn `?mode=read` để đọc toàn bộ thiệp bằng HTML. Tự hiện bản này khi thiếu WebGL 2 hoặc khi phòng hay bóng ma tải lỗi. Hộp thoại giữ tiến độ khi đọc lại, chặn thao tác với cảnh và trả tiêu điểm khi đóng.
- Cập nhật hướng dẫn chơi, ảnh minh họa và kết quả kiểm tra các mục 5.1–5.4 trong kế hoạch triển khai.

- Dùng chung nền trời đêm với trăng khuyết, sao, dơi, sương tím và rừng thông cho đảo bay và căn phòng. Giữ nền cố định khi cửa mở và khi chọn **Bỏ qua**.

- Giữ toàn cảnh đảo bay đến khi người xem chọn **Vào nhà**, chạm vào cảnh hoặc nhấn Enter hay Space. Dừng vẽ lại khi chờ để tiết kiệm tài nguyên. Vẫn có thể bỏ qua ngay và dùng chế độ giảm chuyển động.

- Hoàn tất 5.0a theo Đảo bay v01 đã duyệt. Bóng ma mở cửa chính và bay vào phòng Gothic Moonlight. Cảnh dài 6,85 giây, hỗ trợ bỏ qua, giảm chuyển động và dùng đoạn trong phòng khi đảo tải lỗi.
- Bổ sung model đảo bay, sáu kiểm thử và ảnh WebGL ngang, dọc. Ba GLB có tổng dung lượng 1.022.160 byte.
- Thêm bốn [mockup Đảo bay v01](art/references/island-v01/README.md) cho cảnh bóng ma đến đảo, mở cửa và bay vào phòng.
- Hoàn tất 5.0 với cảnh “Bước vào nhà” dài 3,5 giây, nút bỏ qua, phím Esc và hỗ trợ giảm chuyển động. Bóng ma dừng gần món có lời nhắn trước khi người nhận điều khiển.
- Thêm tám kiểm thử cho cảnh mở đầu. Cập nhật README, lưu ba ảnh chuyển cảnh và ghi kết quả kiểm tra trong kế hoạch.
- Dựng lại cửa sổ Gothic ở giữa phòng với bốn ô kính, ba hoa văn bốn cánh, trăng khuyết và mây nhiều lớp. Căn lại bốn vệt sáng trên sàn. Hai GLB có tổng dung lượng 563.976 byte.
- Cập nhật [ảnh cận cảnh và thông số](art/models/README.md). Ghi cảnh camera đi vào nhà là việc chưa thực hiện ở mục 5.0 trong kế hoạch.
- Hoàn tất Phase 4 với hai model GLB Gothic Moonlight tổng cộng 495.632 byte. Thay khối tạm, đồng bộ vùng chọn và va chạm, thêm chuyển động cho nắp hộp và lửa. Hiển thị thiệp dạng văn bản nếu tải model lỗi.
- Thêm lệnh dựng, kiểm tra GLB và 14 kiểm thử về dung lượng, hình học và tương tác. Cập nhật [tài liệu model và ảnh chụp cảnh](art/models/README.md) cùng kết quả kiểm tra Phase 4 trong kế hoạch.
- Hoàn tất Phase 3 với phòng Gothic Moonlight bằng khối tạm Three.js, bóng ma điều khiển bằng phím hoặc chạm, tìm đường tránh vật cản, đọc thiệp và bật sáng khi mở quà. Thêm 10 kiểm thử di chuyển.
- Hoàn tất Phase 2 với dữ liệu thiệp v1, kiểm tra đầu vào, tiến độ riêng cho từng lượt đọc và quy tắc mở quà. Thêm ba thiệp mẫu cùng kiểm thử Vitest chạy bằng `npm test`.
- Hoàn tất Phase 1 với Gothic Moonlight v01, sáu điểm chứa lời nhắn và bản duyệt 2D ở bốn kích thước. Ghi quy trình nhánh theo phase.
- Thêm [kế hoạch triển khai](implementation-plan.md) với đầu việc, phụ thuộc và tiêu chí hoàn thành từng giai đoạn.
- Bổ sung sáu ảnh tham chiếu Gothic Moonlight trong `art/references/gothic-v01/`.
- Thêm ba mockup 2D v01 vào `art/references/`, mỗi bản gồm cảnh tối và cảnh sáng để duyệt.
- Thêm [bố cục nháp và tiêu chí duyệt mockup](art/references/README.md). Yêu cầu người dùng chốt cảnh trước khi dựng mô hình 3D.
- Thêm 6 skill Codex trong `.agents/skills/` và hướng dẫn sử dụng trong README.
- Thiết lập npm, Vite, TypeScript và Three.js, cấu hình nhập GLB và thêm trang giới thiệu tĩnh.
- Thêm `AGENTS.md` với quy tắc kiểm tra nhánh trước khi commit, giới hạn 60 dòng mỗi hàm và hướng dẫn cập nhật nhật ký.
- Tạo `CHANGELOG.md` để theo dõi thay đổi theo ngày, từ mới nhất đến cũ nhất.
- Ghi lại trong `README.md` ý tưởng thiệp Halloween 3D, hành trình khám phá căn phòng và mục tiêu dung lượng cho model GLB.
- Thêm `.gitignore` cho Vite và TypeScript, giữ các tệp GLB trong phạm vi quản lý của Git.
