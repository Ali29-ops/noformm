"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { addToCartAction } from "@/app/shop-actions";
import { announceAdded } from "@/components/CartDrawer";
import { BagIcon } from "@/components/Icons";

export type StylingPiece = {
  slug: string;
  collection: string;
  name: string;
  image: string | null;
  priceLabel: string;
  href: string;
  available: boolean;
  defaultColor?: string;
  defaultMaterial?: string;
  variantLabel?: string;
  sizes: { id: string; label: string }[];
};

export type StylingScene = {
  id: string;
  src: string;
  title: string;
  kicker: string;
  pieces: StylingPiece[];
};

function photoUnoptimized(src: string) {
  return src.startsWith("/api/") || !src.startsWith("/") || src.startsWith("//");
}

export function StylingScenes({ scenes }: { scenes: StylingScene[] }) {
  const t = useTranslations("styling");
  const common = useTranslations("common");
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [mounted, setMounted] = useState(false);
  const scene = scenes.find((item) => item.id === openId) ?? null;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!scene) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [scene]);

  async function quickAdd(piece: StylingPiece) {
    const size = piece.sizes.length ? sizes[piece.slug] || piece.sizes[0]?.id : undefined;
    setBusy(piece.slug);
    setError("");
    try {
      await addToCartAction(piece.slug, piece.collection, piece.defaultColor, piece.defaultMaterial, size);
      announceAdded({
        name: piece.name,
        image: piece.image,
        priceLabel: piece.priceLabel,
        variant: piece.variantLabel,
      });
      setDone(piece.slug);
      window.setTimeout(() => setDone((current) => (current === piece.slug ? "" : current)), 2500);
    } catch {
      setError(t("addFailed"));
    } finally {
      setBusy("");
    }
  }

  if (scenes.length === 0) return null;

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-6 md:gap-5 md:px-12">
        {scenes.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setError("");
              setOpenId(item.id);
            }}
            aria-haspopup="dialog"
            className="group relative block w-full cursor-pointer overflow-hidden text-start outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
          >
            <span className="relative block aspect-[4/3]">
              <Image
                src={item.src}
                alt={item.title}
                fill
                priority={index < 2}
                sizes="(min-width: 768px) 40vw, 100vw"
                unoptimized={photoUnoptimized(item.src)}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              />
              {/* Shade so the label reads, deepening on hover to show the photo reacts. */}
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-charcoal/25 transition-opacity duration-500 group-hover:opacity-90"
              />
            </span>
            {/* Always-visible call to action: phones have no hover, so the photo must say it opens. */}
            <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 sm:inset-x-5 sm:bottom-5">
              <span className="inline-flex h-11 items-center gap-2.5 rounded-full bg-ivory/95 pe-5 ps-4 font-sans text-[11px] font-medium uppercase tracking-label text-charcoal shadow-[0_6px_20px_rgba(30,32,31,0.25)] transition-colors duration-300 group-hover:bg-charcoal group-hover:text-ivory">
                <BagIcon className="h-4 w-4" />
                {t("shopRoom")}
                {item.pieces.length > 0 ? (
                  <span className="normal-case tracking-normal opacity-70">· {t("pieceCount", { count: item.pieces.length })}</span>
                ) : null}
              </span>
              <span
                aria-hidden
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/70 text-ivory transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
              >
                →
              </span>
            </span>
            <span className="absolute start-4 top-4 text-ivory sm:start-5 sm:top-5">
              <span className="block font-serif text-3xl leading-none">{String(index + 1).padStart(2, "0")}</span>
              <span className="mt-2 block max-w-[80%] font-sans text-[11px] uppercase tracking-label">{item.kicker}</span>
              <span className="mt-2 block h-px w-8 bg-ivory/80" />
            </span>
          </button>
        ))}
      </section>

      {scene && mounted
        ? createPortal(
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-charcoal/55 sm:items-center sm:p-6" role="presentation">
          <button type="button" className="absolute inset-0" aria-label={t("closePopup")} onClick={() => setOpenId(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="styling-room-title"
            className="relative z-10 flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-ivory text-charcoal shadow-[0_24px_60px_rgba(30,32,31,0.28)] sm:h-auto sm:max-h-[86dvh] md:grid md:h-[min(86dvh,760px)] md:grid-cols-[1.05fr_0.95fr]"
          >
            <div className="relative h-[28dvh] min-h-40 shrink-0 sm:h-56 md:h-full md:min-h-full">
              <Image
                src={scene.src}
                alt={scene.title}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                unoptimized={photoUnoptimized(scene.src)}
                className="object-cover"
              />
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-4 px-4 pb-3 pt-4 sm:px-6 sm:pb-4 sm:pt-6">
                <div className="min-w-0">
                  <p className="label">{scene.kicker}</p>
                  <h2 id="styling-room-title" className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">
                    {t("piecesInPhoto")}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="min-h-11 shrink-0 px-1 font-sans text-[11px] uppercase tracking-label"
                >
                  {t("closePopup")}
                </button>
              </div>
              <ul className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-8">
                {scene.pieces.map((piece) => (
                  <li key={piece.slug} className="border-t border-hardwood/20 pt-5">
                    <div className="flex gap-3 sm:gap-4">
                      {piece.image ? (
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-charcoal sm:h-24 sm:w-20">
                          <Image
                            src={piece.image}
                            alt=""
                            fill
                            sizes="80px"
                            unoptimized={photoUnoptimized(piece.image)}
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-xl leading-tight sm:text-2xl">{piece.name}</p>
                        <p className="mt-1 text-sm text-hardwood">{piece.priceLabel}</p>
                        {piece.variantLabel ? <p className="mt-1 text-sm text-hardwood">{piece.variantLabel}</p> : null}
                      </div>
                    </div>
                    {piece.sizes.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {piece.sizes.map((size) => {
                          const selected = (sizes[piece.slug] || piece.sizes[0]?.id) === size.id;
                          return (
                            <button
                              key={size.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setSizes((current) => ({ ...current, [piece.slug]: size.id }))}
                              className={`min-h-11 border px-3 py-1.5 font-sans text-[11px] uppercase tracking-label ${
                                selected ? "border-charcoal bg-charcoal text-ivory" : "border-hardwood/40 text-hardwood"
                              }`}
                            >
                              {size.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                    <div className="mt-4 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
                      <button
                        type="button"
                        disabled={!piece.available || busy === piece.slug}
                        onClick={() => quickAdd(piece)}
                        className="min-h-11 bg-charcoal px-4 font-sans text-[11px] uppercase tracking-label text-ivory disabled:opacity-40"
                      >
                        {done === piece.slug ? t("added") : common("addToCart")}
                      </button>
                      <Link
                        href={piece.href}
                        className="inline-flex min-h-11 items-center justify-center border border-charcoal px-4 font-sans text-[11px] uppercase tracking-label"
                      >
                        {t("viewPiece")}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              {error ? <p className="px-4 pb-4 text-sm text-burgundy sm:px-6">{error}</p> : null}
            </div>
          </div>
        </div>,
        document.body,
      )
        : null}
    </>
  );
}
