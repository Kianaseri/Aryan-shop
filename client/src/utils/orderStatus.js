const STATUS_LABELS = {
  pending_payment: "در انتظار پرداخت",
  paid: "پرداخت‌شده",
  processing: "در حال آماده‌سازی",
  shipped: "ارسال‌شده",
  delivered: "تحویل‌شده",
  cancelled: "لغوشده",
};

const ACTION_LABELS = {
  paid: "ثبت پرداخت",
  processing: "شروع آماده‌سازی",
  shipped: "ثبت ارسال",
  delivered: "ثبت تحویل",
  cancelled: "لغو سفارش",
};

export const ORDER_STATUSES = Object.keys(STATUS_LABELS);

export function getStatusLabel(status) {
  return STATUS_LABELS[status] ?? status;
}

export function getStatusActionLabel(status) {
  return ACTION_LABELS[status] ?? status;
}
