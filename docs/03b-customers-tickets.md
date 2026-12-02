# Luồng Khách Hàng, Phương Tiện Và Vé

## 1. Đăng Ký Khách Hàng & Phương Tiện

```text
[Bảng khách hàng] -> [Thêm khách hàng] -> [Nhập thông tin khách]
                                      -> [Thêm danh sách xe]
                                      -> [Validate schema]
                              Không hợp lệ -> [Hiển thị lỗi]
                              Hợp lệ -> [POST /api/v1/customers]
```

- Biển số phải đúng định dạng xe cơ giới Việt Nam.
- Một biển số không được hoạt động dưới hai khách hàng.
- Số điện thoại, CMND/CCCD phải được kiểm tra định dạng.

## 2. Phân Loại Vé

| Nhóm | Loại | Thời hạn | Đăng ký |
|---|---|---|---|
| Vãng lai | Vé lượt | Theo phiên đỗ | Tạo tại cổng |
| Định kỳ | Tháng | 30 ngày | Hồ sơ khách hàng và biển số |
| Định kỳ | Quý | 90 ngày | Hồ sơ khách hàng và biển số |
| Định kỳ | Năm | 365 ngày | Hồ sơ khách hàng và biển số |

## 3. Vòng Đời Vé Định Kỳ

```mermaid
stateDiagram-v2
    [*] --> New: Tạo vé
    New --> Active: Thanh toán & kích hoạt
    Active --> ExpiringSoon: Còn <= 5 ngày
    ExpiringSoon --> Active: Gia hạn thành công
    ExpiringSoon --> Expired: Quá hạn
    Active --> Expired: Quá hạn
    Expired --> Active: Gia hạn trễ
    Expired --> Terminated: Thu hồi/xóa
```

- Chỉ xóa vé ở trạng thái `EXPIRED` khi khách không gia hạn.
- Gia hạn có thể chuyển gói tháng, quý hoặc năm theo chính sách.

## 4. Thanh Toán

### Vé vãng lai

1. Tính `duration = exit_time - entry_time`.
2. Áp dụng biểu giá block giờ theo loại xe và khung giờ.
3. Thu tiền mặt hoặc VietQR/VNPAY.
4. Chỉ sau khi xác nhận thanh toán mới đóng phiên, mở barrier và giải phóng slot.

### Vé định kỳ

1. Chọn gói tháng/quý/năm.
2. Tính giá theo loại xe và số tháng.
3. Thanh toán bằng ví nội bộ, VietQR hoặc tiền mặt.
4. Khi `status = COMPLETED`, cấp mã vé, kích hoạt `ACTIVE`, ghi thời hạn và cập nhật whitelist biển số.

Tất cả kênh thanh toán mô phỏng phải hiển thị `Sandbox / Mô phỏng`.

### Lưu ý về ví có số dư 0đ

- `Số dư ví = 0đ` chỉ có nghĩa là ví hiện không còn tiền; đây **không phải** trạng thái thanh toán miễn phí và không được tự động kích hoạt vé.
- Nếu số dư ví nhỏ hơn tổng tiền phải trả, nút thanh toán bằng ví phải bị vô hiệu hóa hoặc hiển thị lỗi `INSUFFICIENT_WALLET_BALANCE`, đồng thời hướng dẫn khách chọn VietQR hoặc tiền mặt.
- Chỉ tạo/kích hoạt vé khi giao dịch đã hoàn tất (`status = COMPLETED`). Số dư 0đ sau khi thanh toán chỉ hợp lệ nếu tổng tiền giao dịch thực sự bằng 0 theo chính sách đã xác nhận.
