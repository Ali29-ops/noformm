import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCartLines } from "@/app/shop-actions";
import { formatMoney } from "@/lib/money";
import { getAllProducts, getProductsBySlugs } from "@/lib/repo/products";
import { productCopy } from "@/lib/product-copy";
import { sizeLabel, sizesFor } from "@/lib/product-sizes";
import { colorName, materialName, resolveColors, resolveMaterials } from "@/lib/product-options";
import { pickComplements } from "@/lib/cart-complements";
import { getSettings } from "@/lib/settings";
import { CartEditor } from "@/components/CartEditor";
import { CartComplements } from "@/components/CartComplements";
import { CheckoutSteps, TrustBadges } from "@/components/CheckoutSteps";
import type { Locale } from "@/i18n/routing";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "shop" });
  return { title: t("cartTitle"), robots: { index: false } };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("shop");
  const lines = await getCartLines();
  const [products, catalog, settings] = await Promise.all([
    getProductsBySlugs(lines.map((l) => l.slug)),
    getAllProducts(),
    getSettings(),
  ]);

  const rows = lines.flatMap((line) => {
    const product = products.find((item) => item.slug === line.slug);
    if (!product) return [];
    const otherQuantity = sizesFor(line.slug).length
      ? lines.filter((other) => other.slug === line.slug && other !== line).reduce((sum, other) => sum + other.quantity, 0)
      : 0;
    return [
      {
        ...line,
        name: productCopy(product, locale).name,
        color: line.color,
        colorLabel: colorName(line.color, locale, resolveColors(product)),
        size: line.size,
        sizeLabel: sizeLabel(line.slug, line.size, locale),
        material: line.material,
        materialLabel: materialName(line.material, locale, resolveMaterials(product)),
        collection: product.collection,
        image: product.images[0] ?? "",
        price: product.price,
        priceLabel: formatMoney(product.price, settings.currency, locale),
        max: Math.min(product.available - otherQuantity, 20),
      },
    ];
  });
  const total = rows.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const complements = pickComplements(
    lines.map((line) => line.slug),
    catalog,
  ).map((product) => {
    const colors = resolveColors(product);
    const materials = resolveMaterials(product);
    return {
      slug: product.slug,
      collection: product.collection,
      name: productCopy(product, locale).name,
      image: product.images[0] ?? "",
      priceLabel: formatMoney(product.price, settings.currency, locale),
      colors,
      materials,
    };
  });

  const count = rows.reduce((sum, row) => sum + row.quantity, 0);

  return (
    <div className="px-6 pb-28 pt-28 md:px-12 md:pt-32">
      <div className="mx-auto max-w-6xl">
        <CheckoutSteps current={1} />
        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-serif text-5xl md:text-6xl">{t("cartTitle")}</h1>
          {rows.length > 0 ? <p className="text-hardwood">{t("itemsInCart", { count })}</p> : null}
        </div>
        {rows.length === 0 ? (
          <div className="mt-12 border-y border-hardwood/20 py-16 text-center">
            <p className="font-serif text-3xl">{t("empty")}</p>
            <Link
              href="/products"
              className="mt-8 inline-flex h-14 items-center bg-charcoal px-10 font-sans text-[12px] font-semibold uppercase tracking-label text-ivory"
            >
              {t("continue")}
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <CartEditor rows={rows} removeLabel={t("remove")} currency={settings.currency} />
              <Link
                href="/products"
                className="mt-6 inline-flex h-11 items-center font-sans text-[11px] uppercase tracking-label underline underline-offset-4"
              >
                ← {t("continue")}
              </Link>
            </div>
            <aside className="h-fit space-y-6 bg-[#ece7dc] p-6 md:p-8 lg:sticky lg:top-28">
              <h2 className="font-serif text-3xl">{t("summary")}</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-hardwood">{t("subtotal")}</dt>
                  <dd className="font-medium">{formatMoney(total, settings.currency, locale)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-hardwood">{t("delivery")}</dt>
                  <dd>{t("deliveryAtCheckout")}</dd>
                </div>
                <div className="flex justify-between border-t border-hardwood/25 pt-3 text-base">
                  <dt className="font-medium">{t("estimatedTotal")}</dt>
                  <dd className="font-serif text-2xl">{formatMoney(total, settings.currency, locale)}</dd>
                </div>
              </dl>
              <CartComplements
                items={complements}
                checkoutLabel={t("secureCheckout")}
                checkoutLede={t("checkoutLede", { percent: settings.depositPercent })}
              />
              <TrustBadges percent={settings.depositPercent} returnsDays={settings.returnsWindowDays} />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
