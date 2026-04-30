import { startOfDay, subDays } from "date-fns";
import { OrderStatus } from "./prisma-values";
import { prisma } from "./prisma";

export async function getDashboardStats() {
  const today = startOfDay(new Date());
  const last7 = subDays(today, 7);
  const [
    visitorsToday,
    ordersToday,
    confirmedToday,
    deliveredToday,
    cancelledToday,
    duplicateToday,
    revenue,
    districts,
    trend
  ] = await Promise.all([
    prisma.visitorLog.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { status: OrderStatus.CONFIRMED, createdAt: { gte: today } } }),
    prisma.order.count({ where: { status: OrderStatus.DELIVERED, createdAt: { gte: today } } }),
    prisma.order.count({ where: { status: OrderStatus.CANCELLED, createdAt: { gte: today } } }),
    prisma.order.count({ where: { isDuplicate: true, createdAt: { gte: today } } }),
    prisma.order.aggregate({
      where: { status: { in: [OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.DELIVERED] } },
      _sum: { total: true }
    }),
    prisma.order.groupBy({
      by: ["district"],
      _count: { district: true },
      orderBy: { _count: { district: "desc" } },
      take: 6
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: last7 } },
      select: { createdAt: true, total: true, status: true },
      orderBy: { createdAt: "asc" }
    })
  ]);

  return {
    visitorsToday,
    ordersToday,
    confirmedToday,
    deliveredToday,
    cancelledToday,
    duplicateToday,
    cancelRate: ordersToday ? Math.round((cancelledToday / ordersToday) * 100) : 0,
    revenue: revenue._sum.total ?? 0,
    districts,
    trend
  };
}
