import { useState } from "react";
import {
  LayoutGrid,
  Pencil,
  Trash2,
  CheckCircle2,
  Car,
  Clock,
  Wrench,
  AlertTriangle,
  Zap,
} from "lucide-react";
import Button from "../common/button/Button";
import ConfirmModal from "../common/modal/ConfirmModal";
import OverstayAlertBanner from "./OverstayAlertBanner";
import { useCurrentUser } from "../../hooks/useCurrentUser";

const STATUS_CONFIRM_CONFIG = {
  AVAILABLE: {
    label: "Sẵn sàng đón xe (Trống)",
    variant: "success",
    description: "Ô đỗ sẽ được mở lại để đón xe vào.",
  },
  MAINTENANCE: {
    label: "Bảo trì / Tạm ngưng sử dụng",
    variant: "warning",
    description: "Ô đỗ sẽ tạm ngưng tiếp nhận xe trong thời gian bảo trì.",
  },
  OCCUPIED: {
    label: "Gán thủ công: Có xe đỗ",
    variant: "error",
    description: "Thao tác quản trị đặc cách: đánh dấu ô đỗ đang có xe.",
  },
  RESERVED: {
    label: "Gán thủ công: Đã đặt trước",
    variant: "info",
    description: "Thao tác quản trị đặc cách: đánh dấu ô đỗ đã được đặt trước.",
  },
};

export default function SlotDetailPanel({
  selectedSlot,
  onUpdateStatus,
  onEditSlot,
  onDeleteSlot,
  onAcknowledgeOverstay,
  onReportViolation,
  isManager: propIsManager,
}) {
  const { isManager: authIsManager } = useCurrentUser();
  const isManager = propIsManager ?? authIsManager;
  const [pendingStatus, setPendingStatus] = useState(null);
  const [overrideReason, setOverrideReason] = useState("");

  const activeTicket = selectedSlot?.active_ticket;
  const hasActiveTicket = Boolean(activeTicket);
  const activeTicketCode = activeTicket?.ticket_code || activeTicket?.code || null;
  const reservedStatusLabel = "Đã đặt trước";
  const isMaintenanceWithActiveTicket =
    selectedSlot?.status === "MAINTENANCE" && hasActiveTicket;

  const getStatusActionState = (targetStatus) => {
    const currentStatus = selectedSlot?.status;
    if (!currentStatus) return { disabled: false, reason: null };
    if (currentStatus === targetStatus) {
      return { disabled: true, reason: "Đang ở trạng thái này" };
    }
    if (currentStatus === "MAINTENANCE" && targetStatus !== "AVAILABLE") {
      return {
        disabled: true,
        reason: "Ô đang khóa bảo trì, phải mở lại (Trống) trước",
      };
    }
    if (currentStatus === "OCCUPIED" && targetStatus !== "AVAILABLE") {
      return {
        disabled: true,
        reason: "Phải checkout xe trước khi chuyển trạng thái",
      };
    }
    if (currentStatus === "RESERVED" && targetStatus === "AVAILABLE" && hasActiveTicket) {
      return {
        disabled: true,
        reason: "Ô đang gắn vé tháng còn hiệu lực",
      };
    }
    return { disabled: false, reason: null };
  };

  const handleRequestStatusChange = (newStatus) => {
    if (!isManager || !selectedSlot) return;
    if (getStatusActionState(newStatus).disabled) return;
    setOverrideReason("");
    setPendingStatus(newStatus);
  };

  const handleConfirmStatusChange = () => {
    if (!isManager || !selectedSlot || !pendingStatus) return;
    if (onUpdateStatus) {
      const trimmedReason = overrideReason.trim();
      onUpdateStatus(
        selectedSlot,
        pendingStatus,
        trimmedReason ? { reason: trimmedReason } : undefined
      );
    }
    setPendingStatus(null);
    setOverrideReason("");
  };

  const getBadgeStyle = () => {
    switch (selectedSlot?.status) {
      case "OCCUPIED":
        return {
          wrapper: "bg-rose-50 text-rose-700 border border-rose-200",
          icon: <Car className="w-3.5 h-3.5 text-rose-600" />,
        };
      case "CHARGING":
        return {
          wrapper: "bg-blue-50 text-blue-700 border border-blue-200",
          icon: <Zap className="w-3.5 h-3.5 text-blue-600" />,
        };
      case "AVAILABLE":
        return {
          wrapper: "bg-emerald-50 text-emerald-700 border border-emerald-200",
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
        };
      case "RESERVED":
        return {
          wrapper: "bg-amber-50 text-amber-700 border border-amber-200",
          icon: <Clock className="w-3.5 h-3.5 text-amber-600" />,
        };
      default:
        return {
          wrapper: "bg-slate-100 text-slate-700 border border-slate-200",
          icon: <Wrench className="w-3.5 h-3.5 text-slate-600" />,
        };
    }
  };

  if (!selectedSlot) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
          <LayoutGrid className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-sm font-bold text-slate-800">Chưa chọn ô đỗ nào</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Vui lòng chọn một ô đỗ trên sơ đồ hoặc danh sách để xem chi tiết và thao tác cập nhật.
        </p>
      </div>
    );
  }

  const badgeStyle = getBadgeStyle();

  return (
    <div className="space-y-4">
      {/* 1. Chi tiết ô đỗ */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Chi tiết ô đỗ</h2>
          <p className="text-xs text-slate-400">Thông tin vị trí đang chọn</p>
        </div>

        {/* Header mã ô & badge trạng thái */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-2xs font-semibold uppercase tracking-wider text-slate-400">
              Mã ô đỗ
            </span>
            <span className="text-2xl font-extrabold text-slate-900 font-mono">
              {selectedSlot?.id}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              selectedSlot?.isOverstay
                ? "bg-amber-100 text-amber-900 border border-amber-300"
                : badgeStyle.wrapper
            }`}
          >
            {selectedSlot?.isOverstay ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            ) : (
              badgeStyle.icon
            )}
            {selectedSlot?.statusText || "Đang đỗ"}
            {selectedSlot?.isOverstay ? " (Quá giờ)" : ""}
          </span>
        </div>

        {/* Banner cảnh báo nếu xe đỗ quá giờ */}
        {selectedSlot?.isOverstay && (
          <OverstayAlertBanner
            slot={selectedSlot}
            onAcknowledge={onAcknowledgeOverstay}
            onReportViolation={onReportViolation}
          />
        )}

        {/* Thuộc tính ô đỗ */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Bãi đỗ xe</span>
            <span className="font-semibold text-slate-800">
              {selectedSlot?.parkingLot}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Tầng</span>
            <span className="font-semibold text-slate-800">
              {selectedSlot?.floor}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Khu vực</span>
            <span className="font-semibold text-slate-800">
              {selectedSlot?.zone}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Biển số xe</span>
            <span className="font-bold text-slate-900 font-mono">
              {selectedSlot?.licensePlate}
            </span>
          </div>
          {selectedSlot?.duration && (
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400">Thời gian đỗ</span>
              <span
                className={`font-mono text-xs font-semibold ${
                  selectedSlot?.isOverstay
                    ? "text-rose-600 font-bold"
                    : "text-slate-800"
                }`}
              >
                {selectedSlot?.duration}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Loại xe</span>
            <span className="font-semibold text-slate-800">
              {selectedSlot?.vehicleType}
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-50">
            <span className="text-slate-400">Người đặt</span>
            <span className="text-slate-600 font-mono">
              {selectedSlot?.reservedBy}
            </span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-slate-400">Ghi chú</span>
            <span className="text-slate-600 font-mono">
              {selectedSlot?.note}
            </span>
          </div>
        </div>

        {/* Nút hành động */}
        {isManager && (
          <div className="pt-2 flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              fullWidth
              icon={<Pencil className="w-3.5 h-3.5" />}
              onClick={() => onEditSlot?.(selectedSlot)}
              className="cursor-pointer"
            >
              Sửa
            </Button>
            <Button
              variant="dangerOutline"
              size="sm"
              fullWidth
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => onDeleteSlot?.(selectedSlot)}
              className="cursor-pointer"
            >
              Xóa
            </Button>
          </div>
        )}
      </div>

      {/* 2. Cập nhật trạng thái bảo trì / vận hành */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">
            Trạng thái vận hành
          </span>
          <span className="text-3xs text-slate-400">
            {isManager ? "Toàn quyền Quản lý" : "Quyền Kỹ thuật"}
          </span>
        </div>
        
        <div className="space-y-1.5">
          {/* Khóa bảo vệ: SlotDetailUpdateDeleteView chỉ cho phép IsManager thực hiện PATCH */}
          {isManager ? (
            <>
              <button
                type="button"
                disabled={getStatusActionState("AVAILABLE").disabled}
                title={getStatusActionState("AVAILABLE").reason || ""}
                onClick={() => handleRequestStatusChange("AVAILABLE")}
                className="w-full py-2 px-3 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-left transition flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {isMaintenanceWithActiveTicket
                      ? `Kết thúc bảo trì (Khôi phục ${reservedStatusLabel})`
                      : STATUS_CONFIRM_CONFIG.AVAILABLE.label}
                  </span>
                </span>
                {selectedSlot?.status === "AVAILABLE" && (
                  <span className="text-3xs text-slate-400 font-normal">Hiện tại</span>
                )}
              </button>
              {isMaintenanceWithActiveTicket && (
                <p className="text-3xs text-amber-600 px-1">
                  {activeTicketCode
                    ? `Ô đang gắn vé định kỳ (${activeTicketCode}) còn hiệu lực — kết thúc bảo trì sẽ khôi phục trạng thái ${reservedStatusLabel}.`
                    : `Ô đang gắn vé định kỳ còn hiệu lực — kết thúc bảo trì sẽ khôi phục trạng thái ${reservedStatusLabel}.`}
                </p>
              )}

              <button
                type="button"
                disabled={getStatusActionState("MAINTENANCE").disabled}
                title={getStatusActionState("MAINTENANCE").reason || ""}
                onClick={() => handleRequestStatusChange("MAINTENANCE")}
                className="w-full py-2 px-3 rounded-lg border border-amber-200 bg-amber-50/40 text-amber-800 hover:bg-amber-100/50 font-medium text-left transition flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Bảo trì / Tạm ngưng sử dụng</span>
                </span>
                {selectedSlot?.status === "MAINTENANCE" && (
                  <span className="text-3xs text-amber-700 font-normal">Hiện tại</span>
                )}
              </button>

              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <span className="block text-3xs text-slate-400 font-semibold uppercase tracking-wider">
                  Thao tác Quản trị đặc cách
                </span>
                <button
                  type="button"
                  disabled={getStatusActionState("OCCUPIED").disabled}
                  title={getStatusActionState("OCCUPIED").reason || ""}
                  onClick={() => handleRequestStatusChange("OCCUPIED")}
                  className="w-full py-2 px-3 rounded-lg border border-rose-200 bg-rose-50/50 text-rose-700 hover:bg-rose-100/60 font-medium text-left transition flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-2">
                    <Car className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>Gán thủ công: Có xe đỗ</span>
                  </span>
                  {selectedSlot?.status === "OCCUPIED" && (
                    <span className="text-3xs text-rose-600 font-normal">Hiện tại</span>
                  )}
                </button>
                <button
                  type="button"
                  disabled={getStatusActionState("RESERVED").disabled}
                  title={getStatusActionState("RESERVED").reason || ""}
                  onClick={() => handleRequestStatusChange("RESERVED")}
                  className="w-full py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium text-left transition flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Gán thủ công: Đã đặt trước</span>
                  </span>
                  {selectedSlot?.status === "RESERVED" && (
                    <span className="text-3xs text-slate-500 font-normal">Hiện tại</span>
                  )}
                </button>
              </div>
            </>
          ) : (
            <p className="text-3xs text-slate-400 pt-1">
              * Chỉ Quản lý (Manager) mới có quyền cập nhật trạng thái ô đỗ. Trạng thái{" "}
              <strong>Có xe đỗ (OCCUPIED)</strong> được hệ thống Barrier tự động ghi nhận khi xe quét vào cổng.
            </p>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingStatus)}
        onClose={() => {
          setPendingStatus(null);
          setOverrideReason("");
        }}
        onConfirm={handleConfirmStatusChange}
        variant={STATUS_CONFIRM_CONFIG[pendingStatus]?.variant || "info"}
        title={`Xác nhận đổi trạng thái ô ${selectedSlot?.slotCode || ""}`}
        description={
          pendingStatus
            ? `Bạn có chắc chắn muốn chuyển sang trạng thái "${STATUS_CONFIRM_CONFIG[pendingStatus]?.label}"? ${STATUS_CONFIRM_CONFIG[pendingStatus]?.description}`
            : ""
        }
        confirmText="Xác nhận"
        cancelText="Hủy"
      >
        {(pendingStatus === "OCCUPIED" || pendingStatus === "RESERVED") && (
          <div className="space-y-3 mt-2">
            {pendingStatus === "OCCUPIED" && selectedSlot?.status === "RESERVED" && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Ô đỗ hiện đang ở trạng thái <strong>Đã đặt trước</strong>. Gán thủ công{" "}
                  <strong>Có xe đỗ</strong> sẽ ghi đè trạng thái đặt chỗ này.
                </span>
              </div>
            )}
            <div>
              <label
                htmlFor="slot-override-reason"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Lý do gán thủ công (tùy chọn)
              </label>
              <input
                id="slot-override-reason"
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="VD: Lỗi cảm biến, xe đỗ nhầm ô..."
                maxLength={200}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}
