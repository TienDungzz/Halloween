---
name: threejs-performance
description: Dùng khi điều tra FPS thấp, bộ nhớ GPU tăng, draw calls cao hoặc tối ưu render trên điện thoại.
---

# threejs-performance

1. Đọc mục ngân sách trong README.md. Dùng bản build, ghi thiết bị, độ phân giải và DPR. Đo cùng đường đi ở cảnh tối và lúc bật sáng.
2. Ghi thời gian khung hình, renderer.info.render.calls, triangles và renderer.info.memory. Với nhiều lượt render, cộng số liệu cả khung hình trước khi reset.
3. Thử giảm DPR để xác định chi phí tô điểm ảnh. Nếu nhiều draw calls, thử dùng chung material và InstancedMesh. Nếu CPU bận, kiểm tra cấp phát trong vòng lặp.
4. Đo lại từng thay đổi riêng biệt. So sánh bộ đếm texture và geometry sau nhiều lần mở lại thiệp. Ghi rõ thiết bị chưa kiểm thử.
