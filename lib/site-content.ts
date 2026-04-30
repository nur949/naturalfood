import { prisma } from "./prisma";
import { isDatabaseConfigured } from "./db-config";

export type SiteContent = {
  heroTitle1: string;
  heroTitle2: string;
  heroSubtitle: string;
  orderButtonText: string;
  offerBanner: string;
  miniLabelTop: string;
  miniLabelMiddle: string;
  miniLabelBottom: string;
  productImage: string;
  benefitsTitle: string;
  benefits: string[];
  warningText: string;
  checkoutTitle: string;
  billingTitle: string;
  namePlaceholder: string;
  addressPlaceholder: string;
  phonePlaceholder: string;
  orderTitle: string;
  orderProductHeader: string;
  orderSubtotalHeader: string;
  codTitle: string;
  codDescription: string;
  placeOrderPrefix: string;
  usageTitle: string;
  usageParagraphs: string[];
  trustNote: string;
  footerText: string;
  contactLabel: string;
  contactPhone: string;
  validationErrorText: string;
};

export const defaultSiteContent: SiteContent = {
  heroTitle1: "পুরুষ এর হারানো যৌ-বন ফিরিয়ে আনবে এই হালুয়া।",
  heroTitle2: "দেশের লক্ষ লক্ষ মানুষ উপকৃত হচ্ছে",
  heroSubtitle: "নিয়মিত ৭ দিন সেবনেই প্রাথমিক ফলাফল বুঝতে শুরু করবেন। এবং এক মাস সেবনে স্থায়ীভাবে সমাধান পাবেন",
  orderButtonText: "অর্ডার করতে চাই",
  offerBanner: "🔥৭ দিনের জন্য সাথে পাচ্ছেন, ৩০ মিনিট\nএকটি ম্যাসেজ অয়েল একদম ফ্রি 🔥",
  miniLabelTop: "৫০০ গ্রাম হালুয়া",
  miniLabelMiddle: "৩০ মিনিট ম্যাসেজ অয়েল",
  miniLabelBottom: "সাইজ ও সময় দুটিই বৃদ্ধি করবে",
  productImage: "/product-combo.svg",
  benefitsTitle: "হালুয়া ও মালিশের উপকারিতাঃ",
  benefits: [
    "যৌ-ন শক্তি বৃদ্ধি করে",
    "দ্রুত বী-র্যপাত রোধ করে",
    "শক্ত মো/টা ও লম্বা করে👌",
    "শু-ক্রানুর পরিমান বৃদ্ধি করে",
    "লিঙ্গের টিস্যু বহুগুনে বৃদ্ধি করে",
    "বী-র্য গাঢ় ও শক্তিশালী করে",
    "২-৩ ইঞ্চি লম্বা করবে।",
    "আ/গা মোটা গো/ড়া চিকন সমস্যার সমাধান করবে।",
    "টানা ৩-৪ বার করতে পারবেন।"
  ],
  warningText: "বিশেষঃ ৭ দিন পরে ফ্রি অফার টি আর থাকবে না ❌",
  checkoutTitle: "সঠিক তথ্য দিয়ে অর্ডার করুন",
  billingTitle: "Billing details",
  namePlaceholder: "আপনার নাম লিখুন *",
  addressPlaceholder: "আপনার সম্পূর্ণ ঠিকানা লিখুন *",
  phonePlaceholder: "আপনার মোবাইল নাম্বার লিখুন *",
  orderTitle: "Your order",
  orderProductHeader: "Product",
  orderSubtotalHeader: "Subtotal",
  codTitle: "Cash on delivery",
  codDescription: "প্রোডাক্ট হাতে পেয়ে মূল্য পরিশোধ করুন",
  placeOrderPrefix: "Place Order",
  usageTitle: "হালুয়া ও মেসেজ অয়েল ব্যবহারের নিয়ম",
  usageParagraphs: [
    "প্রতিদিন রাতে, খাবার ৩০ মিনিট পরে, আধা-চামচ হালুয়া চেটে খাবেন অথবা পানিতে মিশ্র করে খাবেন। অথবা দুধ থাকলে দুধের সাথে মিক্স করে খাবেন।",
    "আর ম্যাসেজ অয়েল টি প্রতিদিন রাতে, আপনার বিশেষ অঙ্গে, নিচ থেকে উপরের ভেতরে ২/৩ মিনিট মালিশ করবেন।"
  ],
  trustNote: "*** ফ্রি হোম ডেলিভারি সুবিধা। ফ্রি হেলথ টিপস। প্রোডাক্ট হাতে পেয়ে কোয়ালিটি যাচাই করে\nপেমেন্ট করার সুবিধা। আমরা সুনাম ও বিশ্বাসে ব্যবসা করি তাই প্রতারিত হওয়ার ভয় নেই।",
  footerText: "Copyright © 2025 Sotota Organic",
  contactLabel: "Contact us",
  contactPhone: "01800000000",
  validationErrorText: "অর্ডার সাবমিট হয়নি"
};

export async function getSiteSettings() {
  try {
    const settings = await getEditableSiteSettings();

    return {
      settings,
      content: normalizeSiteContent(settings.siteContent)
    };
  } catch (error) {
    console.error("Falling back to default site settings", error);
    return {
      settings: defaultSettings(),
      content: defaultSiteContent
    };
  }
}

export async function getEditableSiteSettings() {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured");
  }

  return prisma.settings.upsert({
    where: { key: "global" },
    update: {},
    create: { key: "global" }
  });
}

export function normalizeSiteContent(value: unknown): SiteContent {
  const input = isRecord(value) ? value : {};
  return {
    ...defaultSiteContent,
    ...input,
    benefits: normalizeLines(input.benefits, defaultSiteContent.benefits),
    usageParagraphs: normalizeLines(input.usageParagraphs, defaultSiteContent.usageParagraphs)
  };
}

export function contentFromForm(formData: FormData): SiteContent {
  return {
    heroTitle1: text(formData, "heroTitle1"),
    heroTitle2: text(formData, "heroTitle2"),
    heroSubtitle: text(formData, "heroSubtitle"),
    orderButtonText: text(formData, "orderButtonText"),
    offerBanner: text(formData, "offerBanner"),
    miniLabelTop: text(formData, "miniLabelTop"),
    miniLabelMiddle: text(formData, "miniLabelMiddle"),
    miniLabelBottom: text(formData, "miniLabelBottom"),
    productImage: text(formData, "productImage"),
    benefitsTitle: text(formData, "benefitsTitle"),
    benefits: lines(text(formData, "benefits")),
    warningText: text(formData, "warningText"),
    checkoutTitle: text(formData, "checkoutTitle"),
    billingTitle: text(formData, "billingTitle"),
    namePlaceholder: text(formData, "namePlaceholder"),
    addressPlaceholder: text(formData, "addressPlaceholder"),
    phonePlaceholder: text(formData, "phonePlaceholder"),
    orderTitle: text(formData, "orderTitle"),
    orderProductHeader: text(formData, "orderProductHeader"),
    orderSubtotalHeader: text(formData, "orderSubtotalHeader"),
    codTitle: text(formData, "codTitle"),
    codDescription: text(formData, "codDescription"),
    placeOrderPrefix: text(formData, "placeOrderPrefix"),
    usageTitle: text(formData, "usageTitle"),
    usageParagraphs: lines(text(formData, "usageParagraphs")),
    trustNote: text(formData, "trustNote"),
    footerText: text(formData, "footerText"),
    contactLabel: text(formData, "contactLabel"),
    contactPhone: text(formData, "contactPhone"),
    validationErrorText: text(formData, "validationErrorText")
  };
}

function text(formData: FormData, key: keyof SiteContent) {
  const fallback = defaultSiteContent[key];
  const fallbackText = Array.isArray(fallback) ? fallback.join("\n") : String(fallback ?? "");
  const value = String(formData.get(key) ?? "");
  return value.trim() || fallbackText;
}

function lines(value: string) {
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function normalizeLines(value: unknown, fallback: string[]) {
  if (Array.isArray(value)) {
    const items = value.map((item) => String(item).trim()).filter(Boolean);
    return items.length ? items : fallback;
  }
  if (typeof value === "string") {
    const items = lines(value);
    return items.length ? items : fallback;
  }
  return fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function defaultSettings() {
  return {
    id: "global",
    key: "global",
    shopName: "Organic Halua",
    productName: "হালুয়া মহব্বত",
    unitPrice: 1200,
    compareAtPrice: 1800,
    deliveryFee: 0,
    lowStockCount: 27,
    whatsappNumber: null,
    pixelId: null,
    gaId: null,
    siteContent: {},
    smsEnabled: true,
    adminSmsEnabled: false,
    updatedAt: new Date()
  };
}
