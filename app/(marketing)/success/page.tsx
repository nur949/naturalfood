import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, Clock3, Home, PhoneCall, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const params = await searchParams;
  const { settings, content } = await getSiteSettings();
  const order = params.order
    ? await prisma.order.findUnique({ where: { orderNumber: params.order } }).catch(() => null)
    : null;
  const phone = content.contactPhone || settings.whatsappNumber || process.env.PUBLIC_CONTACT_PHONE || "01800000000";

  return (
    <main className="success-page">
      <section className="success-card">
        <div className="success-icon">
          <CheckCircle2 size={58} />
        </div>

        <p className="success-kicker">Order received successfully</p>
        <h1>আপনার অর্ডার গ্রহণ করা হয়েছে</h1>
        <p className="success-copy">
          আমাদের টিম দ্রুত ফোনে অর্ডার কনফার্ম করবে। কনফার্ম হওয়ার পর কুরিয়ারে পাঠানো হবে।
        </p>

        <div className="success-order-box">
          <span>Order ID</span>
          <strong>{params.order ?? "Processing"}</strong>
        </div>

        <div className="success-summary">
          <div>
            <span>Product</span>
            <strong>{order?.quantity ?? 1} x {settings.productName}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>{formatBDT(order?.total ?? settings.unitPrice + settings.deliveryFee)}</strong>
          </div>
          <div>
            <span>Payment</span>
            <strong>Cash on Delivery</strong>
          </div>
        </div>

        <div className="success-steps">
          <Step icon={<PhoneCall size={20} />} title="Confirmation call" text="আমরা ফোনে অর্ডার যাচাই করব।" />
          <Step icon={<Truck size={20} />} title="Courier dispatch" text="কনফার্ম হলে দ্রুত ডেলিভারিতে যাবে।" />
          <Step icon={<ShieldCheck size={20} />} title="Pay after receiving" text="প্রোডাক্ট হাতে পেয়ে পেমেন্ট করুন।" />
        </div>

        <div className="success-actions">
          <a href={`tel:${phone}`} className="success-primary">
            <PhoneCall size={18} /> Call support
          </a>
          <Link href="/" className="success-secondary">
            <Home size={18} /> Back to home
          </Link>
        </div>

        <p className="success-note">
          <Clock3 size={16} /> সাধারণত অফিস সময়ের মধ্যে দ্রুত কল করা হয়।
        </p>
      </section>
    </main>
  );
}

function Step({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div>
      <span>{icon}</span>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function formatBDT(amount: number) {
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ৳`;
}
