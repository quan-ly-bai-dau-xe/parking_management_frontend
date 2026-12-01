# Luồng Vận Hành Cổng

## 1. Kiểm Soát Xe Vào Bãi

Mục tiêu: tiếp nhận xe, nhận diện biển số, phân loại vé, tìm vị trí phù hợp và mở barrier. Tác nhân gồm nhân viên cổng và Camera Scanner/ANPR.

```mermaid
sequenceDiagram
    actor Staff as Nhân viên cổng
    participant UI as Giao diện Check-in
    participant Api as Backend API
    Staff->>UI: Kích hoạt quét và nhận diện biển số
    UI->>Api: Tra cứu vé theo biển số
    alt Vé định kỳ còn hạn
        Api-->>UI: Vé và slot cố định/ưu tiên
    else Vé vãng lai
        UI->>Api: Tìm slot trống theo loại xe/tầng
        Api-->>UI: Danh sách slot khả dụng
    end
    Staff->>UI: Xác nhận cho xe vào
    UI->>Api: POST /api/v1/parking-sessions/check-in
    Api-->>UI: Session ID, timestamp, slot ID
    UI->>UI: Mở barrier và cập nhật slot OCCUPIED
```

### Quy tắc chính

- Không nhận xe khi bãi/tầng đã đầy; hiển thị `LOT_FULL`.
- Vé định kỳ còn hạn được gán slot cố định/ưu tiên nếu có; vé hết hạn phải cảnh báo.
- Vé vãng lai gắn với biển số, ảnh, thời gian vào và slot.
- Check-in phải tạo liên kết giữa `parking_session`, biển số và `slot`.

## 2. Kiểm Soát Xe Ra Bãi & Tính Phí

```mermaid
sequenceDiagram
    actor Staff as Nhân viên cổng
    participant UI as Giao diện Check-out
    participant Fee as Pricing Engine
    participant Api as Backend API
    Staff->>UI: Quét thẻ hoặc nhập biển số
    UI->>Api: GET /api/v1/parking-sessions/active?plate={plate}
    Api-->>UI: Session, ảnh vào, slot và loại vé
    UI->>UI: So sánh ảnh/biển số vào và ra
    alt Vé định kỳ còn hạn
        UI->>UI: Phí lượt = 0 VNĐ theo quyền lợi vé
    else Vé lượt
        UI->>Fee: Tính phí theo thời gian và biểu giá
        Fee-->>UI: Số tiền cần thu
    end
    Staff->>UI: Xác nhận thanh toán và cho xe ra
    UI->>Api: POST /api/v1/parking-sessions/check-out
    Api-->>UI: Check-out thành công
    UI->>UI: Mở barrier và giải phóng slot
```

- Sai biển số phải cảnh báo `PLATE_MISMATCH` và yêu cầu xác minh thủ công.
- `Phí = 0 VNĐ` ở nhánh vé định kỳ còn hạn là quyền lợi của vé đã thanh toán trước; không được hiểu là ví có số dư 0đ hoặc giao dịch thanh toán thành công.
- Giao dịch mô phỏng phải có nhãn `Sandbox / Mô phỏng`.
- Check-out thành công phải chuyển slot về `AVAILABLE` đồng bộ với phiên đỗ.
