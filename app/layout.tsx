import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Organic Halua | Cash on Delivery Bangladesh",
    template: "%s | Organic Halua"
  },
  description: "Bangladesh COD single product order page for organic halua and massage oil combo.",
  openGraph: {
    title: "Organic Halua COD Offer",
    description: "Fast cash on delivery order for Bangladesh customers.",
    url: siteUrl,
    siteName: "Organic Halua",
    locale: "bn_BD",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Organic Halua COD Offer",
    description: "Order fast with cash on delivery."
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
