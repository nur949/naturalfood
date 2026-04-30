"use client";

import Image from "next/image";
import { Lock } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import type { SiteContent } from "@/lib/site-content";

type OrderFormProps = {
  content: SiteContent;
  productName: string;
  productImage: string;
  unitPrice: number;
  deliveryFee: number;
};

export function OrderForm({ content, productName, productImage, unitPrice, deliveryFee }: OrderFormProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState<null | { type: "success" | "duplicate"; orderNumber: string }>(null);
  const total = unitPrice + deliveryFee;
  const priceText = formatClassicBDT(total);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setLoading(true);
    window.fbq?.("track", "InitiateCheckout", { value: total, currency: "BDT" });
    fetch("/api/tracking", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ eventName: "INITIATE_CHECKOUT", path: window.location.pathname, value: total })
    }).catch(() => null);

    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: payload.fullName,
        address: payload.address,
        phone: payload.phone,
        district: "Bangladesh",
        quantity: 1,
        note: "",
        website: payload.website,
        fbclid: params.get("fbclid") ?? undefined,
        utmSource: params.get("utm_source") ?? undefined,
        utmCampaign: params.get("utm_campaign") ?? undefined,
        utmContent: params.get("utm_content") ?? undefined,
        utmMedium: params.get("utm_medium") ?? undefined
      })
    });

    const json = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(json.message ?? content.validationErrorText);
      return;
    }

    window.fbq?.("track", "Lead", { value: total, currency: "BDT" }, { eventID: json.eventId });
    setPopup({ type: json.isDuplicate ? "duplicate" : "success", orderNumber: json.orderNumber });
    if (!json.isDuplicate) {
      window.setTimeout(() => router.push(`/success?order=${json.orderNumber}`), 1200);
    }
  }

  return (
    <>
      {popup ? (
        <div className="order-popup" role="dialog" aria-modal="true">
          <div>
            <h3>{popup.type === "duplicate" ? "Already order korechen, taina?" : "Order successful"}</h3>
            <p>
              {popup.type === "duplicate"
                ? "Ei phone number diye age order kora hoyeche. Amader team phone e confirm korbe."
                : "Apnar order receive hoyeche. Success page e niye jawa hocche."}
            </p>
            <strong>Order ID: {popup.orderNumber}</strong>
            <button type="button" onClick={() => popup.type === "success" ? router.push(`/success?order=${popup.orderNumber}`) : setPopup(null)}>
              {popup.type === "success" ? "Success page" : "Close"}
            </button>
          </div>
        </div>
      ) : null}
      <form onSubmit={submit} className="classic-order-form">
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <h2 className="checkout-title">{content.checkoutTitle}</h2>

        <div className="checkout-grid">
          <section>
            <h3>{content.billingTitle}</h3>
            <input name="fullName" autoFocus required placeholder={content.namePlaceholder} autoComplete="name" />
            <input name="address" required placeholder={content.addressPlaceholder} autoComplete="street-address" />
            <input name="phone" required placeholder={content.phonePlaceholder} inputMode="tel" autoComplete="tel" />
          </section>

          <section className="order-summary">
          <h3>{content.orderTitle}</h3>
          <div className="summary-head">
            <strong>{content.orderProductHeader}</strong>
            <strong>{content.orderSubtotalHeader}</strong>
          </div>
          <div className="summary-product">
            <div className="product-line">
              <Image src={productImage} alt={productName} width={54} height={54} />
              <span>{productName}</span>
            </div>
            <span>× 1&nbsp;&nbsp; {priceText}</span>
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{priceText}</span>
          </div>
          <div className="summary-row total">
            <strong>Total</strong>
            <strong>{priceText}</strong>
          </div>
          <div className="cod-box">
            <p>{content.codTitle}</p>
            <div>{content.codDescription}</div>
          </div>
          <button type="submit" disabled={loading}>
            <Lock size={18} />
            {loading ? "Processing..." : `${content.placeOrderPrefix}  ${priceText}`}
          </button>
          </section>
        </div>
      </form>
    </>
  );
}

function formatClassicBDT(amount: number) {
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ৳`;
}
