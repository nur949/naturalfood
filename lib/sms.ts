import { product } from "./product";

type SmsPayload = {
  to: string;
  message: string;
};

export async function sendSms(payload: SmsPayload) {
  if (process.env.SMS_PROVIDER === "mock" || !process.env.SMS_API_URL) {
    console.info("SMS mock", payload);
    return { ok: true, provider: "mock" };
  }

  const response = await fetch(process.env.SMS_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.SMS_API_KEY ?? ""}`
    },
    body: JSON.stringify({
      api_key: process.env.SMS_API_KEY,
      sender_id: process.env.SMS_SENDER_ID,
      number: payload.to,
      message: payload.message
    }),
    cache: "no-store"
  });

  return { ok: response.ok, provider: process.env.SMS_PROVIDER };
}

export async function sendOrderSms(phone: string, orderNumber: string, productName = product.name) {
  return sendSms({
    to: phone,
    message: `Thank you. Your ${productName} order received. Order ID: ${orderNumber}.`
  });
}

export async function sendAdminSms(orderNumber: string, phone: string) {
  const adminPhone = process.env.ADMIN_PHONE;
  if (!adminPhone) return null;
  return sendSms({
    to: adminPhone,
    message: `New Order Received: ${orderNumber}, Phone: ${phone}`
  });
}
