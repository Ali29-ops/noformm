"use client";

import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { collectionIds, getProductsByCollection, type CollectionId } from "@/lib/catalog";
import { submitEnquiryAction } from "@/app/shop-actions";
import { errorMessage } from "@/lib/user-error";

export function ContactForm({
  submitLabel,
  placeholder,
  intent,
}: {
  submitLabel?: string;
  placeholder?: string;
  intent?: string;
} = {}) {
  const t = useTranslations("contact");
  const collectionsT = useTranslations("collections");
  const productsT = useTranslations("products");
  const searchParams = useSearchParams();
  const initialCollection = searchParams.get("collection") ?? "";
  const initialPiece = searchParams.get("piece") ?? "";

  const [collection, setCollection] = useState(initialCollection);
  const [piece, setPiece] = useState(initialPiece);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const pieces = useMemo(() => {
    if (!collectionIds.includes(collection as CollectionId)) return [];
    return getProductsByCollection(collection as CollectionId);
  }, [collection]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const data = new FormData(event.currentTarget);
      if (intent) {
        const message = String(data.get("message") ?? "").trim();
        data.set("message", `${intent}\n\n${message}`);
      }
      await submitEnquiryAction(data);
      setSent(true);
    } catch (err) {
      setError(errorMessage(err, "Could not send."));
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return <p className="font-serif text-3xl md:text-4xl">{t("sent")}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="relative max-w-xl space-y-10">
      <label className="block">
        <span className="label">{t("fullName")}</span>
        <input name="name" required autoComplete="name" placeholder={t("namePlaceholder")} className="mt-2" />
      </label>
      <label className="block">
        <span className="label">{t("emailAddress")}</span>
        <input name="email" type="email" required autoComplete="email" placeholder={t("emailPlaceholder")} className="mt-2" />
      </label>
      <label className="block">
        <span className="label">{t("phoneNumber")}</span>
        <input
          name="phone"
          required
          autoComplete="tel"
          inputMode="tel"
          placeholder={t("phonePlaceholder")}
          className="mt-2"
        />
      </label>
      <label className="block">
        <span className="label">
          {t("collection")} · {t("optional")}
        </span>
        <select
          name="collection"
          className="mt-2"
          value={collection}
          onChange={(e) => {
            setCollection(e.target.value);
            setPiece("");
          }}
        >
          <option value="">{t("any")}</option>
          {collectionIds.map((id) => (
            <option key={id} value={id}>
              {collectionsT(`${id}.name`)}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">
          {t("piece")} · {t("optional")}
        </span>
        <select
          name="piece"
          className="mt-2"
          value={piece}
          onChange={(e) => setPiece(e.target.value)}
          disabled={pieces.length === 0}
        >
          <option value="">{t("any")}</option>
          {pieces.map((item) => (
            <option key={item.slug} value={item.slug}>
              {productsT(`${item.slug}.name`)}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">{t("yourMessage")}</span>
        <textarea
          name="message"
          required
          rows={5}
          placeholder={placeholder ?? t("placeholder")}
          className="mt-2 resize-none"
        />
      </label>
      {/* Honeypot — hidden from humans, filled by bots. */}
      <div className="sr-only" aria-hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error ? <p className="text-sm text-burgundy">{error}</p> : null}
      <div>
        <button
          type="submit"
          disabled={pending}
          className="flex h-14 w-full items-center justify-center bg-charcoal px-10 font-sans text-[12px] font-medium uppercase tracking-label text-ivory transition-opacity hover:opacity-90 disabled:opacity-40 sm:w-auto"
        >
          {pending ? "…" : submitLabel ?? t("send")}
        </button>
        <p className="mt-5 font-serif text-xl text-hardwood">{t("tagline")}</p>
      </div>
    </form>
  );
}
