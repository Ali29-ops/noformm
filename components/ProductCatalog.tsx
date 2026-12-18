"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { collectionIds, type CollectionId } from "@/lib/catalog";
import { categoryIds, type ProductCategory } from "@/lib/product-categories";
import { salePercent } from "@/lib/money";
import { SalePrice, SaleStamp } from "@/components/SalePrice";
import { SearchIcon } from "@/components/Icons";
import { announceAdded } from "@/components/CartDrawer";
import { addToCartAction } from "@/app/shop-actions";

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 7h16M7 12h10M10 17h4" strokeLinecap="round" />
    </svg>
  );
}

export type CatalogQuery = {
  collection: string;
  category: string;
  q: string;
  avail: string;
  sort: string;
  min: string;
  max: string;
};

export type CatalogItem = {
  slug: string;
  collection: CollectionId;
  category: ProductCategory;
  name: string;
  description: string;
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  available: number;
  madeToOrder: boolean;
  readyToShip: boolean;
  hoverImage: string | null;
  priceLabel: string;
  /** Can be added straight from the grid (no size to choose); uses the first colour/material. */
  quickAdd: boolean;
  defaultColor?: string;
  defaultMaterial?: string;
  variantLabel?: string;
};

type SortKey = "featured" | "price-asc" | "price-desc" | "name";
type AvailKey = "" | "in-stock" | "made-to-order" | "sold-out";

function parseList(value: string | null) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ProductCatalog({
  items,
  currency,
  locale,
  query,
}: {
  items: CatalogItem[];
  currency: string;
  locale: string;
  query: CatalogQuery;
}) {
  const t = useTranslations("productsPage");
  const tc = useTranslations("collections");
  const common = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(Boolean(query.avail || query.min || query.max));
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState("");

  // The header search icon links to /products#search — focus the field when arriving that way.
  useEffect(() => {
    if (window.location.hash === "#search") {
      document.getElementById("search")?.focus();
    }
  }, []);

  async function quickAdd(item: CatalogItem) {
    setBusy(item.slug);
    try {
      await addToCartAction(item.slug, item.collection, item.defaultColor, item.defaultMaterial);
      announceAdded({ name: item.name, image: item.image, priceLabel: item.priceLabel, variant: item.variantLabel });
      setDone(item.slug);
      window.setTimeout(() => setDone((current) => (current === item.slug ? "" : current)), 2500);
    } catch {
      router.push(`/collections/${item.collection}/${item.slug}`);
    } finally {
      setBusy("");
    }
  }

  const selected = parseList(query.collection).filter((id): id is CollectionId =>
    collectionIds.includes(id as CollectionId),
  );
  const category = categoryIds.includes(query.category as ProductCategory)
    ? (query.category as ProductCategory)
    : "";
  const q = query.q;
  const avail = (query.avail || "") as AvailKey;
  const sort = (query.sort || "featured") as SortKey;
  const min = query.min;
  const max = query.max;

  function replace(next: URLSearchParams) {
    const query = Object.fromEntries(next.entries());
    router.replace({ pathname, query }, { scroll: false });
  }

  function setParam(key: string, value: string) {
    const next = new URLSearchParams();
    if (query.collection) next.set("collection", query.collection);
    if (query.category) next.set("category", query.category);
    if (query.q) next.set("q", query.q);
    if (query.avail) next.set("avail", query.avail);
    if (query.sort) next.set("sort", query.sort);
    if (query.min) next.set("min", query.min);
    if (query.max) next.set("max", query.max);
    if (!value) next.delete(key);
    else next.set(key, value);
    replace(next);
  }

  function toggleCollection(id: CollectionId) {
    const next = new URLSearchParams();
    if (query.category) next.set("category", query.category);
    if (query.q) next.set("q", query.q);
    if (query.avail) next.set("avail", query.avail);
    if (query.sort) next.set("sort", query.sort);
    if (query.min) next.set("min", query.min);
    if (query.max) next.set("max", query.max);
    const current = new Set(selected);
    if (current.has(id)) current.delete(id);
    else current.add(id);
    const value = collectionIds.filter((item) => current.has(item)).join(",");
    if (value) next.set("collection", value);
    else next.delete("collection");
    replace(next);
  }

  function clear() {
    router.replace({ pathname }, { scroll: false });
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const minPrice = min ? Number(min) : null;
    const maxPrice = max ? Number(max) : null;

    const list = items.filter((item) => {
      if (selected.length && !selected.includes(item.collection)) return false;
      if (category && item.category !== category) return false;
      if (query) {
        const hay = `${item.name} ${item.description} ${item.collection}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (avail === "in-stock" && (item.madeToOrder || item.available < 1)) return false;
      if (avail === "made-to-order" && !item.madeToOrder) return false;
      if (avail === "sold-out" && (item.madeToOrder || item.available > 0)) return false;
      if (minPrice !== null && !Number.isNaN(minPrice) && item.price < minPrice) return false;
      if (maxPrice !== null && !Number.isNaN(maxPrice) && item.price > maxPrice) return false;
      return true;
    });

    const collator = new Intl.Collator(locale === "ar" ? "ar" : "en", { sensitivity: "base" });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => collator.compare(a.name, b.name));
    return list;
  }, [items, selected, category, q, avail, sort, min, max, locale]);

  const hasFilters = Boolean(q || selected.length || category || avail || min || max || (sort && sort !== "featured"));
  const extraFilters = Boolean(avail || min || max);

  const chip =
    "inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-[11px] uppercase tracking-wide transition-colors";
  const chipOn = "border-charcoal bg-charcoal text-ivory";
  const chipOff = "border-hardwood/30 text-charcoal hover:border-charcoal";
  const fieldBox =
    "h-11 border border-hardwood/30 bg-transparent px-3 text-sm focus:border-charcoal";
  const fieldLabel = "mb-1.5 block font-sans text-[10px] uppercase tracking-label text-hardwood";

  return (
    <div>
      <form className="space-y-4 border-y border-hardwood/20 py-5" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="relative block flex-1">
            <span className="sr-only">{t("search")}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-hardwood" />
            <input
              id="search"
              type="search"
              value={q}
              onChange={(event) => setParam("q", event.target.value)}
              placeholder={t("searchPlaceholder")}
              className={`${fieldBox} w-full ps-10`}
            />
          </label>
          <div className="flex items-end gap-3">
            <button
              type="button"
              onClick={() => setMoreOpen((value) => !value)}
              aria-expanded={moreOpen}
              aria-controls="more-filters"
              className={`flex h-11 items-center gap-2 border px-4 font-sans text-[11px] uppercase tracking-wide ${
                extraFilters ? "border-charcoal bg-charcoal text-ivory" : "border-hardwood/30"
              }`}
            >
              <FilterIcon />
              {t("moreFilters")}
            </button>
            <label className="block w-48">
              <span className="sr-only">{t("sort")}</span>
              <select
                value={sort}
                onChange={(event) => setParam("sort", event.target.value)}
                className={`${fieldBox} w-full`}
                aria-label={t("sort")}
              >
                <option value="featured">{t("sort")}: {t("featured")}</option>
                <option value="price-asc">{t("priceAsc")}</option>
                <option value="price-desc">{t("priceDesc")}</option>
                <option value="name">{t("name")}</option>
              </select>
            </label>
          </div>
        </div>

        <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <div className="flex shrink-0 gap-2" role="group" aria-label={t("category")}>
            <button
              type="button"
              onClick={() => setParam("category", "")}
              aria-pressed={!category}
              className={`${chip} ${!category ? chipOn : chipOff}`}
            >
              {t("all")}
            </button>
            {categoryIds.map((id) => {
              const on = category === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setParam("category", on ? "" : id)}
                  aria-pressed={on}
                  className={`${chip} ${on ? chipOn : chipOff}`}
                >
                  {t(`categories.${id}`)}
                </button>
              );
            })}
          </div>
          <span className="mx-1 hidden w-px shrink-0 self-stretch bg-hardwood/25 md:block" aria-hidden />
          <div className="flex shrink-0 gap-2" role="group" aria-label={t("collection")}>
            {collectionIds.map((id) => {
              const on = selected.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleCollection(id)}
                  aria-pressed={on}
                  className={`${chip} ${on ? chipOn : chipOff}`}
                >
                  {tc(`${id}.name`)}
                </button>
              );
            })}
          </div>
        </div>

        <div id="more-filters" hidden={!moreOpen} className={`${moreOpen ? "grid" : "hidden"} gap-4 sm:grid-cols-3 sm:items-end`}>
          <label className="block">
            <span className={fieldLabel}>{t("availability")}</span>
            <select value={avail} onChange={(event) => setParam("avail", event.target.value)} className={`${fieldBox} w-full`}>
              <option value="">{t("all")}</option>
              <option value="in-stock">{t("inStock")}</option>
              <option value="made-to-order">{t("madeToOrder")}</option>
              <option value="sold-out">{t("soldOut")}</option>
            </select>
          </label>
          <label className="block">
            <span className={fieldLabel}>{t("minPrice")}</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={min}
              onChange={(event) => setParam("min", event.target.value)}
              placeholder="0"
              className={`${fieldBox} w-full`}
            />
          </label>
          <label className="block">
            <span className={fieldLabel}>{t("maxPrice")}</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={max}
              onChange={(event) => setParam("max", event.target.value)}
              placeholder="∞"
              className={`${fieldBox} w-full`}
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="label" aria-live="polite">{t("results", { count: filtered.length })}</p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clear}
              className="flex h-10 items-center font-sans text-[11px] uppercase tracking-wide underline underline-offset-4"
            >
              {t("clear")}
            </button>
          ) : null}
        </div>
      </form>

      {filtered.length === 0 ? (
        <p className="py-10 font-serif text-2xl text-hardwood">{t("empty")}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 pt-8 pb-28 md:gap-x-6 md:gap-y-14 lg:grid-cols-3">
          {filtered.map((item) => {
            const status = item.madeToOrder
              ? t("madeToOrder")
              : item.available < 1
                ? common("soldOut")
                : t("inStock");
            const percent = salePercent(item.price, item.compareAtPrice);
            const href = `/collections/${item.collection}/${item.slug}`;
            return (
              <li key={item.slug} className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
                  <Link href={href} className="absolute inset-0 block" aria-label={item.name} tabIndex={-1}>
                    {item.image ? (
                      <Image
                        src={item.image}
                        unoptimized={!item.image.startsWith("/") || item.image.startsWith("//")}
                        alt={item.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        className={`object-cover img-zoom ${item.hoverImage ? "transition-opacity duration-500 group-hover:opacity-0" : ""}`}
                      />
                    ) : null}
                    {item.hoverImage ? (
                      <Image
                        src={item.hoverImage}
                        unoptimized={!item.hoverImage.startsWith("/") || item.hoverImage.startsWith("//")}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />
                    ) : null}
                  </Link>
                  {percent > 0 ? <SaleStamp sale={t("sale")} off={t("off", { percent })} /> : null}
                  {item.readyToShip && (
                    <span className="pointer-events-none absolute right-3 top-3 z-10 rotate-[-4deg] border-2 border-red-800 bg-ivory px-2 py-1 text-center font-sans text-[10px] font-bold uppercase leading-tight tracking-wide text-red-800 md:right-4 md:top-4 md:text-xs">
                      {t.has("readyToShip") ? t("readyToShip") : locale === "ar" ? "جاهز للشحن" : "Ready to ship"}
                    </span>
                  )}
                  {item.quickAdd && item.available > 0 ? (
                    <button
                      type="button"
                      onClick={() => quickAdd(item)}
                      disabled={busy === item.slug}
                      className={`absolute inset-x-3 bottom-3 z-10 hidden h-11 items-center justify-center bg-ivory/95 font-sans text-[11px] font-semibold uppercase tracking-label text-charcoal shadow-sm transition-[opacity,background-color,color] duration-300 hover:bg-charcoal hover:text-ivory focus-visible:opacity-100 group-hover:opacity-100 md:flex ${
                        done === item.slug ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      {busy === item.slug ? "…" : done === item.slug ? `✓ ${t("added")}` : `+ ${t("quickAdd")}`}
                    </button>
                  ) : null}
                </div>
                <Link href={href} className="block">
                  <p className="label mt-4">{tc(`${item.collection}.name`)}</p>
                  <h2 className="mt-1.5 font-serif text-xl leading-snug sm:text-2xl md:text-3xl">{item.name}</h2>
                  <p className="mt-2 font-sans text-base font-medium md:text-lg">
                    {item.price === 0 && item.available < 1 ? (
                      common("priceOnRequest")
                    ) : (
                      <SalePrice
                        price={item.price}
                        compareAt={item.compareAtPrice}
                        currency={currency}
                        locale={locale}
                        tone="ink"
                        was={t("was")}
                        off={percent ? t("off", { percent }) : ""}
                      />
                    )}
                  </p>
                  <p className="mt-1 text-sm text-hardwood">{status}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
