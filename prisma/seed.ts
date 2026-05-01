import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.ADMIN_PASSWORD ?? "change-this-password";

  await prisma.settings.upsert({
    where: { key: "global" },
    update: {},
    create: {
      key: "global",
      shopName: "Organic Halua",
      productName: "Organic Halua Combo",
      unitPrice: 1200,
      compareAtPrice: 1800,
      deliveryFee: 0,
      whatsappNumber: process.env.WHATSAPP_NUMBER
    }
  });

  await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash: await bcrypt.hash(password, 12)
    },
    create: {
      email,
      name: "Admin",
      passwordHash: await bcrypt.hash(password, 12)
    }
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
