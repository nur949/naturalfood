export const OrderStatus = {
  NEW: "NEW",
  DUPLICATE: "DUPLICATE",
  SUSPICIOUS: "SUSPICIOUS",
  CONFIRMED: "CONFIRMED",
  PROCESSING: "PROCESSING",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED"
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const PixelEventName = {
  PAGE_VIEW: "PAGE_VIEW",
  VIEW_CONTENT: "VIEW_CONTENT",
  INITIATE_CHECKOUT: "INITIATE_CHECKOUT",
  LEAD: "LEAD",
  PURCHASE: "PURCHASE"
} as const;

export type PixelEventName = (typeof PixelEventName)[keyof typeof PixelEventName];
