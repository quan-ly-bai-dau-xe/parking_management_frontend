/**
 * Xác định ô đỗ mục tiêu khi check-in:
 * - Ưu tiên ô người dùng chọn thủ công (`selectedSlotId`) nếu có trong `availableSlots`.
 * - Nếu không chọn thủ công, ưu tiên giữ nguyên ô cố định/đặt trước (`assignedSlotId`).
 * - Chỉ fallback sang ô trống đầu tiên (`availableSlots[0]`) khi xe không có ô cố định.
 */
export function resolveCheckInSlot({ availableSlots = [], selectedSlotId, assignedSlotId }) {
  const explicitSlot =
    selectedSlotId !== null && selectedSlotId !== undefined
      ? availableSlots.find(
          (s) =>
            String(s.id) === String(selectedSlotId) ||
            String(s.code || "").toUpperCase() === String(selectedSlotId).toUpperCase()
        ) || null
      : null;

  const chosenSlot = explicitSlot || (!assignedSlotId ? availableSlots[0] || null : null);
  const targetSlotId = chosenSlot?.id ?? assignedSlotId ?? null;

  return { chosenSlot, targetSlotId };
}

/**
 * Lấy mã ô đỗ thực tế để hiển thị thông báo sau khi check-in thành công.
 */
export function resolveConfirmedSlotCode({
  checkInResult,
  checkedInSession,
  chosenSlot,
  matchedVehicle,
}) {
  return (
    checkedInSession?.slot_code ||
    checkInResult?.slotCode ||
    checkInResult?.slot_code ||
    chosenSlot?.code ||
    matchedVehicle?.parkingSlot?.slotCode ||
    matchedVehicle?.parkingSlot?.display ||
    ""
  );
}
