import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contentFromForm, getEditableSiteSettings, getSiteSettings, normalizeSiteContent } from "@/lib/site-content";
import { isDatabaseConfigured } from "@/lib/db-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

async function saveSettings(formData: FormData) {
  "use server";
  await requireAdmin();
  if (!isDatabaseConfigured()) return;

  const siteContent = contentFromForm(formData);
  const uploadedImage = await saveProductImage(formData.get("productImageFile"));
  if (uploadedImage) siteContent.productImage = uploadedImage;

  await prisma.settings.upsert({
    where: { key: "global" },
    update: {
      shopName: String(formData.get("shopName")),
      productName: String(formData.get("productName")),
      unitPrice: Number(formData.get("unitPrice")),
      compareAtPrice: Number(formData.get("compareAtPrice")),
      deliveryFee: Number(formData.get("deliveryFee")),
      lowStockCount: Number(formData.get("lowStockCount")),
      whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
      pixelId: String(formData.get("pixelId") ?? ""),
      gaId: String(formData.get("gaId") ?? ""),
      siteContent
    },
    create: {
      key: "global",
      shopName: String(formData.get("shopName")),
      productName: String(formData.get("productName")),
      unitPrice: Number(formData.get("unitPrice")),
      compareAtPrice: Number(formData.get("compareAtPrice")),
      deliveryFee: Number(formData.get("deliveryFee")),
      lowStockCount: Number(formData.get("lowStockCount")),
      whatsappNumber: String(formData.get("whatsappNumber") ?? ""),
      pixelId: String(formData.get("pixelId") ?? ""),
      gaId: String(formData.get("gaId") ?? ""),
      siteContent
    }
  });

  revalidatePath("/");
  revalidatePath("/admin/settings");
}

export default async function SettingsPage() {
  await requireAdmin();
  const configured = isDatabaseConfigured();
  const site = configured ? await getEditableSiteSettings() : null;
  const { settings, content } = site
    ? { settings: site, content: normalizeSiteContent(site.siteContent) }
    : await getSiteSettings();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-black">Full Site Editor</h1>
        <p className="text-muted-foreground">Edit storefront copy, checkout form text, product image, pricing, tracking, and contact button from here.</p>
        {!configured ? (
          <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            Database not configured. Add a real DATABASE_URL in .env before saving changes.
          </p>
        ) : null}
      </div>

      <form action={saveSettings} className="grid gap-6">
        <Card>
          <CardHeader><CardTitle>Store, Price & Tracking</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field name="shopName" label="Shop name" defaultValue={settings.shopName} />
            <Field name="productName" label="Product/order product name" defaultValue={settings.productName} />
            <Field name="unitPrice" label="Unit price" defaultValue={settings.unitPrice} type="number" />
            <Field name="compareAtPrice" label="Compare price" defaultValue={settings.compareAtPrice} type="number" />
            <Field name="deliveryFee" label="Delivery fee" defaultValue={settings.deliveryFee} type="number" />
            <Field name="lowStockCount" label="Stock countdown" defaultValue={settings.lowStockCount} type="number" />
            <Field name="whatsappNumber" label="WhatsApp number" defaultValue={settings.whatsappNumber ?? ""} />
            <Field name="pixelId" label="Meta Pixel ID" defaultValue={settings.pixelId ?? ""} />
            <Field name="gaId" label="Google Analytics ID" defaultValue={settings.gaId ?? ""} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <Field name="heroTitle1" label="Hero headline line 1" defaultValue={content.heroTitle1} />
            <Field name="heroTitle2" label="Hero headline line 2" defaultValue={content.heroTitle2} />
            <TextField name="heroSubtitle" label="Yellow subtitle" defaultValue={content.heroSubtitle} />
            <Field name="orderButtonText" label="Red CTA button text" defaultValue={content.orderButtonText} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Offer & Product Block</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <TextField name="offerBanner" label="Green offer banner" defaultValue={content.offerBanner} />
            <Field name="productImage" label="Product image path or URL" defaultValue={content.productImage} />
            <FileField name="productImageFile" label="Upload product image" />
            <Field name="miniLabelTop" label="Mini label top" defaultValue={content.miniLabelTop} />
            <Field name="miniLabelMiddle" label="Mini label middle" defaultValue={content.miniLabelMiddle} />
            <Field name="miniLabelBottom" label="Mini label bottom" defaultValue={content.miniLabelBottom} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Benefits & Warning Bar</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <Field name="benefitsTitle" label="Benefits section title" defaultValue={content.benefitsTitle} />
            <TextField name="benefits" label="Benefits list, one item per line" defaultValue={content.benefits.join("\n")} rows={7} />
            <Field name="warningText" label="Warning bar text" defaultValue={content.warningText} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Checkout Form</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field name="checkoutTitle" label="Checkout red title" defaultValue={content.checkoutTitle} />
            <Field name="billingTitle" label="Billing column title" defaultValue={content.billingTitle} />
            <Field name="namePlaceholder" label="Name field placeholder" defaultValue={content.namePlaceholder} />
            <Field name="addressPlaceholder" label="Address field placeholder" defaultValue={content.addressPlaceholder} />
            <Field name="phonePlaceholder" label="Phone field placeholder" defaultValue={content.phonePlaceholder} />
            <Field name="orderTitle" label="Order summary title" defaultValue={content.orderTitle} />
            <Field name="orderProductHeader" label="Product header" defaultValue={content.orderProductHeader} />
            <Field name="orderSubtotalHeader" label="Subtotal header" defaultValue={content.orderSubtotalHeader} />
            <Field name="codTitle" label="COD title" defaultValue={content.codTitle} />
            <Field name="codDescription" label="COD description" defaultValue={content.codDescription} />
            <Field name="placeOrderPrefix" label="Place order button prefix" defaultValue={content.placeOrderPrefix} />
            <Field name="validationErrorText" label="Order error toast text" defaultValue={content.validationErrorText} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Usage, Trust, Footer & Floating Call</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <Field name="usageTitle" label="Usage section title" defaultValue={content.usageTitle} />
            <TextField name="usageParagraphs" label="Usage paragraphs, one paragraph per line" defaultValue={content.usageParagraphs.join("\n")} rows={5} />
            <TextField name="trustNote" label="Blue trust note" defaultValue={content.trustNote} rows={4} />
            <Field name="footerText" label="Footer copyright text" defaultValue={content.footerText} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="contactLabel" label="Floating call label" defaultValue={content.contactLabel} />
              <Field name="contactPhone" label="Floating call phone" defaultValue={content.contactPhone} />
            </div>
          </CardContent>
        </Card>

        <div className="sticky bottom-4 z-20 flex justify-end">
          <Button size="lg" className="shadow-premium">Save whole site</Button>
        </div>
      </form>
    </div>
  );
}

function Field({ name, label, defaultValue, type = "text" }: { name: string; label: string; defaultValue: string | number; type?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} defaultValue={defaultValue} />
    </div>
  );
}

function TextField({ name, label, defaultValue, rows = 3 }: { name: string; label: string; defaultValue: string; rows?: number }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea id={name} name={name} defaultValue={defaultValue} rows={rows} />
    </div>
  );
}

function FileField({ name, label }: { name: string; label: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
    </div>
  );
}

async function saveProductImage(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) return null;
  const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);
  if (!allowed.has(value.type)) return null;
  const ext = value.name.split(".").pop()?.toLowerCase() || "png";
  const fileName = `product-${Date.now()}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), Buffer.from(await value.arrayBuffer()));
  return `/uploads/${fileName}`;
}
