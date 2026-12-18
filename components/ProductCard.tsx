import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { salePercent } from "@/lib/money";
import { SalePrice, SaleStamp } from "@/components/SalePrice";

export type ProductCardData = {
  slug: string;
  collection: string;
  collectionName: string;
  name: string;
  image: string | null;
  hoverImage?: string | null;
  price: number;
  compareAtPrice: number | null;
  status: string;
  priceOnRequest?: boolean;
};

export type ProductCardLabels = {
  sale: string;
  off: (percent: number) => string;
  was: string;
  priceOnRequest: string;
};

function isRemote(src: string) {
  return !src.startsWith("/") || src.startsWith("//");
}

/** Product tile shared by the home page and "You may also like". Works in server and client trees. */
export function ProductCard({
  item,
  currency,
  locale,
  labels,
  tone = "ink",
  sizes = "(min-width: 1024px) 25vw, 50vw",
}: {
  item: ProductCardData;
  currency: string;
  locale: string;
  labels: ProductCardLabels;
  tone?: "ink" | "ivory";
  sizes?: string;
}) {
  const percent = salePercent(item.price, item.compareAtPrice);
  const muted = tone === "ivory" ? "text-ivory/60" : "text-hardwood";
  return (
    <Link href={`/collections/${item.collection}/${item.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
        {item.image ? (
          <Image
            src={item.image}
            unoptimized={isRemote(item.image)}
            alt={item.name}
            fill
            sizes={sizes}
            className={`object-cover img-zoom ${item.hoverImage ? "transition-opacity duration-500 group-hover:opacity-0" : ""}`}
          />
        ) : null}
        {item.hoverImage ? (
          <Image
            src={item.hoverImage}
            unoptimized={isRemote(item.hoverImage)}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        ) : null}
        {percent > 0 ? <SaleStamp sale={labels.sale} off={labels.off(percent)} /> : null}
      </div>
      <p className={`label mt-4 ${tone === "ivory" ? "text-ivory/55" : ""}`}>{item.collectionName}</p>
      <h3 className="mt-1.5 font-serif text-2xl leading-snug">{item.name}</h3>
      <p className="mt-2 font-sans text-base font-medium">
        {item.priceOnRequest ? (
          labels.priceOnRequest
        ) : (
          <SalePrice
            price={item.price}
            compareAt={item.compareAtPrice}
            currency={currency}
            locale={locale}
            tone={tone}
            was={labels.was}
            off={percent ? labels.off(percent) : ""}
          />
        )}
      </p>
      <p className={`mt-1 text-sm ${muted}`}>{item.status}</p>
    </Link>
  );
}
