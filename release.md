# Kiểm tra và phát hành Halloween

## Chạy lại trên bản build

Dùng Node.js 24, npm và Chromium. Chạy từ thư mục gốc, dùng dữ liệu mẫu. Để kiểm tra luồng tạo và đọc thiệp, tránh sử dụng liên kết hoặc lời nhắn thật trong log, ảnh và báo cáo lỗi.

```sh
npm ci
npm test
npm run check:models
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Trong cửa sổ dòng lệnh khác, chạy lần lượt hai lệnh sau. Để trình duyệt đo độc lập, tránh chạy song song với kiểm thử khác.

```sh
npm run test:browser
npm run test:profile
```

- Nếu không có `/usr/bin/chromium`, đặt `CHROMIUM_PATH` tới tệp thực thi Chrome hoặc Chromium. Có thể dùng `npx playwright-core install chromium` để cài trình duyệt tương ứng. Dùng `PREVIEW_PORT` nếu đã chọn cổng khác.
- `test:browser` soạn và xem trước thiệp 3 và 6 món, sao chép, mở ở phiên độc lập, xoay màn hình, đọc nhanh, mở quà, đọc lại, tải lại và thử link hỏng. Có kiểm tra giữ một phím ở hộp quà và chọn liên tiếp hai món. Kịch bản báo lỗi khi thấy ngoại lệ, console error hoặc yêu cầu tài nguyên thất bại.
- `test:profile` đo bản mẫu 3 món có bật số đo. Đóng và mở lại các món theo cùng lộ trình, đọc số geometry và texture từ Three.js, lấy dung lượng heap JavaScript sau khi thu gom rác ở mỗi lượt. Dùng `DPR=0.65 npm run test:profile` để so sánh trên cùng trình duyệt. Không dùng số đo với DPR hạ thấp để nghiệm thu điện thoại.
- Hai lệnh dùng Playwright qua `playwright-core` trong devDependencies. Cả hai chạy trên bản build cục bộ, tắt cache qua Chrome DevTools Protocol. Máy chạy thử cần hỗ trợ WebGL 2.

## Kiểm tra trực tiếp trên thiết bị

1. Từ bản Vercel của commit cần thử, mở `/?mode=create`. Tạo thiệp 3 món trên máy tính rồi gửi sang điện thoại. Làm chiều ngược lại với thiệp 6 món. Dùng tên tiếng Việt, emoji, xuống dòng và nội dung gần giới hạn. Đối chiếu từng lời nhắn, tên, lời chúc và tiến độ 0 khi mở mới. Thử gửi qua ứng dụng nhắn tin để biết phần sau dấu `#` có được giữ nguyên.
2. Mời một người chưa xem dự án mở thiệp. Chỉ nói “Hãy mở thiệp và tìm lời chúc cuối”. Ghi lại thao tác đầu tiên, chỗ dừng, phản ứng với gợi ý sau 16 giây, thời gian đến món đầu và khi thấy lời chúc. Đợi hết lượt trước khi hướng dẫn. Nếu dùng **Đọc nhanh**, ghi riêng lượt đó.
3. Để có số đo, mở `/?sample=6&qa=1` hoặc thêm `&qa=1` ngay trước dấu `#` của liên kết có `?card=1`. Nút **Số đo** thay cho nút tạo thiệp. Đo từ lúc chọn **Vào nhà** hoặc **Bỏ qua**. Khi bật giảm chuyển động, mốc đầu là khi cảnh sẵn sàng. Đồng hồ tính luôn thời gian đọc. Không đổi tab khi đo.
4. Khi đo FPS, tắt giảm chuyển động, giữ máy cùng hướng và đi cùng một đường trong phòng tối rồi phòng sáng ít nhất 20 giây mỗi lần. Sau khi đọc lời chúc, đóng hộp thoại để tiếp tục chơi. Bấm **Số đo** để đọc kết quả. FPS là trung bình các khoảng giữa khung hình khi khám phá, loại lúc chuyển cảnh, hộp thoại và giảm chuyển động. Bộ đếm tài nguyên là ảnh chụp khung hình gần nhất. Dữ liệu chỉ nằm trong bộ nhớ của trang.
5. Thử giữ một phím hướng vào hộp quà, bí ngô, kệ sách, bàn và lò sưởi. Bóng ma phải trượt về mép trống, dừng khi thả phím và không đi xuyên vật. Thử chạm một ngôi sao ngay sau khi đóng lời nhắn. Xoay màn hình, dùng mạng chậm, bật giảm chuyển động và đọc lại bằng HTML.

| Máy, hệ điều hành, trình duyệt | Số món | Món đầu | Lời chúc | FPS tối / sáng | Vướng mắc |
| --- | ---: | ---: | ---: | ---: | --- |
| Điện thoại thật | 3 | Chưa đo | Chưa đo | Chưa đo | Chưa xác minh |
| Điện thoại thật | 6 | Chưa đo | Chưa đo | Chưa đo | Chưa xác minh |

Mục tiêu tìm món đầu trong 5–10 giây và khám phá trong khoảng 2–3 phút. Đối chiếu FPS ≥ 30 trên điện thoại và ngân sách trong [README](README.md). Ghi kết quả theo từng máy. Không suy ra thời gian của người mới từ kịch bản tự động đã biết trước vị trí các món.

## Triển khai Vercel

- Dự án dùng Vite tĩnh, lệnh build `npm run build`, đầu ra `dist`, Node.js 24. Không cần dịch vụ lưu thiệp. Trước khi phát hành, ghi lại commit và bản triển khai đang phục vụ tốt để có thể khôi phục.
- Push nhánh lên GitHub. Trong Vercel, chọn đúng deployment theo commit và kiểm tra trang gốc, `/?mode=create`, `/?mode=read&sample=6` và liên kết đã tạo từ phiên bản trước. Dùng đường dẫn mới tạo trên cùng tên miền để kiểm tra nhận thiệp.
- Khi đạt tiêu chí trong [kế hoạch](implementation-plan.md), đồng bộ `main`, merge nhánh đã kiểm tra rồi push. Đối chiếu commit Production với GitHub. Thử lại một lượt gửi nhận trên tên miền chính. Không đưa link của môi trường thử nghiệm vào thiệp phát hành.

## Khôi phục khi có lỗi

1. Nếu mất nội dung, hiện sai thiệp hoặc không mở được quà, ghi lại mã commit, thiết bị, số món và bước tái hiện. Giữ kín đường dẫn chứa nội dung thiệp.
2. Trong Vercel → Deployments, chọn bản Production tốt gần nhất hỗ trợ `?card=1` và dùng **Instant Rollback** nếu khả dụng. Bản `38c68a8` hỗ trợ định dạng thiệp này. Kiểm tra deployment thực tế trước khi chọn.
3. Nếu cần hoàn tác qua Git, tạo nhánh sửa từ `origin/main`, dùng `git revert <commit>` với commit gây lỗi đã xác định, chạy lại các kiểm tra và đưa bản sửa vào `main`. Giữ lịch sử chung, tránh đẩy lại bản lỗi ở lần triển khai tiếp theo.
4. Xác nhận tên miền chính đang phục vụ đúng phiên bản. Thử lại liên kết cũ, tạo một thiệp mới, mở quà và đọc nhanh. Ghi kết quả vào changelog trước khi tiếp tục phát hành.
