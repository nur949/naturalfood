import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OrderStatus, PixelEventName } from "@/lib/prisma-values";
import { rateLimit } from "@/lib/rate-limit";
import { runFraudCheck } from "@/lib/fraud";
import { getClientIp, hashDevice, orderNumber } from "@/lib/utils";
import { orderSchema } from "@/lib/validators";
import { recordPixelEvent } from "@/lib/tracking";
import { sendAdminSms, sendOrderSms } from "@/lib/sms";
import { databaseSetupMessage, isDatabaseConfigured } from "@/lib/db-config";
import { districts } from "@/lib/districts";

function extractDistrictFromAddress(address: string) {
  const cleaned = address.replace(/\s+/g, " ").trim().toLowerCase();

  const match = districts.find((district) => cleaned.includes(district.toLowerCase()));
  if (match) return match;

  const segments = cleaned.split(/[,;]+/).map((segment) => segment.trim()).filter(Boolean);
  if (segments.length > 1) {
    return segments[segments.length - 1];
  }

  const words = cleaned.split(" ").filter(Boolean);
  return words.slice(-2).join(" ") || cleaned;
}

export async function POST(request: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ message: databaseSetupMessage() }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const parsed = orderSchema.safeParse(body);
    const ipAddress = getClientIp(request.headers);
    const userAgent = request.headers.get("user-agent") ?? "";
    const deviceHash = hashDevice(`${userAgent}:${request.headers.get("accept-language") ?? ""}`);
    const limited = rateLimit(`order:${ipAddress}`, 5, 10 * 60 * 1000);

    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid order data" }, { status: 400 });
    }

    const honeypotTriggered = Boolean(parsed.data.website);
    const fraud = await safeFraudCheck({
      phone: parsed.data.phone,
      address: parsed.data.address,
      ipAddress,
      deviceHash,
      honeypotTriggered,
      rateLimitTriggered: !limited.ok
    });

    if (honeypotTriggered || !limited.ok) {
      return NextResponse.json({ message: "আপনার অর্ডার গ্রহণ করা যায়নি। একটু পরে চেষ্টা করুন।" }, { status: 429 });
    }

    const settings = await prisma.settings.upsert({
      where: { key: "global" },
      update: {},
      create: { key: "global" }
    });
    const total = parsed.data.quantity * settings.unitPrice + settings.deliveryFee;
    const status = fraud.duplicatePhone
      ? OrderStatus.DUPLICATE
      : fraud.suspicious
        ? OrderStatus.SUSPICIOUS
        : OrderStatus.NEW;

    const order = await prisma.order.create({
      data: {
        orderNumber: orderNumber(),
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        address: parsed.data.address,
        district: extractDistrictFromAddress(parsed.data.address),
        quantity: parsed.data.quantity,
        note: parsed.data.note || null,
        unitPrice: settings.unitPrice,
        deliveryFee: settings.deliveryFee,
        total,
        status,
        isDuplicate: fraud.duplicatePhone,
        isSuspicious: fraud.suspicious,
        fraudScore: fraud.score,
        duplicateOfId: fraud.duplicateOrderId,
        similarOrderIds: fraud.similarOrderIds,
        ipAddress,
        userAgent,
        deviceHash,
        source: parsed.data.source,
        fbclid: parsed.data.fbclid,
        utmSource: parsed.data.utmSource,
        utmCampaign: parsed.data.utmCampaign,
        utmContent: parsed.data.utmContent,
        utmMedium: parsed.data.utmMedium,
        statusLogs: {
          create: { to: status, note: fraud.reasons.join(", ") || "Order created" }
        },
        fraudCheck: {
          create: {
            duplicatePhone: fraud.duplicatePhone,
            similarAddress: fraud.similarAddress,
            rapidIpOrders: fraud.rapidIpOrders,
            rapidDeviceOrders: fraud.rapidDeviceOrders,
            honeypotTriggered,
            rateLimitTriggered: !limited.ok,
            score: fraud.score,
            reasons: fraud.reasons
          }
        }
      }
    });

    const event = await recordLeadEvent(order.id, order.orderNumber, order.quantity, total, settings.productName);

    Promise.allSettled([
      sendOrderSms(order.phone, order.orderNumber, settings.productName),
      process.env.ADMIN_SMS_ENABLED === "true" ? sendAdminSms(order.orderNumber, order.phone) : Promise.resolve(null)
    ]).catch(() => null);

    return NextResponse.json({
      ok: true,
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      isDuplicate: order.isDuplicate,
      eventId: event.eventId
    });
  } catch (error) {
    console.error("Order placement failed", error);
    return NextResponse.json({ message: "Order could not be placed. Please check database setup." }, { status: 500 });
  }
}

async function safeFraudCheck(input: Parameters<typeof runFraudCheck>[0]) {
  try {
    return await runFraudCheck(input);
  } catch (error) {
    console.error("Fraud check skipped", error);
    return {
      score: 0,
      duplicateOrderId: undefined,
      duplicatePhone: false,
      similarAddress: false,
      similarOrderIds: [],
      rapidIpOrders: 0,
      rapidDeviceOrders: 0,
      suspicious: false,
      reasons: ["Fraud check unavailable"]
    };
  }
}

async function recordLeadEvent(orderId: string, orderNumberValue: string, quantity: number, total: number, productName: string) {
  try {
    return await recordPixelEvent({
      eventName: PixelEventName.LEAD,
      orderId,
      payload: {
        value: total,
        currency: "BDT",
        order_number: orderNumberValue,
        quantity,
        content_name: productName
      }
    });
  } catch (error) {
    console.error("Pixel event skipped", error);
    return { eventId: null };
  }
}
