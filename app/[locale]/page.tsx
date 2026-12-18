import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  collectionEnterHref,
  homeManifestoFilm,
  homeSphereCarousel,
  homeTickerFilm,
  homeTilesCarousel,
  materialStrip,
} from "@/lib/catalog";
import { DeferredVideo } from "@/components/DeferredVideo";
import { ImageCarousel } from "@/components/ImageCarousel";
import { RevealObject } from "@/components/RevealObject";
import { Ticker } from "@/components/Ticker";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { getLiveProducts } from "@/lib/live-catalog";
import { productCopy } from "@/lib/product-copy";
import { getSettings } from "@/lib/settings";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as "en" | "ar");
  const t = await getTranslations("home");
  const tc = await getTranslations("collections");
  const productsT = await getTranslations("products");
  const common = await getTranslations("common");
  const tilesKeywords = tc.raw("tiles.keywords") as string[];
  const sphereKeywords = tc.raw("sphere.keywords") as string[];
  const [pt, settings, products] = await Promise.all([
    getTranslations("product"),
    getSettings(),
    getLiveProducts(),
  ]);
  // Lead with pieces a visitor can buy today: in stock first, then the rest, in the studio's own order.
  const featured: ProductCardData[] = [...products]
    .filter((product) => product.price > 0)
    .sort((a, b) => Number(b.available > 0) - Number(a.available > 0))
    .slice(0, 4)
    .map((product) => ({
      slug: product.slug,
      collection: product.collection,
      collectionName: tc(`${product.collection}.name`),
      name: productCopy(product, locale).name,
      image: product.images[0] ?? null,
      hoverImage: product.images[1] ?? null,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      status: product.madeToOrder ? pt("madeToOrder") : product.available < 1 ? common("soldOut") : pt("inStock"),
    }));

  return (
    <>
      <section className="relative h-svh min-h-[640px] overflow-hidden bg-charcoal">
        <DeferredVideo
          className="manifesto-film pointer-events-none absolute inset-0 h-full w-full object-cover"
          src={homeManifestoFilm}
          poster="/catalog/home/manifesto-poster.webp"
        />
        <div className="absolute inset-0 bg-charcoal/50" />
        <div className="relative z-10 flex h-full items-center justify-center px-6 text-center md:px-12">
          <div className="max-w-4xl">
            <h1 className="editorial-title text-ivory">
              {t("manifestoA")}
              <span className="mt-4 block text-ivory/80">{t("manifestoB")}</span>
            </h1>
            <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/products"
                className="flex h-14 w-full items-center justify-center bg-ivory px-10 font-sans text-[12px] font-semibold uppercase tracking-label text-charcoal transition-colors hover:bg-white sm:w-auto"
              >
                {t("shopNow")}
              </Link>
              <Link
                href="/collections"
                className="flex h-14 w-full items-center justify-center border border-ivory/70 px-10 font-sans text-[12px] font-semibold uppercase tracking-label text-ivory transition-colors hover:bg-ivory hover:text-charcoal sm:w-auto"
              >
                {t("enterShowroom")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {featured.length > 0 ? (
        <section className="px-6 pt-20 md:px-16 md:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label">{t("featuredKicker")}</p>
              <h2 className="mt-3 font-serif text-5xl md:text-6xl">{t("featuredTitle")}</h2>
            </div>
            <Link
              href="/products"
              className="flex h-12 items-center border border-charcoal px-6 font-sans text-[11px] font-semibold uppercase tracking-label transition-colors hover:bg-charcoal hover:text-ivory"
            >
              {t("viewAll")} →
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {featured.map((item) => (
              <li key={item.slug}>
                <ProductCard
                  item={item}
                  currency={settings.currency}
                  locale={locale}
                  labels={{
                    sale: pt("sale"),
                    off: (value) => pt("off", { percent: value }),
                    was: pt("was"),
                    priceOnRequest: common("priceOnRequest"),
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="grid items-center gap-12 px-6 py-20 md:grid-cols-12 md:gap-12 md:px-16 md:py-28">
        <div className="md:col-span-5">
          <h2 className="font-serif text-5xl md:text-6xl">{tc("tiles.name")}</h2>
          <p className="mt-8 text-lg leading-relaxed text-hardwood">{tc("tiles.lede")}</p>
          <p className="mt-6 max-w-md leading-relaxed text-hardwood/90">{tc("tiles.manifesto")}</p>
          <p className="mt-4 max-w-md leading-relaxed text-hardwood/90">{tc("tiles.body")}</p>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {tilesKeywords.map((word) => (
              <li key={word} className="label">
                {word}
              </li>
            ))}
          </ul>
          <Link
            href={collectionEnterHref("tiles")}
            className="mt-10 inline-flex h-12 items-center border border-charcoal px-6 font-sans text-[11px] font-semibold uppercase tracking-label transition-colors hover:bg-charcoal hover:text-ivory"
          >
            {tc("tiles.cta")} →
          </Link>
        </div>
        <RevealObject className="min-w-0 w-full max-w-[calc(26rem*2+0.5rem)] justify-self-center md:col-span-7 md:justify-self-end">
          <ImageCarousel
            slides={homeTilesCarousel.map((slide) => ({
              src: slide.src,
              caption: productsT(`${slide.slug}.name`),
            }))}
          />
        </RevealObject>
      </section>

      <section className="grid items-center gap-12 px-6 py-20 md:grid-cols-12 md:gap-12 md:px-16 md:py-28">
        <RevealObject className="min-w-0 w-full max-w-[calc(26rem*2+0.5rem)] justify-self-center md:col-span-7 md:justify-self-start">
          <ImageCarousel
            slides={homeSphereCarousel.map((slide) => ({
              src: slide.src,
              caption: productsT(`${slide.slug}.name`),
            }))}
          />
        </RevealObject>
        <div className="md:col-span-5">
          <h2 className="font-serif text-5xl md:text-6xl">{tc("sphere.name")}</h2>
          <p className="mt-8 text-lg leading-relaxed text-hardwood">{tc("sphere.lede")}</p>
          <p className="mt-6 max-w-md leading-relaxed text-hardwood/90">{tc("sphere.manifesto")}</p>
          <p className="mt-4 max-w-md leading-relaxed text-hardwood/90">{tc("sphere.body")}</p>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {sphereKeywords.map((word) => (
              <li key={word} className="label">
                {word}
              </li>
            ))}
          </ul>
          <Link
            href={collectionEnterHref("sphere")}
            className="mt-10 inline-flex h-12 items-center border border-charcoal px-6 font-sans text-[11px] font-semibold uppercase tracking-label transition-colors hover:bg-charcoal hover:text-ivory"
          >
            {common("enter")}
          </Link>
        </div>
      </section>

      <Ticker phrase={t("tagline")} src={homeTickerFilm} />

      <section className="px-6 py-20 md:px-16 md:py-28">
        <p className="label">{t("materialsKicker")}</p>
        <h2 className="mt-4 font-serif text-5xl md:text-6xl">{t("materialsTitle")}</h2>
        <RevealObject className="mt-12 min-w-0 w-full">
          <ImageCarousel
            visible="auto"
            slides={materialStrip.map((item) => ({
              src: item.src,
              caption: t(`captions.${item.captionKey}`),
            }))}
          />
        </RevealObject>
      </section>
    </>
  );
}
