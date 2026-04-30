"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const statuses: OrderStatus[] = ["NEW", "DUPLICATE", "SUSPICIOUS", "CONFIRMED", "PROCESSING", "DELIVERED", "CANCELLED"];

export function StatusForm({ orderId, status, note }: { orderId: string; status: OrderStatus; note?: string | null }) {
  const [value, setValue] = useState(status);
  const [adminNote, setAdminNote] = useState(note ?? "");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function save() {
    startTransition(async () => {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: value, adminNote })
      });
      if (!response.ok) {
        toast.error("Update failed");
        return;
      }
      toast.success("Order updated");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4 rounded-lg border bg-white p-5">
      <div className="grid gap-2">
        <Label>Status</Label>
        <Select value={value} onValueChange={(next) => setValue(next as OrderStatus)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {statuses.map((item) => (
              <SelectItem key={item} value={item}>{item}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label>Admin note</Label>
        <Textarea value={adminNote} onChange={(event) => setAdminNote(event.target.value)} />
      </div>
      <Button onClick={save} disabled={pending}>{pending ? "Saving..." : "Save changes"}</Button>
    </div>
  );
}
