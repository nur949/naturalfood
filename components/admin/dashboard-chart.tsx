"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function DashboardChart({ data }: { data: Array<{ date: string; orders: number; revenue: number }> }) {
  return (
    <div className="h-64 sm:h-72 rounded-lg border bg-white p-2 sm:p-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="orders" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0a5b36" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0a5b36" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" fontSize={12} />
          <YAxis fontSize={12} />
          <Tooltip />
          <Area type="monotone" dataKey="orders" stroke="#0a5b36" fill="url(#orders)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
