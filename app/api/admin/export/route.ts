import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await requireAdmin();
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5000 });
  const header = ["Order ID", "Name", "Phone", "District", "Address", "Quantity", "Total", "Status", "Fraud", "Created"];
  const rows = orders.map((order) => [
    order.orderNumber,
    order.fullName,
    order.phone,
    order.district,
    order.address,
    order.quantity,
    order.total,
    order.status,
    order.fraudScore,
    order.createdAt.toISOString()
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="orders-${Date.now()}.csv"`
    }
  });
}
