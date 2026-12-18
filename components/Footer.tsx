import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { getSettings, studioWhatsAppDigits } from "@/lib/settings";

export async function Footer() {
  const [t, tc, settings, locale] = await Promise.all([
    getTranslations("footer"),
    getTranslations("common"),
    getSettings(),
    getLocale(),
  ]);
  const whatsapp = studioWhatsAppDigits(settings);
  const arabic = locale === "ar";
  const linkClass = arabic
    ? "draw-underline w-fit whitespace-nowrap font-arabic tracking-normal"
    : "draw-underline w-fit";

  return (
    <footer className={`border-t border-hardwood/25 px-6 py-16 md:px-12 ${arabic ? "font-arabic" : ""}`}>
      <div className="mx-auto mb-14 grid max-w-editorial gap-8 border-b border-hardwood/20 pb-14 md:grid-cols-2 md:items-end">
        <div>
          <p className="font-serif text-3xl md:text-4xl">{t("newsletterTitle")}</p>
          <p className="mt-3 max-w-md text-hardwood">{t("newsletterLede")}</p>
        </div>
        <NewsletterForm
          placeholder={t("newsletterEmail")}
          button={t("newsletterJoin")}
          thanks={t("newsletterThanks")}
        />
      </div>
      <div className="mx-auto grid max-w-editorial gap-12 md:grid-cols-[1fr_auto_auto] md:gap-24">
        <div className="space-y-6">
          <Logo variant="secondary" />
          <p className="max-w-sm font-serif text-xl leading-snug text-charcoal md:text-2xl">{t("line")}</p>
          <p className="text-sm text-hardwood">{arabic ? settings.studioAddressAr : settings.studioAddressEn}</p>
        </div>
        <div className={`flex flex-col gap-3 text-sm text-hardwood ${arabic ? "tracking-normal" : "tracking-wide"}`}>
          <p className="label text-charcoal">{t("studio")}</p>
          <a href={`mailto:${settings.studioEmail}`} className={linkClass}>
            {settings.studioEmail || tc("email")}
          </a>
          {settings.studioPhone ? (
            <a href={`tel:${settings.studioPhone.replace(/\s+/g, "")}`} className={linkClass}>
              {settings.studioPhone}
            </a>
          ) : null}
          {whatsapp ? (
            <a href={`https://wa.me/${whatsapp}`} className={linkClass} target="_blank" rel="noreferrer">
              {t("whatsapp")}
            </a>
          ) : null}
          {settings.instagram ? (
            <a
              href={`https://instagram.com/${settings.instagram.replace(/^@/, "")}`}
              className={linkClass}
              target="_blank"
              rel="noreferrer"
            >
              {t("instagram")}
            </a>
          ) : null}
          <Link href="/products" className={linkClass}>
            {t("allProducts")}
          </Link>
          <Link href="/collections" className={linkClass}>
            {t("showroom")}
          </Link>
          <Link href="/styling" className={linkClass}>
            {t("styling")}
          </Link>
          <Link href="/designer" className={linkClass}>
            {t("designer")}
          </Link>
          <Link href="/contact" className={linkClass}>
            {t("contact")}
          </Link>
          <Link href="/orders/lookup" className={linkClass}>
            {t("trackOrder")}
          </Link>
        </div>
        <div className={`flex flex-col gap-3 text-sm text-hardwood ${arabic ? "tracking-normal" : "tracking-wide"}`}>
          <p className="label text-charcoal">{t("legal")}</p>
          <Link href="/shipping-returns" className={linkClass}>
            {t("shipping")}
          </Link>
          <Link href="/refunds" className={linkClass}>
            {t("refunds")}
          </Link>
          <Link href="/terms" className={linkClass}>
            {t("terms")}
          </Link>
          <Link href="/privacy" className={linkClass}>
            {t("privacy")}
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-14 flex max-w-editorial flex-wrap items-center gap-3 text-sm text-hardwood">
        <span className={arabic ? "" : "label"}>{t("weAccept")}</span>
        {[t("payInstapay"), t("payBank"), t("payCash")].map((method) => (
          <span key={method} className="border border-hardwood/30 px-3 py-1.5 text-[12px] text-charcoal">
            {method}
          </span>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-editorial flex-col gap-3 text-[11px] text-hardwood">
        <p className={arabic ? "font-arabic" : "uppercase tracking-label"}>
          © {new Date().getFullYear()} {t("rights")}
        </p>
        <p className={arabic ? "font-arabic tracking-normal" : "uppercase tracking-wide"}>
          {t("developedBy")}{" "}
          <a
            href="https://www.instagram.com/codai_eg/"
            className="draw-underline"
            target="_blank"
            rel="noreferrer"
          >
            CODAI
          </a>
        </p>
      </div>
    </footer>
  );
}
