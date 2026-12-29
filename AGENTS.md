# Quy tắc làm việc với dự án Halloween

Áp dụng cho toàn bộ kho mã.

## Commit đúng nhánh

- Xác định nhánh làm việc theo yêu cầu của người dùng hoặc nhiệm vụ được giao.
- Ngay trước mỗi commit, chạy `git branch --show-current` và `git status -sb`. Kiểm tra các thay đổi sẽ commit bằng `git diff --cached`.
- Chỉ commit khi nhánh hiện tại khớp với nhánh làm việc và các thay đổi thuộc phạm vi nhiệm vụ. Không mặc định chọn `main`.
- Nếu chưa xác định được nhánh, đang ở trạng thái detached HEAD hoặc đang đứng sai nhánh, giữ nguyên các thay đổi và làm rõ nhánh cần dùng trước khi commit.

## Giới hạn độ dài hàm

- Mỗi hàm tối đa **60 dòng**, áp dụng cả cho phương thức, hàm mũi tên và callback.
- Đếm từ dòng khai báo đến dòng kết thúc hàm, tính cả hai đầu, dòng trống và chú thích bên trong.
- Nếu vượt giới hạn, tách các phần có nhiệm vụ riêng thành hàm nhỏ có tên rõ nghĩa. Không gộp nhiều câu lệnh vào một dòng để giảm số dòng.

## Cập nhật nhật ký

- Khi thay đổi dự án, ghi tóm tắt nội dung đã thực hiện vào `CHANGELOG.md` trong cùng đợt thay đổi.
- Dùng tiêu đề `## YYYY-MM-DD` theo ngày thực hiện, xếp ngày mới nhất ở trên. Nếu đã có mục cùng ngày, thêm thay đổi mới vào đầu mục đó.
- Phân biệt thay đổi tài liệu với tính năng đã triển khai.

## Duyệt cảnh trước khi dựng 3D

- Trước khi dựng mô hình 3D, kiểm tra trạng thái và phiên bản mockup trong [art/references/README.md](art/references/README.md).
- Chỉ dựng theo phiên bản người dùng đã xác nhận. Khi chưa chốt, giới hạn công việc tạo hình ở ảnh tham khảo, sơ đồ và mockup 2D.

## Quy trình nhánh theo phase

Tạo và đẩy nhánh `phase/<số>` từ `main` đã đồng bộ khi bắt đầu mỗi phase. Sau khi đạt tiêu chí hoàn thành, cập nhật kế hoạch, commit và đẩy nhánh phase. Merge vào `main`, đẩy và xác minh remote trước khi tạo, checkout và đẩy nhánh phase tiếp theo nếu còn.
