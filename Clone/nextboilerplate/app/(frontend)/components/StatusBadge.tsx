import { STATUS_LABEL } from "../lib/orders";
import type { OrderStatus } from "../lib/types";

// Status jak naklejka na półce: w realizacji na żółtym papierze, zrealizowane czarnym drukiem,
// anulowane jedynym czerwonym akcentem (czerwień zarezerwowana dla anulowania i błędów).
const STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-tag text-ink border-ink",
  COMPLETED: "bg-ink text-white border-ink",
  CANCELLED: "bg-white text-alert border-alert",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block border-[1.5px] px-2 py-[3px] text-[12px] font-semibold uppercase leading-none tracking-[0.08em] ${STYLES[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
