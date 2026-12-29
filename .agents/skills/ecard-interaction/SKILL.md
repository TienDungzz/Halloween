---
name: ecard-interaction
description: Dùng khi xử lý di chuyển, camera theo nhân vật, chọn vật thể, đọc lời nhắn hoặc mở khóa quà.
---

# ecard-interaction

1. Quy đổi bàn phím và thao tác chạm về cùng hành động. Tính tọa độ raycast theo khung canvas. Ưu tiên chọn vật thể trong tầm trước khi chọn điểm trên sàn.
2. Khi mở lời nhắn, tạm dừng di chuyển và tránh truyền thao tác xuống canvas. Hiển thị nội dung cá nhân bằng textContent. Khôi phục focus khi đóng.
3. Lưu tập ID đã đọc. Chỉ tính món có nội dung và kiểm tra đủ từng ID trước khi mở khóa. Đọc lại không tăng tiến độ.
4. Thử thứ tự khác nhau với 3 và 6 món, thao tác chạm, bàn phím, đọc nhanh và đọc lại sau cảnh kết.
