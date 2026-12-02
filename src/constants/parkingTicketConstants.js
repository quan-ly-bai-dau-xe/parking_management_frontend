export const PARKING_TICKET_CATEGORY = Object.freeze({
  UNKNOWN: "UNKNOWN",
  RESERVED: "RESERVED",
  EXPIRED: "EXPIRED",
  PERIODIC: "PERIODIC",
  DATA_ERROR: "DATA_ERROR",
  CASUAL: "CASUAL",
  RESERVED_MISSING_TYPE: "RESERVED_MISSING_TYPE",
});

export const PARKING_TICKET_CATEGORY_CONFIG = Object.freeze({
  [PARKING_TICKET_CATEGORY.UNKNOWN]: {
    label: "Chưa xác định",
    className: "bg-amber-100 text-amber-800 border border-amber-300",
  },
  [PARKING_TICKET_CATEGORY.RESERVED]: {
    label: "Đặt trước",
    className: "bg-sky-100 text-sky-800 border border-sky-300",
  },
  [PARKING_TICKET_CATEGORY.EXPIRED]: {
    label: "Vé đã hết hạn",
    className: "bg-amber-100 text-amber-800 border border-amber-300",
  },
  [PARKING_TICKET_CATEGORY.PERIODIC]: {
    label: "Vé định kỳ",
    className: "bg-emerald-100 text-emerald-800 border border-emerald-300",
  },
  [PARKING_TICKET_CATEGORY.DATA_ERROR]: {
    label: "LỖI: API thiếu dữ liệu vé",
    className: "bg-rose-100 text-rose-800 border border-rose-300",
  },
  [PARKING_TICKET_CATEGORY.CASUAL]: {
    label: "Vé lượt",
    className: "bg-slate-100 text-slate-800 border border-slate-300",
  },
  [PARKING_TICKET_CATEGORY.RESERVED_MISSING_TYPE]: {
    label: "LỖI: Thiếu loại vé đặt trước",
    className: "bg-rose-100 text-rose-800 border border-rose-300",
  },
});
