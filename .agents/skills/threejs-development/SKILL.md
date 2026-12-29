---
name: threejs-development
description: Dùng khi tạo hoặc sửa kiến trúc scene, camera, renderer, loader và vòng đời ứng dụng Three.js với TypeScript.
---

# threejs-development

1. Xác định module sở hữu canvas, renderer và tài nguyên dùng chung. Tách khởi tạo, cập nhật theo thời gian và dọn dẹp.
2. Dùng một vòng lặp cho cả cảnh. Tính chuyển động theo giây, đặt lại mốc thời gian khi tab hiện lại. Khi đổi kích thước, cập nhật renderer và ma trận chiếu.
3. Khi tháo cảnh, dừng vòng lặp và gỡ listener. Chỉ dispose geometry, material và texture sau khi người dùng cuối cùng của tài nguyên đã giải phóng chúng.
4. Chạy typecheck và thử khởi tạo lại hai lần. Kiểm tra chỉ còn một canvas và một vòng lặp.
