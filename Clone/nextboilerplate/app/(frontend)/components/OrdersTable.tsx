import { ButtonLink } from "./Button";
import { DataTable, Td, Tr } from "./DataTable";
import { StatusBadge } from "./StatusBadge";
import { formatPrice } from "../lib/money";
import { formatDate, formatPieces } from "../lib/orders";
import type { OrderSummary } from "../lib/types";

/** Lista zamówień (/orders i „Wcześniejsze zamówienia” na dashboardzie): jeden link na wiersz, przez numer. */
export function OrdersTable({ orders }: { orders: OrderSummary[] }) {
  return (
    <DataTable
      columns={[
        { label: "Numer", width: "w-[28%]" },
        { label: "Złożone", width: "w-[22%]" },
        { label: "Status", width: "w-[22%]" },
        { label: "Produkty", width: "w-[14%]", align: "right" },
        { label: "Suma", width: "w-[14%]", align: "right" },
      ]}
    >
      {orders.map((o) => (
        <Tr key={o.id} hover>
          <Td>
            <ButtonLink variant="plain" href={`/orders/${o.id}`}>
              <span className="sr-only">Zamówienie </span>
              {o.order_number}
            </ButtonLink>
          </Td>
          <Td className="text-ink-soft">{formatDate(o.created_at)}</Td>
          <Td>
            <StatusBadge status={o.status} />
          </Td>
          <Td align="right">{formatPieces(o.items_count)}</Td>
          <Td align="right" className="font-semibold">
            {formatPrice(o.total_amount)}
          </Td>
        </Tr>
      ))}
    </DataTable>
  );
}
