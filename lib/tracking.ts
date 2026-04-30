import crypto from "crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { PixelEventName, type PixelEventName as PixelEventNameType } from "./prisma-values";

export function pixelEventId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function recordPixelEvent(input: {
  eventName: PixelEventNameType;
  eventId?: string;
  orderId?: string;
  sessionId?: string;
  payload: Record<string, unknown>;
}) {
  const eventId = input.eventId ?? pixelEventId(input.eventName.toLowerCase());
  const event = await prisma.pixelEvent.create({
    data: {
      eventName: input.eventName,
      eventId,
      orderId: input.orderId,
      sessionId: input.sessionId,
      payload: input.payload as Prisma.InputJsonValue
    }
  });

  if (process.env.META_ACCESS_TOKEN && process.env.NEXT_PUBLIC_META_PIXEL_ID) {
    const sent = await sendMetaCapi({
      eventName: input.eventName,
      eventId,
      payload: input.payload
    });
    await prisma.pixelEvent.update({
      where: { id: event.id },
      data: { sentToMeta: sent.ok, metaResponse: sent.response }
    });
  }

  return { ...event, eventId };
}

async function sendMetaCapi(input: {
  eventName: PixelEventNameType;
  eventId: string;
  payload: Record<string, unknown>;
}) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!pixelId || !accessToken) return { ok: false, response: null };

  const response = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${accessToken}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      test_event_code: process.env.META_TEST_EVENT_CODE || undefined,
      data: [
        {
          event_name: toMetaEventName(input.eventName),
          event_time: Math.floor(Date.now() / 1000),
          event_id: input.eventId,
          action_source: "website",
          custom_data: input.payload
        }
      ]
    }),
    cache: "no-store"
  });
  const json = await response.json().catch(() => null);
  return { ok: response.ok, response: json };
}

function toMetaEventName(eventName: PixelEventNameType) {
  const map: Record<PixelEventNameType, string> = {
    PAGE_VIEW: "PageView",
    VIEW_CONTENT: "ViewContent",
    INITIATE_CHECKOUT: "InitiateCheckout",
    LEAD: "Lead",
    PURCHASE: "Purchase"
  };
  return map[eventName];
}
