import { format } from "date-fns";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/lib/analytics";
import { formatBDT } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardChart } from "@/components/admin/dashboard-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAdmin();
  const stats = await getDashboardStats();
  const grouped = new Map<string, { date: string; orders: number; revenue: number }>();
  for (const order of stats.trend) {
    const date = format(order.createdAt, "MMM d");
    const current = grouped.get(date) ?? { date, orders: 0, revenue: 0 };
    current.orders += 1;
    current.revenue += order.total;
    grouped.set(date, current);
  }

  const cards = [
    ["Today visitors", stats.visitorsToday],
    ["Orders today", stats.ordersToday],
    ["Confirmed", stats.confirmedToday],
    ["Delivered", stats.deliveredToday],
    ["Cancel rate", `${stats.cancelRate}%`],
    ["Duplicate orders", stats.duplicateToday],
    ["Revenue", formatBDT(stats.revenue)]
  ];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black">Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Daily sales, conversion quality, and fraud signals.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{label}</CardTitle></CardHeader>
            <CardContent><p className="text-xl sm:text-2xl font-black">{value}</p></CardContent>
          </Card>
        ))}
      </div>
      <DashboardChart data={[...grouped.values()]} />
      <Card>
        <CardHeader><CardTitle>Best districts</CardTitle></CardHeader>
        <CardContent className="grid gap-2">
          {stats.districts.map((item) => (
            <div key={item.district} className="flex justify-between border-b py-2">
              <span>{item.district}</span>
              <strong>{item._count.district}</strong>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
