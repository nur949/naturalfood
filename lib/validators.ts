import { z } from "zod";
import { normalizePhone } from "./utils";

export const orderSchema = z.object({
  fullName: z.string().trim().min(2, "পূর্ণ নাম দিন").max(80),
  phone: z.string().trim().min(10, "সঠিক মোবাইল নম্বর দিন").transform(normalizePhone).refine(
    (value) => /^01[3-9]\d{8}$/.test(value),
    "বাংলাদেশি ১১ ডিজিট মোবাইল নম্বর দিন"
  ),
  address: z.string().trim().min(10, "সম্পূর্ণ ঠিকানা দিন").max(300),
  district: z.string().trim().min(2, "এলাকা / জেলা দিন").max(80),
  quantity: z.coerce.number().int().min(1).max(10),
  note: z.string().trim().max(240).optional().or(z.literal("")),
  website: z.string().max(0).optional(),
  source: z.string().optional(),
  fbclid: z.string().optional(),
  utmSource: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmContent: z.string().optional(),
  utmMedium: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const updateOrderSchema = z.object({
  status: z.enum(["NEW", "DUPLICATE", "SUSPICIOUS", "CONFIRMED", "PROCESSING", "DELIVERED", "CANCELLED"]),
  adminNote: z.string().max(1000).optional()
});
