# Mặt Bằng, Vị Trí Đỗ Và Báo Cáo

## 1. Trạng Thái Vị Trí Đỗ

| Trạng thái | Ý nghĩa | Thao tác |
|---|---|---|
| `AVAILABLE` | Chỗ trống, sẵn sàng nhận xe | Gán xe, chuyển bảo trì |
| `OCCUPIED` | Đang có xe | Xem xe, chuyển check-out |
| `RESERVED` | Đã đặt trước/giữ cho vé định kỳ | Xem reservation |
| `MAINTENANCE` | Đang sửa chữa/tạm khóa | Mở khóa về trống |

## 2. Flow Đặt Chỗ

Đặt chỗ nghĩa là giữ một vị trí cho một xe trong khoảng thời gian nhất định. Khi đặt thành công, vị trí không còn được cấp cho xe khác.

### Các bước thực hiện

1. **Chọn điều kiện tìm chỗ**: chọn tầng, loại xe và thời gian dự kiến đến/giữ chỗ.
2. **Xem vị trí phù hợp**: hệ thống chỉ hiển thị các vị trí đang `AVAILABLE` và phù hợp với loại xe.
3. **Chọn vị trí**: nhân viên chọn một vị trí trên sơ đồ, sau đó nhập biển số, thông tin khách hàng và thời hạn giữ chỗ.
4. **Kiểm tra lần cuối**: hệ thống kiểm tra lại vị trí ngay trước khi lưu. Việc này ngăn hai người cùng đặt một vị trí.
5. **Xử lý kết quả**:
   - Nếu vị trí vừa bị người khác đặt, hiển thị `SLOT_CONFLICT` và yêu cầu chọn vị trí khác.
   - Nếu vị trí vẫn còn trống, tạo reservation và chuyển trạng thái `AVAILABLE -> RESERVED`.
6. **Thông báo kết quả**: hiển thị mã đặt chỗ và thời hạn giữ chỗ cho nhân viên/khách hàng.

### Sau khi đặt chỗ

- Tất cả màn hình đang mở phải cập nhật vị trí này thành `RESERVED`.
- Khi hết thời hạn mà xe chưa đến, reservation được giải phóng về `AVAILABLE` và ghi vào lịch sử.
- Kiểm tra khả dụng cuối cùng phải được thực hiện ở backend tại transaction boundary; dữ liệu trên sơ đồ chỉ dùng để hiển thị.

### Hủy đặt chỗ (các trường hợp chính)

1. **Khách hàng tự hủy (`CUSTOMER`)**:
   - Chỉ được phép hủy đặt chỗ của chính mình (trả về `403` nếu hủy đặt chỗ của khách hàng khác).
   - Phải thực hiện trước giờ nhận chỗ (`reserved_from`) ít nhất **30 phút** (`RESERVATION_CANCEL_CUTOFF_MINUTES`). Nếu trong vòng 30 phút trước giờ nhận chỗ, hệ thống từ chối (`409`) và yêu cầu liên hệ nhân viên bãi xe.
2. **Nhân viên / Quản lý hủy hộ (`EMPLOYEE` / `MANAGER`)**:
   - Có thể hủy bất kỳ đặt chỗ nào đang hoạt động (`ACTIVE`) và không bị giới hạn mốc thời gian 30 phút.
3. **Kiểm tra trạng thái đặt chỗ**:
   - Chỉ cho phép hủy khi đặt chỗ đang ở trạng thái `ACTIVE`. Nếu đặt chỗ không tồn tại (`404`) hoặc đã ở trạng thái khác (`CANCELLED`, hết hạn, đã sử dụng...) thì từ chối (`409`).
4. **Kết quả sau khi hủy**:
   - Đặt chỗ chuyển sang trạng thái `CANCELLED`.
   - Nếu có tiền đặt cọc (`deposit_amount > 0`) và gắn với khách hàng, hệ thống tự động hoàn tiền (`REFUND`) về ví khách hàng (đảm bảo idempotency).
   - Vị trí đỗ được tự động đồng bộ lại trạng thái (giải phóng về `AVAILABLE` nếu không còn giữ chỗ hoặc xe đang đỗ).

## 3. Flow Xe Đến, Đỗ Xe Và Giải Phóng Vị Trí

Flow này mô tả vòng đời đầy đủ của một vị trí: từ lúc xe đến, được ghi nhận là đang đỗ, đến khi xe rời bãi và vị trí trở lại trạng thái trống.

### Phần A — Xe vào bãi

1. **Xe đến cổng** và hệ thống quét biển số, mã đặt chỗ hoặc vé.
2. **Kiểm tra đặt chỗ**:
   - Có reservation hợp lệ: đối chiếu biển số và xác nhận đúng vị trí `RESERVED`.
   - Không có reservation: tìm một vị trí `AVAILABLE` phù hợp.
3. **Kiểm tra điều kiện vào**: nếu reservation sai biển số/hết hạn thì không tự động nhận xe; nếu không còn vị trí phù hợp thì báo `LOT_FULL`.
4. **Xác nhận check-in**: tạo hoặc cập nhật `parking_session` và liên kết với biển số cùng vị trí.
5. **Mở barrier vào** sau khi check-in thành công.
6. **Cập nhật sơ đồ**:
   - Xe có đặt chỗ: `RESERVED -> OCCUPIED`.
   - Xe không đặt chỗ: `AVAILABLE -> OCCUPIED`.
7. **Hiển thị thông tin đang đỗ**: biển số, thời gian vào, phiên đỗ và vị trí trên sơ đồ.

### Phần B — Xe ra khỏi bãi

1. **Tìm phiên đỗ** bằng biển số hoặc mã vé.
2. **Đối soát và thanh toán** theo loại vé và thời gian đỗ.
3. **Đóng phiên đỗ** sau khi thanh toán/miễn phí hợp lệ được xác nhận.
4. **Mở barrier ra** cho xe rời bãi.
5. **Giải phóng vị trí** và chuyển trạng thái `OCCUPIED -> AVAILABLE`.
6. **Cập nhật mọi màn hình** để vị trí có thể được đặt hoặc cấp cho xe khác.

### Ba điều cần nhớ

- Không được chỉ đổi màu vị trí trên UI; phải cập nhật đồng thời `parking_session`, biển số và `slot`.
- Nếu một bước giải phóng thất bại, không hiển thị `AVAILABLE` giả; phải giữ trạng thái an toàn và báo lỗi.
- Hai chuyển đổi cần kiểm thử ưu tiên là `RESERVED -> OCCUPIED` và `OCCUPIED -> AVAILABLE`, vì lỗi có thể gây cấp trùng chỗ hoặc sai sức chứa.

## 4. Báo Cáo & KPI

- Lưu lượng xe vào/ra và số xe đang hiện diện.
- Tỷ lệ lấp đầy theo tầng.
- Doanh thu vé lượt và vé định kỳ.
- Bộ lọc: hôm nay, tuần, tháng, quý, năm hoặc khoảng ngày.

## 5. Bản Đồ Xử Lý Lỗi

| Mã lỗi | Nguyên nhân | Phản ứng UI |
|---|---|---|
| `LOT_FULL` | Không còn slot phù hợp | Banner bãi đầy, disable xác nhận vào |
| `TICKET_EXPIRED` | Vé hết hạn | Cảnh báo, đề xuất vé lượt/gia hạn |
| `PLATE_MISMATCH` | Biển số vào/ra khác | Modal xác minh |
| `SLOT_CONFLICT` | Slot vừa bị chiếm | Refresh và gợi ý slot khác |
| `ACTIVE_SESSION_EXISTS` | Xe chưa check-out nhưng quét vào | Xử lý an toàn, không tự đóng phiên |
| `GHOST_EXIT` | Không có phiên đỗ mở | Khóa barrier, chỉ Manager mở đặc cách |
