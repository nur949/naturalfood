import { subMinutes } from "date-fns";
import { prisma } from "./prisma";
import { normalizePhone } from "./utils";

function similarity(a: string, b: string) {
  const left = new Set(a.toLowerCase().split(/\s+/).filter(Boolean));
  const right = new Set(b.toLowerCase().split(/\s+/).filter(Boolean));
  const overlap = [...left].filter((word) => right.has(word)).length;
  return overlap / Math.max(left.size, right.size, 1);
}

export async function runFraudCheck(input: {
  phone: string;
  address: string;
  ipAddress?: string;
  deviceHash?: string;
  honeypotTriggered?: boolean;
  rateLimitTriggered?: boolean;
}) {
  const phone = normalizePhone(input.phone);
  const recentWindow = subMinutes(new Date(), 30);
  const [samePhone, recentIp, recentDevice, addressCandidates] = await Promise.all([
    prisma.order.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } }),
    input.ipAddress
      ? prisma.order.count({ where: { ipAddress: input.ipAddress, createdAt: { gte: recentWindow } } })
      : Promise.resolve(0),
    input.deviceHash
      ? prisma.order.count({ where: { deviceHash: input.deviceHash, createdAt: { gte: recentWindow } } })
      : Promise.resolve(0),
    prisma.order.findMany({
      where: { createdAt: { gte: subMinutes(new Date(), 60 * 24 * 14) } },
      select: { id: true, address: true },
      take: 100,
      orderBy: { createdAt: "desc" }
    })
  ]);

  const similar = addressCandidates.filter((order) => similarity(order.address, input.address) >= 0.62);
  const reasons: string[] = [];
  let score = 0;

  if (samePhone) {
    score += 40;
    reasons.push("Duplicate phone number");
  }
  if (similar.length > 0) {
    score += 20;
    reasons.push("Similar address found");
  }
  if (recentIp >= 3) {
    score += 25;
    reasons.push("Many orders from same IP in 30 minutes");
  }
  if (recentDevice >= 2) {
    score += 25;
    reasons.push("Many orders from same device in 30 minutes");
  }
  if (input.honeypotTriggered) {
    score += 70;
    reasons.push("Honeypot field filled");
  }
  if (input.rateLimitTriggered) {
    score += 30;
    reasons.push("Rate limit triggered");
  }

  return {
    score: Math.min(score, 100),
    duplicateOrderId: samePhone?.id,
    duplicatePhone: Boolean(samePhone),
    similarAddress: similar.length > 0,
    similarOrderIds: similar.map((order) => order.id),
    rapidIpOrders: recentIp,
    rapidDeviceOrders: recentDevice,
    suspicious: score >= 45 || recentIp >= 3 || recentDevice >= 2,
    reasons
  };
}
