import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusForm } from "@/components/admin/status-form";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { fraudCheck: true, statusLogs: { orderBy: { createdAt: "desc" }, include: { user: true } } }
  });
  if (!order) notFound();

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <div className="grid gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black break-words">{order.orderNumber}</h1>
          <div className="mt-2"><StatusBadge status={order.status} /></div>
        </div>
        <Card>
          <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <Info label="Name" value={order.fullName} />
            <Info label="Phone" value={order.phone} />
            <Info label="District" value={order.district} />
            <Info label="Address" value={order.address} />
            <Info label="Note" value={order.note ?? "-"} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <Info label="Quantity" value={String(order.quantity)} />
            <Info label="Unit price" value={formatBDT(order.unitPrice)} />
            <Info label="Delivery fee" value={formatBDT(order.deliveryFee)} />
            <Info label="Total" value={formatBDT(order.total)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Status history</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            {order.statusLogs.map((log) => (
              <div key={log.id} className="rounded-md border p-3">
                <div className="font-bold text-sm sm:text-base">{log.from ?? "CREATED"} {"->"} {log.to}</div>
                <p className="text-xs sm:text-sm text-muted-foreground">{log.note ?? "No note"} | {log.createdAt.toLocaleString()}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <aside className="grid content-start gap-6">
        <StatusForm orderId={order.id} status={order.status} note={order.adminNote} />
        <Card>
          <CardHeader><CardTitle className="text-lg">Fraud signals</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <Info label="Fraud score" value={`${order.fraudScore}%`} />
            <Info label="Duplicate" value={order.isDuplicate ? "Yes" : "No"} />
            <Info label="Suspicious" value={order.isSuspicious ? "Yes" : "No"} />
            <Info label="Same IP orders" value={String(order.fraudCheck?.rapidIpOrders ?? 0)} />
            <Info label="Same device orders" value={String(order.fraudCheck?.rapidDeviceOrders ?? 0)} />
            <div>
              <p className="font-semibold text-sm">Reasons</p>
              <p className="text-xs sm:text-sm text-muted-foreground">{Array.isArray(order.fraudCheck?.reasons) ? order.fraudCheck.reasons.join(", ") : "Clean"}</p>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between gap-2 sm:gap-4 border-b pb-2">
      <span className="text-xs sm:text-sm text-muted-foreground">{label}</span>
      <strong className="text-xs sm:text-sm text-right break-words">{value}</strong>
    </div>
  );
}
