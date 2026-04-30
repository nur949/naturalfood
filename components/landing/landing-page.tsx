import Image from "next/image";
import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { OrderForm } from "@/components/order/order-form";
import { TrackingScripts } from "@/components/tracking/tracking-scripts";
import { getSiteSettings } from "@/lib/site-content";

export async function LandingPage() {
  const { settings, content } = await getSiteSettings();
  const productImage = validImageSrc(content.productImage);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: settings.productName,
    image: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${productImage}`,
    description: content.heroSubtitle,
    offers: { "@type": "Offer", priceCurrency: "BDT", price: settings.unitPrice, availability: "https://schema.org/InStock" }
  };

  return (
    <main className="clone-page">
      <TrackingScripts />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="clone-hero">
        <div className="hero-border">
          <h1>{content.heroTitle1}</h1>
          <h1>{content.heroTitle2}</h1>
        </div>
        <p>{content.heroSubtitle}</p>
        <OrderButton text={content.orderButtonText} />
        <div className="wave" />
      </section>

      <section className="product-zone">
        <div className="offer-banner">{content.offerBanner.split("\n").map((line, index) => <Line key={index} text={line} index={index} />)}</div>
        <div className="mini-label">
          <span>{content.miniLabelTop}</span>
          <strong>{content.miniLabelMiddle}</strong>
          <b>{content.miniLabelBottom}</b>
        </div>
        <Image src={productImage} alt={settings.productName} width={360} height={288} priority className="product-img" />
        <OrderButton text={content.orderButtonText} />
      </section>

      <section className="benefit-section">
        <h2>{content.benefitsTitle}</h2>
        <ul>
          {content.benefits.map((benefit) => (
            <li key={benefit}>{benefit}</li>
          ))}
        </ul>
        <OrderButton text={content.orderButtonText} />
      </section>

      <div className="warning-bar">{content.warningText}</div>

      <section id="order" className="checkout-section">
        <OrderForm
          content={content}
          productName={settings.productName}
          productImage={productImage}
          unitPrice={settings.unitPrice}
          deliveryFee={settings.deliveryFee}
        />
      </section>

      <section className="usage-section">
        <h2>{content.usageTitle}</h2>
        {content.usageParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>

      <div className="center-cta"><OrderButton text={content.orderButtonText} /></div>

      <section className="trust-note">
        {content.trustNote.split("\n").map((line, index) => <Line key={index} text={line} index={index} />)}
      </section>

      <footer className="clone-footer">
        <p>{content.footerText} | Developed by <a href="https://github.com/nur949" target="_blank" rel="noreferrer">Nur</a></p>
      </footer>
    </main>
  );
}

function OrderButton({ text }: { text: string }) {
  return (
    <Link href="#order" className="red-order-btn">
      <ShoppingBasket size={17} /> {text}
    </Link>
  );
}

function Line({ text, index }: { text: string; index: number }) {
  return (
    <>
      {index > 0 ? <br /> : null}
      {text}
    </>
  );
}

function validImageSrc(src: string) {
  if (src.startsWith("/") || src.startsWith("https://") || src.startsWith("http://")) {
    return src;
  }
  return "/product-combo.svg";
}
