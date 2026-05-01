import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { OrderStatus, type OrderStatus as OrderStatusType } from "@/lib/prisma-values";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/admin/status-badge";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; status?: OrderStatusType }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const where: Prisma.OrderWhereInput = {
    ...(params.status ? { status: params.status } : {}),
    ...(params.q
      ? {
          OR: [
            { phone: { contains: params.q, mode: "insensitive" } },
            { fullName: { contains: params.q, mode: "insensitive" } },
            { orderNumber: { contains: params.q, mode: "insensitive" } }
          ]
        }
      : {})
  };
  const orders = await prisma.order.findMany({ where, orderBy: { createdAt: "asc" }, take: 100 });

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black">Orders</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Search, filter, update and export COD orders.</p>
        </div>
        <Button asChild variant="outline" className="text-sm sm:text-base"><a href="/api/admin/export">Export CSV</a></Button>
      </div>
      <Card>
        <CardContent className="p-4">
          <form className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-[1fr_220px_auto]">
            <Input name="q" placeholder="Search phone, name, order ID" defaultValue={params.q} />
            <select name="status" defaultValue={params.status ?? ""} className="h-11 rounded-md border bg-white px-3 text-sm">
              <option value="">All statuses</option>
              {Object.values(OrderStatus).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <Button className="sm:col-span-2 md:col-span-1">Filter</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fraud</TableHead>
                <TableHead>Total</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order, index) => {
                const isFraud = order.isDuplicate || order.isSuspicious || order.fraudScore > 0;
                return (
                  <TableRow key={order.id}>
                    <TableCell className="min-w-max">{index + 1}</TableCell>
                    <TableCell className="min-w-max">
                      <div className="font-bold">{order.orderNumber}</div>
                      <div className="text-xs text-muted-foreground">{order.createdAt.toLocaleString()}</div>
                    </TableCell>
                    <TableCell className="min-w-max">
                      <div className="font-bold">{order.fullName}</div>
                      <div className="text-xs text-muted-foreground">{order.phone} | {order.district}</div>
                    </TableCell>
                    <TableCell className="min-w-max"><StatusBadge status={order.status} /></TableCell>
                    <TableCell className="min-w-max">
                      <Badge variant={isFraud ? "danger" : "info"}>
                        {isFraud ? `Fraud ${order.fraudScore}%` : "Real"}
                      </Badge>
                    </TableCell>
                    <TableCell className="min-w-max">{formatBDT(order.total)}</TableCell>
                    <TableCell className="min-w-max"><Button asChild size="sm"><Link href={`/admin/orders/${order.id}`}>Open</Link></Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
