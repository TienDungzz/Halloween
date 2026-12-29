---
name: glb-optimization
description: Dùng khi thêm, kiểm tra hoặc nén model GLB, texture và cấu hình bộ giải mã cho Three.js.
---

# glb-optimization

1. Ghi nguồn, quyền sử dụng và kích thước gốc. Kiểm tra mesh, texture, animation và tên node dùng để tương tác. Giữ bản gốc riêng khi thử nén.
2. Ưu tiên bỏ dữ liệu thừa và giảm kích thước texture. Chỉ thử Meshopt hoặc Draco khi lợi ích bù chi phí tải decoder. Với KTX2, kiểm tra hỗ trợ GPU.
3. Kiểm tra tệp bằng glTF Validator nếu có. Tải thử bằng GLTFLoader với đúng decoder. So sánh vật liệu, tỉ lệ, animation và điểm tương tác trước và sau.
4. Đối chiếu ngân sách README.md. Tính texture nhúng một lần và ghi riêng chi phí decoder cùng thời gian giải mã.
