# Halloween — Thiệp 3D tương tác

Theo dõi tiến độ trong [kế hoạch triển khai theo giai đoạn](implementation-plan.md).

**Tên ý tưởng đề xuất:** A Little Haunted Home

**Bản thử Phase 7** — Chọn **Tạo thiệp** trên đảo bay để soạn thiệp riêng. Người nhận có thể khám phá phòng Gothic Moonlight bằng bóng ma hoặc chọn **Đọc nhanh**. Cảnh “Bước vào nhà” theo bóng ma từ [đảo bay](art/references/island-v01/README.md) qua cửa chính rồi chuyển sang góc nhìn từ trên cao. Xem [thông số ba model GLB](art/models/README.md).

Người gửi giấu những lời nhắn dành cho người thân trong một căn nhà Halloween. Người nhận mở đường dẫn, hóa thân thành một bóng ma nhỏ và tự tìm đến từng món đồ. Chỉ một vùng quanh bóng ma được chiếu sáng. **Khi người nhận đọc đủ lời nhắn và mở quà, cả căn nhà mới hiện rõ.**

> Mỗi lời nhắn thắp lên một chút ánh sáng.

## Phạm vi đề xuất cho bản đầu

Căn phòng dựa trên [bố cục Gothic Moonlight v01 đã duyệt](art/references/README.md).

Dùng **một căn phòng duy nhất** trong căn nhà nhỏ kiểu mô hình thu nhỏ (diorama). Các góc phòng có dấu hiệu riêng để người nhận dễ định hướng trong bóng tối. Một phòng cũng cho phép camera thu trọn mọi món đồ ở cảnh kết và giúp giới hạn dung lượng tải trên điện thoại.

Phương án nhà có vài phòng thông nhau vẫn còn mở. Có thể thử phương án này nếu một phòng chưa tạo đủ cảm giác khám phá.

Phong cách đề xuất là Halloween ấm áp, hơi bí ẩn. Dùng hình khối đơn giản, sàn gỗ, bóng tối tím than và ánh trăng xanh. Ánh nến vàng cam dần thay đổi cảm giác của căn phòng. Tránh hù dọa bất ngờ, đếm ngược và điều kiện thua.

## Từ lúc viết thiệp đến khi mở quà

### Người gửi

1. Nhập tên người nhận, lời mở đầu và lời chúc cuối.
2. Chọn các món đồ trong phòng và viết một lời nhắn cho từng món. Nên viết sao cho người nhận có thể đọc theo bất kỳ thứ tự nào.
3. Xem thử thiệp từ góc nhìn của người nhận rồi chia sẻ đường dẫn.

### Người nhận

1. **Bước vào nhà.** Người nhận có thể ngắm đảo bay bao lâu tùy ý. Khi họ chọn **Vào nhà**, bóng ma bay theo lối đá, đẩy cửa đỏ và vào căn phòng tối. Camera đi theo qua ngưỡng cửa rồi nâng lên khi bóng ma dừng cạnh món đồ đầu tiên để người nhận có thể tìm thấy lời nhắn trong khoảng 5–10 giây kể từ lúc bắt đầu hoạt cảnh.
2. **Tự khám phá.** Camera nhìn nghiêng từ trên cao và đi theo bóng ma. Người nhận tự chọn hướng đi. Vật ở gần hiện rõ, vật ở rìa vùng sáng chỉ còn đường nét. Xa hơn là bóng tối với vài đốm sáng gợi ý.
3. **Đọc lời nhắn.** Khi đến gần, người nhận có thể mở món đồ. Món đã mở giữ một quầng sáng nhỏ làm dấu. Mở lại cho phép đọc lại mà không tăng tiến độ.
4. **Mở quà cuối.** Khi đã đọc đủ các lời nhắn, hộp quà trên thảm mở khóa. Khi người nhận mở hộp, ánh sáng lan từ bóng ma ra khắp phòng. Camera lùi ra để thấy căn nhà sáng đèn và lời chúc cuối của người gửi.

### Ví dụ bố trí một thiệp

| Vị trí | Món đồ | Điều người gửi muốn kể |
| --- | --- | --- |
| Cạnh cửa vào | Bí ngô bật sáng | Lời chào Halloween |
| Góc đọc sách | Cuốn sách tự lật trang | Câu chuyện hai người cùng nhớ |
| Trên lò sưởi | Khung ảnh hiện dần | Một kỷ niệm và lời chú thích |
| Bàn viết | Phong thư mở ra | Điều chưa có dịp nói |
| Bệ lò sưởi | Ngọn nến được thắp lên | Một điều ước |
| Giữa phòng | Hộp quà | Lời chúc kết thiệp |

Thiệp có **3–6 lời nhắn và một lời chúc cuối**. Ví dụ trên dùng 5 lời nhắn. Quả cầu trên bàn viết là lựa chọn thứ sáu. Chỉ những món có nội dung mới được tính vào tiến độ. Nếu người gửi chọn 3 món, mở đủ 3 món sẽ mở khóa hộp quà.

## Điều khiển và khả năng tiếp cận

- **Máy tính** — Di chuyển bằng WASD, phím mũi tên hoặc nhấp vào sàn. Khi giữ một phím hướng vào đồ vật, bóng ma lướt dọc mép trống rồi tiếp tục theo hướng đã chọn. Thả phím để dừng. Nhấn E hoặc nhấp vào món đồ để mở.
- **Điện thoại** — Chạm vào sàn để di chuyển, chạm vào món đồ để đọc. Camera tự theo nhân vật.
- **Khi mất phương hướng** — Sau 16 giây khám phá mà chưa đọc thêm lời nhắn, ngôi sao trên món chưa mở gần nhất sẽ sáng lên. Khi chỉ còn hộp quà, ngôi sao chỉ đến hộp quà.
- **Đọc nhanh** — Xem toàn bộ thiệp, kể cả lời chúc cuối, mà vẫn giữ nguyên tiến độ khám phá. Đóng thiệp để quay lại cảnh đang xem.

## Công nghệ và ngân sách tải

Dự án dùng Vite, TypeScript và Three.js với mô hình GLB. Các con số dưới đây là **mục tiêu cần kiểm chứng trên thiết bị thật**, chưa phải kết quả đo.

| Hạng mục | Mục tiêu |
| --- | ---: |
| Dữ liệu cần tải trước khi có thể điều khiển | 2–4 MB |
| Tổng tệp GLB, gồm cả texture nhúng | Tối đa 5 MB |
| Toàn bộ tài nguyên cơ bản, gồm mã, model, texture và âm thanh | Tối đa 8 MB |
| Tốc độ khung hình trên điện thoại | Từ 30 FPS |
| Thời lượng khám phá thông thường | 2–3 phút |

Dung lượng tải ban đầu và GLB đều nằm trong tổng 8 MB. Ảnh hoặc ghi âm cá nhân cần ngân sách riêng nếu hỗ trợ tải lên.

Ba model đảo bay, phòng và bóng ma có tổng dung lượng **1.022.160 byte** sau nén Meshopt. Cảnh dùng màu tại đỉnh và shader cho ánh sáng, không tải ảnh texture. Xem [số đo và quy trình dựng lại GLB](art/models/README.md).

## Kiểm tra trước khi phát hành

Xem [cách chạy kiểm thử, đo trên điện thoại và khôi phục bản phát hành](release.md) cùng [kết quả Phase 7](implementation-plan.md#phase-7--kiểm-thử-và-phát-hành).

Mở `/?sample=6&qa=1` để thử. Sau khi mở quà, đóng lời chúc và di chuyển thêm trong phòng sáng. Chọn **Số đo** để xem thời gian tìm món đầu, thời gian đến lời chúc, FPS và thống kê WebGL ngay trên máy. Trang không gửi các số đo này đi.

## Những điều cần kiểm chứng bằng bản mẫu

- Người lần đầu mở thiệp có tìm được món đầu tiên mà không cần hướng dẫn dài không?
- Vùng sáng có đủ để định hướng trên màn hình nhỏ mà vẫn giữ bí mật về toàn cảnh không?
- Với thiệp có 3 hoặc 6 lời nhắn, người nhận có mở được hộp quà theo mọi thứ tự khám phá không?
- Một phòng có đủ thú vị trong 2–3 phút hay cần thêm phòng thứ hai?
- Người nhận có thể đọc lại lời chúc và dùng chế độ đọc nhanh ngay cả khi không điều khiển được nhân vật không?

## Phát triển cục bộ

Dùng Node.js 24 và npm. Tại thư mục gốc, chạy `npm ci` để cài theo lockfile rồi `npm run dev` để mở máy chủ Vite.

- `npm test` chạy Vitest một lần trong Node.js, không cần trình duyệt hoặc WebGL.
- `npm run test:browser` thử tạo, xem trước, mở thiệp và đọc lại trên Chromium khi Vite preview đang chạy.
- `npm run test:profile` đo tải lạnh, FPS và bộ nhớ qua ba lượt khám phá trên cùng bản preview.
- `npm run models` tạo lại ba GLB từ mã dựng trong [art/models](art/models/README.md).
- `npm run check:models` tải lại GLB, kiểm tra hình học, tên node và giới hạn 5 MB.
- `npm run typecheck` kiểm tra kiểu TypeScript.
- `npm run build` kiểm tra kiểu và tạo bản phát hành trong `dist/`.
- `npm run preview` phục vụ bản vừa build để kiểm tra cục bộ.

## Tạo và gửi thiệp

1. Chọn **Tạo thiệp** trên trang mẫu hoặc mở `/?mode=create`. Nhập tên người nhận, tên người gửi và lời mở đầu.
2. Chọn 3–6 món và viết lời nhắn. Mặc định có phong thư, cuốn sách và nến. Bỏ chọn rồi chọn lại một món vẫn giữ nội dung trong lần soạn này. Chỉ các món đang chọn mới xuất hiện trong thiệp gửi đi.
3. Viết lời chúc cuối và chọn thời hạn đọc. Dùng **Xem trước** để thử khám phá rồi chọn **Sửa thiệp** để quay lại. Mỗi lượt xem trước và mỗi lần mở liên kết đều bắt đầu từ 0. Tải lại hoặc rời trang soạn có thể làm mất bản nháp.
4. Chọn **Tạo liên kết** → **Sao chép liên kết** rồi gửi qua ứng dụng bạn dùng. Khi trình duyệt chặn sao chép, hãy sao chép thủ công phần đã chọn. Gửi trọn đường dẫn gồm cả phần sau dấu `#`. Khi chỉnh sửa, bạn cần tạo và gửi liên kết mới.

![Soạn thiệp Halloween](art/renders/phase-6-create.jpg)

Xem [màn hình chọn sáu món trên điện thoại mô phỏng](art/renders/phase-6-messages.jpg).

### Nội dung và quyền riêng tư

- **Ai có liên kết đều đọc được.** Trình duyệt nén nội dung vào phần sau dấu `#`. Phần này không đi trong yêu cầu HTTP đến Vercel. Thiệp không được mã hóa bảo mật và người khác có thể chuyển tiếp, lưu hoặc sửa nội dung. Tránh đưa thông tin nhạy cảm vào thiệp.
- **Không thể thu hồi bản đã gửi.** Mặc định thiệp không hết hạn. Nếu chọn 7 hoặc 30 ngày, thời gian tính từ khi tạo liên kết. Trình duyệt kiểm tra hạn khi mở theo đồng hồ thiết bị. Bản sao đã lưu vẫn tồn tại.
- Mỗi tên tối đa 40 ký tự, lời mở đầu và từng lời nhắn 240, lời chúc cuối 400. Bộ đếm dùng đơn vị UTF-16 nên một số emoji chiếm nhiều đơn vị. Tối đa 4.096 ký tự cho cả liên kết. Nếu vượt giới hạn, hãy rút ngắn nội dung.
- Chạy trên Vercel với cấu hình Vite tĩnh hiện tại. Dùng trình duyệt hỗ trợ `CompressionStream` và `DecompressionStream` với gzip. Nếu chỉ cần văn bản, thêm `&mode=read` ngay trước dấu `#` trong đường dẫn `/?card=1#…`.

## Chơi thử Gothic Moonlight

Mở trang gốc sau khi chạy `npm run dev`. Trang giữ nguyên toàn cảnh đảo bay cho đến khi người xem chọn **Vào nhà**, chạm vào cảnh hoặc nhấn **Enter** hay **Space**. Lúc đó hoạt cảnh dài 6,85 giây mới bắt đầu. Chọn **Bỏ qua** hoặc nhấn **Esc** để khám phá ngay. Nếu thiết bị bật giảm chuyển động, trang bỏ qua cảnh mở đầu và không tải đảo bay. Nếu riêng đảo bay tải lỗi, camera chờ ở cửa sổ trăng. Sau khi người xem chọn **Vào nhà**, đoạn trong phòng kéo dài 3,5 giây.

| Đến đảo bay | Đẩy cửa | Vào phòng |
| --- | --- | --- |
| ![Ngôi nhà giữa trời đêm](art/renders/island-wide.jpg) | ![Bóng ma đẩy cửa đỏ](art/renders/island-door.jpg) | ![Vòm kính sau cửa](art/renders/island-threshold.jpg) |

Xem [khung dọc trên điện thoại](art/renders/island-phone.jpg) và [góc nhìn khi bắt đầu khám phá](art/renders/entrance-play.jpg).

Dùng đường dẫn dưới đây để đổi thiệp mẫu. Tải lại trang sẽ bắt đầu lượt mới. Bóng ma dừng gần phong thư ở mẫu 3 món và cạnh bí ngô ở mẫu 5 hoặc 6 món. Chọn nút tên món hoặc nhấn **E** để đọc, hoặc tự đi tìm món khác.

| Đường dẫn | Nội dung |
| --- | --- |
| `/` hoặc `/?sample=3` | Phong thư, cuốn sách và nến. Bí ngô chỉ để trang trí. |
| `/?sample=5` | Thêm bí ngô và tranh |
| `/?sample=6` | Đủ sáu món, gồm cả quả cầu trên bàn |
| `/?mode=read&sample=6` | Đọc thẳng thiệp sáu món bằng HTML, bỏ qua tải cảnh 3D |

- **Bàn phím** — Di chuyển bằng WASD hoặc phím mũi tên. Khi tên món hiện ở dưới cảnh, nhấn E. Nhấn Esc để đóng lời nhắn.
- **Chuột và cảm ứng** — Chọn một ngôi sao để bóng ma tự đi đến vật thể và đọc lời nhắn, hoặc chọn điểm trống trên sàn để di chuyển. Chọn dấu ✓ để đọc lại.
- Đọc đủ lời nhắn theo thứ tự bất kỳ, sau đó mở hộp quà giữa thảm để thắp sáng phòng. Nút ? hiển thị lời mở đầu và hướng dẫn.

Mỗi món đã đọc giữ lại một quầng sáng nhỏ. Khi mở quà lần đầu, ánh sáng lan từ bóng ma đến lò sưởi và cửa sổ. Camera lùi lại để thấy cả phòng trước khi lời chúc hiện ra sau 2,2 giây. Nếu bật giảm chuyển động hoặc mở lại hộp quà, bạn thấy lời chúc ngay.

| Gợi ý sau 16 giây | Mở quà | Sau khi đọc lời chúc |
| --- | --- | --- |
| ![Ngôi sao sáng trên phong thư](art/renders/phase-5-hint.jpg) | ![Ánh sáng lan từ bóng ma](art/renders/phase-5-wave.jpg) | ![Cả phòng dưới ánh trăng](art/renders/phase-5-lit.jpg) |

Khi WebGL 2 không khả dụng hoặc tệp phòng hay bóng ma tải lỗi, trang tự hiện bản HTML gồm lời mở đầu, từng lời nhắn, lời chúc cuối và tên người gửi.

## Dữ liệu và tiến độ đọc thiệp

[parseCard](src/ecard/card.ts) nhận đối tượng đã giải mã từ JSON. Phiên bản 1 yêu cầu `sender`, `recipient`, `greeting`, `finalWish` và 3–6 phần tử `{ id, text }` trong `messages`. ID phải khác nhau và thuộc [sáu vật thể đã duyệt](art/references/README.md). Hàm loại khoảng trắng hai đầu và báo `TypeError` kèm tên trường khi dữ liệu sai.

Ví dụ từ một mô-đun trong `src/` dùng [thiệp mẫu](src/ecard/samples.ts) và [phiên đọc](src/ecard/session.ts) riêng cho mỗi lượt.

```ts
import { sampleCards } from './ecard/samples'
import { createSession } from './ecard/session'

const session = createSession(sampleCards[3])
session.readMessage('pumpkin') // undefined, thiệp này không gắn lời nhắn vào bí ngô
session.readMessage('book')
session.readMessage('book') // đọc lại, vẫn chỉ tính một món
session.openGift() // undefined, còn thiếu hai món
session.readMessage('letter')
session.readMessage('candles')
// progress.gift là 'ready', progress.roomLit vẫn là false
const wish = session.openGift() // trả lời chúc cuối và bật sáng
```

Dùng `session.progress` để lấy ảnh chụp trạng thái hiện tại gồm `readIds`, `total`, `gift` và `roomLit`. Trạng thái quà chuyển từ `locked` sang `ready` rồi `opened`. Tiến độ chỉ tồn tại trong bộ nhớ của lượt đọc. Khi chia sẻ, chỉ dùng dữ liệu do `parseCard` trả về.

## Skill dành cho Codex

Chỉ đọc hướng dẫn liên quan đến nhiệm vụ hiện tại.

| Skill | Phạm vi |
| --- | --- |
| [threejs-development](.agents/skills/threejs-development/SKILL.md) | Kiến trúc và vòng đời cảnh |
| [threejs-performance](.agents/skills/threejs-performance/SKILL.md) | Đo và tối ưu hiệu năng |
| [glb-optimization](.agents/skills/glb-optimization/SKILL.md) | Model và texture |
| [lighting-and-shaders](.agents/skills/lighting-and-shaders/SKILL.md) | Vùng sáng và cảnh kết |
| [ecard-interaction](.agents/skills/ecard-interaction/SKILL.md) | Điều khiển và tiến trình đọc thiệp |
| [testing-validation](.agents/skills/testing-validation/SKILL.md) | Kiểm tra và bàn giao |
