import { useState, useMemo, useRef } from "react";
import BaseModal from "../common/modal/BaseModal";
import Button from "../common/button/Button";
import ParkingSlotPicker from "../common/parking/ParkingSlotPicker";
import {
  useAvailableParkingSlots,
  resolveVehicleTypeCode,
} from "../../hooks/useAvailableParkingSlots";
import { isMockEnabled } from "../../config/appConfig";

export default function AssignSlotModal({ isOpen, onClose, vehicle, onAssignSlot }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dual-layer guard: actionPendingRef blocks synchronous multi-clicks before React re-render
  const actionPendingRef = useRef(false);

  const vehicleTypeCode = useMemo(() => resolveVehicleTypeCode(vehicle), [vehicle]);

  const {
    availableSlots,
    selectedSlotId,
    setSelectedSlotId,
    selectedSlot,
    isLoadingSlots,
    slotError: errorMessage,
    setSlotError: setErrorMessage,
  } = useAvailableParkingSlots({
    enabled: isOpen,
    vehicleTypeCode,
    licensePlate: vehicle?.licensePlate || "",
    filterReserved: true,
  });

  const handleConfirm = async () => {
    if (!selectedSlot || !vehicle || actionPendingRef.current) return;
    actionPendingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await onAssignSlot({ vehicle, slot: selectedSlot });
      onClose();
    } catch (err) {
      setErrorMessage(err?.data?.message || err?.message || "Không thể xếp ô đỗ cho xe này.");
    } finally {
      actionPendingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const currentSlotDisplay =
    vehicle?.parkingSlot?.display || vehicle?.parkingSlot?.code || vehicle?.slotCode || "";

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      isBusy={isSubmitting}
      title="Chỉ định vị trí ô đỗ"
      description="Xếp xe đang có mặt trong bãi vào ô đỗ thực tế khả dụng"
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-2xs text-slate-500 font-medium">
            {selectedSlot
              ? `Đã chọn: ${selectedSlot.floor} · ${selectedSlot.zone} · ${selectedSlot.code}`
              : "Vui lòng chọn 1 ô đỗ bên trên"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={isSubmitting}>
              Hủy bỏ
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirm}
              disabled={!selectedSlot || isSubmitting}
            >
              {isSubmitting ? "Đang xếp ô..." : "Xác nhận xếp ô"}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {vehicle && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-black font-mono px-2.5 py-1 bg-white border border-slate-300 rounded shadow-2xs text-slate-900 tracking-wide">
                {vehicle.licensePlate}
              </span>
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  {vehicle.model && vehicle.model !== "—"
                    ? `${vehicle.brand || ""} ${vehicle.model}`
                    : "Phương tiện"}
                </span>
                <span className="text-2xs text-slate-500 block">
                  Chủ xe: {vehicle.customer?.name || "Khách vãng lai"}
                </span>
              </div>
            </div>
            <span className="text-2xs font-semibold px-2.5 py-1 rounded-full border bg-slate-100 text-slate-700 border-slate-200">
              {vehicle.brand || "Ô tô"}
            </span>
          </div>
        )}

        {/* Badge đánh dấu chế độ dữ liệu ô đỗ */}
        {isMockEnabled("parkingLot") ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-3xs px-3 py-1.5 rounded-lg flex items-center justify-between">
            <span className="font-medium">
              ℹ️ Đang hiển thị danh sách ô đỗ mô phỏng (Sandbox). Backend chưa mở route <code>/api/v1/parking/slots/</code>.
            </span>
            <span className="font-semibold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded text-4xs uppercase tracking-wider">
              Mô phỏng
            </span>
          </div>
        ) : null}

        {errorMessage && (
          <div className="text-xs bg-rose-50 text-rose-700 border border-rose-200 px-3 py-2 rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Bộ chọn ô đỗ trực quan dùng chung */}
        <ParkingSlotPicker
          availableSlots={availableSlots}
          selectedSlotId={selectedSlotId}
          onSelectSlot={(id) => setSelectedSlotId(id)}
          isLoading={isLoadingSlots}
          maxHeight="max-h-[220px]"
          columns="grid-cols-4 sm:grid-cols-6 md:grid-cols-8"
          emptySelectionLabel={
            currentSlotDisplay
              ? `Vị trí hiện tại: ${currentSlotDisplay}`
              : "(Chưa chỉ định ô - Xe tự tìm chỗ)"
          }
        />
      </div>
    </BaseModal>
  );
}
