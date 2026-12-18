import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getCartLines, quoteAction } from "@/app/shop-actions";
import { getProductsBySlugs } from "@/lib/repo/products";
import { listAddresses } from "@/lib/repo/customers";
import { productCopy } from "@/lib/product-copy";
import { sizeLabel } from "@/lib/product-sizes";
import { colorName, materialName, resolveColors, resolveMaterials } from "@/lib/product-options";
import { CheckoutForm, type CheckoutLine } from "@/components/CheckoutForm";
import { RecordCheckout } from "@/components/RecordIntent";
import { readCustomerSession } from "@/lib/customer-auth";
import { cardPaymentsConfigured, getSettings } from "@/lib/settings";
import { CheckoutSteps } from "@/components/CheckoutSteps";
import type { Locale } from "@/i18n/routing";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "shop" });
  return { title: t("checkoutTitle"), robots: { index: false } };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("shop");
  const lines = await getCartLines();
  if (lines.length === 0) {
    redirect({ href: "/cart", locale: locale as Locale });
  }
  const [products, session, settings] = await Promise.all([
    getProductsBySlugs(lines.map((l) => l.slug)),
    readCustomerSession(),
    getSettings(),
  ]);
  const addresses = session ? await listAddresses(session.id) : [];
  const rows: CheckoutLine[] = lines.flatMap((line) => {
    const product = products.find((p) => p.slug === line.slug);
    if (!product) return [];
    return [
      {
        slug: line.slug,
        name: productCopy(product, locale).name,
        color: line.color,
        colorLabel: colorName(line.color, locale, resolveColors(product)),
        size: line.size,
        sizeLabel: sizeLabel(line.slug, line.size, locale),
        material: line.material,
        materialLabel: materialName(line.material, locale, resolveMaterials(product)),
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
        image: product.images[0] ?? "",
      },
    ];
  });
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const initialQuote = await quoteAction({
    governorate: defaultAddress?.governorate ?? "",
    coupon: "",
  });

  return (
    <div className="px-6 pb-28 pt-28 md:px-12 md:pt-32">
      <div className="mx-auto max-w-6xl">
        <CheckoutSteps current={2} />
        <h1 className="mt-8 font-serif text-5xl md:text-6xl">{t("checkoutTitle")}</h1>
        <section className="mt-8 max-w-3xl border border-hardwood/25 bg-[#ece7dc] p-5 md:p-6" aria-labelledby="how-payment">
          <h2 id="how-payment" className="font-sans text-[11px] font-semibold uppercase tracking-label">
            {t("howPayment")}
          </h2>
          <ol className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
            {[t("payStep1"), t("payStepCall")].map((line, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-charcoal text-[11px] text-ivory">
                  {i + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </section>
        <RecordCheckout slugs={rows.map((row) => row.slug)} />
        <div className="mt-12">
          <CheckoutForm
            defaults={
              session
                ? { name: session.name, email: session.email, phone: session.phone, city: session.city }
                : undefined
            }
            addresses={addresses}
            lines={rows}
            payments={{
              bankTransfer: settings.bankTransferEnabled,
              card: cardPaymentsConfigured(),
            }}
            initialQuote={initialQuote}
          />
        </div>
      </div>
    </div>
  );
}
