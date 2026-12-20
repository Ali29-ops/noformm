import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ReviewRail, type ReviewCard } from "@/components/ReviewRail";
import { StylingScenes, type StylingScene } from "@/components/StylingScenes";
import { getLiveProducts } from "@/lib/live-catalog";
import { formatMoney } from "@/lib/money";
import { productCopy } from "@/lib/product-copy";
import { colorName, materialName, resolveColors, resolveMaterials } from "@/lib/product-options";
import { sizesFor } from "@/lib/product-sizes";
import { getSettings } from "@/lib/settings";
import { getStylingReviews } from "@/lib/styling-reviews";
import { getStylingScenes } from "@/lib/styling-scenes";
import type { Locale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "styling" });
  return {
    title: t("title").replace(/\.$/, ""),
    description: t("body"),
  };
}

export default async function StylingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("styling");
  const [{ heading, reviews: entries }, products, settings, scenes] = await Promise.all([
    getStylingReviews(),
    getLiveProducts(),
    getSettings(),
    getStylingScenes(),
  ]);
  const language = locale === "ar" ? "ar" : "en";
  const rooms: StylingScene[] = scenes.filter((scene) => scene.visible).map((scene) => ({
    id: scene.id,
    src: scene.image,
    title: scene[language].title || scene.en.title,
    kicker: scene[language].kicker || scene.en.kicker,
    pieces: scene.pieces.flatMap((slug) => {
      const product = products.find((item) => item.slug === slug);
      if (!product) return [];
      const copy = productCopy(product, locale);
      const colors = resolveColors(product);
      const materials = resolveMaterials(product);
      const color = colors[0];
      const material = materials[0];
      return [
        {
          slug: product.slug,
          collection: product.collection,
          name: copy.name,
          image: product.images[0] ?? null,
          priceLabel: product.price > 0 ? formatMoney(product.price, settings.currency, locale) : "",
          href: `/collections/${product.collection}/${product.slug}`,
          available: product.available > 0 && product.price > 0,
          defaultColor: color?.id,
          defaultMaterial: material?.id,
          variantLabel: [
            material ? materialName(material.id, locale, materials) : "",
            color ? colorName(color.id, locale, colors) : "",
          ]
            .filter(Boolean)
            .join(" · "),
          sizes: sizesFor(product.slug).map((size) => ({
            id: size.id,
            label: locale === "ar" ? size.ar : size.en,
          })),
        },
      ];
    }),
  }));
  const reviews: ReviewCard[] = entries.filter((entry) => entry.visible).map((entry) => ({
    id: entry.id,
    quote: entry[language].quote || entry.en.quote,
    name: entry[language].name || entry.en.name,
    alt: entry[language].alt || entry.en.alt,
    image: entry.image,
    position: entry.position,
    rating: entry.rating,
  }));

  return (
    <div className="bg-ivory pb-28 text-charcoal">
      <section className="px-6 pb-12 pt-36 md:px-12 md:pb-16 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <p className="label">{t("kicker")}</p>
          <div className="mt-8 grid items-end gap-10 md:grid-cols-12">
            <h1 className="font-serif text-5xl leading-[1.05] md:col-span-7 md:text-7xl">{t("title")}</h1>
            <p className="border-s border-charcoal/25 ps-6 font-serif text-xl italic leading-snug text-charcoal/80 md:col-span-4 md:col-start-9 md:text-2xl">
              {t("lede")}
            </p>
          </div>
          <p className="mt-10 max-w-3xl text-lg leading-relaxed text-hardwood">{t("body")}</p>
        </div>
      </section>

      <StylingScenes scenes={rooms} />

      {reviews.length > 0 && <section className="mx-auto mt-24 max-w-6xl px-6 md:mt-32 md:px-12">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <h2 className="whitespace-pre-line font-serif text-5xl leading-[1.05] md:col-span-7 md:text-6xl">
            {heading[language].title}
          </h2>
          <p className="border-s border-charcoal/25 ps-6 font-serif text-xl italic leading-snug text-charcoal/80 md:col-span-4 md:col-start-9 md:text-2xl">
            {heading[language].note}
          </p>
        </div>
        <ReviewRail reviews={reviews} previousLabel={t("previous")} nextLabel={t("next")} locale={locale} />
      </section>}
    </div>
  );
}
