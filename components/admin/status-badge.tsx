import type { OrderStatus } from "@/lib/prisma-values";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const variant =
    status === "CANCELLED"
      ? "danger"
      : status === "DUPLICATE" || status === "SUSPICIOUS"
        ? "warning"
        : status === "DELIVERED" || status === "CONFIRMED"
          ? "default"
          : "muted";
  return <Badge variant={variant}>{status}</Badge>;
}
