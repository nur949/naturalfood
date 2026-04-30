import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { PixelEventName } from "@/lib/prisma-values";
import { getClientIp, hashDevice } from "@/lib/utils";
import { recordPixelEvent } from "@/lib/tracking";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const eventName = body?.eventName as keyof typeof PixelEventName | undefined;
  const ipAddress = getClientIp(request.headers);
  const userAgent = request.headers.get("user-agent") ?? "";
  const deviceHash = hashDevice(`${userAgent}:${request.headers.get("accept-language") ?? ""}`);
  const sessionId = request.cookies.get("session_id")?.value ?? crypto.randomUUID();

  if (!eventName || !PixelEventName[eventName]) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await prisma.visitorLog.create({
    data: {
      sessionId,
      ipAddress,
      userAgent,
      deviceHash,
      path: body?.path ?? "/",
      referrer: request.headers.get("referer"),
      fbclid: body?.fbclid,
      utmSource: body?.utmSource,
      utmCampaign: body?.utmCampaign
    }
  });

  const event = await recordPixelEvent({
    eventName: PixelEventName[eventName],
    sessionId,
    payload: { path: body?.path ?? "/", source: "browser" }
  });

  const response = NextResponse.json({ ok: true, eventId: event.eventId });
  response.cookies.set("session_id", sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });
  return response;
}
