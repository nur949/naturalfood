import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus, PixelEventName } from "@/lib/prisma-values";
import { updateOrderSchema } from "@/lib/validators";
import { recordPixelEvent } from "@/lib/tracking";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  const current = await prisma.order.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const order = await prisma.order.update({
    where: { id },
    data: {
      status: parsed.data.status,
      adminNote: parsed.data.adminNote,
      confirmedAt: parsed.data.status === OrderStatus.CONFIRMED ? new Date() : current.confirmedAt,
      deliveredAt: parsed.data.status === OrderStatus.DELIVERED ? new Date() : current.deliveredAt,
      statusLogs: {
        create: {
          userId: admin.id,
          from: current.status,
          to: parsed.data.status,
          note: parsed.data.adminNote
        }
      }
    }
  });

  if (parsed.data.status === OrderStatus.CONFIRMED) {
    await recordPixelEvent({
      eventName: PixelEventName.PURCHASE,
      orderId: order.id,
      payload: { value: order.total, currency: "BDT", order_number: order.orderNumber }
    });
  }

  return NextResponse.json({ ok: true, order });
}
