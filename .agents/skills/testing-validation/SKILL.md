---
name: testing-validation
description: Dùng để kiểm tra thay đổi mã nguồn, build, hồi quy tương tác và ngân sách tài nguyên trước khi bàn giao.
---

# testing-validation

1. Từ thư mục gốc chạy npm ci khi cần đồng bộ lockfile, sau đó npm run build để kiểm tra kiểu và đóng gói. Kiểm tra hàm đã sửa theo giới hạn trong AGENTS.md.
2. Chạy npm run preview trên bản vừa build. Kiểm tra nội dung trang, lỗi console và tài nguyên thất bại. Khi có scene, thử di chuyển, mở lại lời nhắn và điều kiện mở quà.
3. Đo tải lần đầu khi tắt cache và đối chiếu README.md. Tách dung lượng tải qua mạng khỏi kích thước trên đĩa.
4. Ghi lệnh, kết quả, lỗi và phần chưa kiểm thử. Không suy ra trải nghiệm 3D hoạt động từ việc build thành công.
