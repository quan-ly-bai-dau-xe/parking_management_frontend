# Luồng Nghiệp Vụ Chính (Core Business Workflows) - Frontend

Tài liệu này là mục lục cho các luồng nghiệp vụ cốt lõi của hệ thống Smart Mobility Parking. Nội dung chi tiết được tách theo nhóm để dễ tra cứu và bảo trì.

## Bản đồ tổng thể

```text
Đăng nhập & phân quyền
        |
        +--> Vận hành cổng: xe vào / xe ra
        +--> Khách hàng & vé: đăng ký / cấp vé / gia hạn / thanh toán
        +--> Quản trị bãi: sơ đồ vị trí / đặt chỗ / báo cáo
```

## Tài liệu chi tiết

| Nhóm | Nội dung | Tài liệu |
|---|---|---|
| Vận hành cổng | Check-in, phân loại vé, gán vị trí; check-out, đối soát và tính phí | [03a-gate-operations.md](./03a-gate-operations.md) |
| Khách hàng & vé | Đăng ký khách hàng, phương tiện, vòng đời vé và thanh toán | [03b-customers-tickets.md](./03b-customers-tickets.md) |
| Mặt bằng & báo cáo | Sơ đồ vị trí đỗ, trạng thái slot, đặt chỗ, giải phóng chỗ và KPI | [03c-parking-layout-reporting.md](./03c-parking-layout-reporting.md) |

## Quy ước chung

- Expected behavior phải đối chiếu SRS, API contract hoặc quy tắc nghiệp vụ đã xác nhận.
- Các thay đổi trạng thái quan trọng phải đồng bộ giữa backend, phiên đỗ và sơ đồ vị trí; không chỉ đổi màu trên UI.
- Các mã lỗi dùng chung được tổng hợp tại [03c-parking-layout-reporting.md](./03c-parking-layout-reporting.md).
