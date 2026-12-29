---
name: lighting-and-shaders
description: Dùng khi sửa vùng sáng quanh bóng ma, bóng tối, shader và hiệu ứng bật sáng cuối thiệp.
---

# lighting-and-shaders

1. Tính khoảng cách giữa điểm trên bề mặt và bóng ma trong cùng hệ tọa độ thế giới. Dùng mặt phẳng XZ cho sàn, thử smoothstep giữa bán kính rõ và bán kính tối.
2. Giữ dấu sáng cục bộ trên món đã đọc. Kiểm tra vật phát sáng và hiệu ứng hậu kỳ không làm lộ cả phòng sớm.
3. Dùng một tham số chuyển cảnh để mở dần vùng nhìn khi mở hộp quà đủ điều kiện. Ưu tiên emissive và lightmap cho nến tĩnh.
4. Kiểm tra sát tường, góc phòng, trước và sau khi mở hộp. So sánh độ rõ chữ và thời gian khung hình trên màn hình nhỏ.
