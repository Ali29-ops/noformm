import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/ContactForm";
import { getSettings } from "@/lib/settings";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "contact" });
  return {
    title: t("pageTitle").replace(/\.$/, ""),
    description: t("lede"),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const [t, settings] = await Promise.all([getTranslations("contact"), getSettings()]);
  const phone = settings.studioPhone.trim() || settings.whatsapp.trim();
  const tel = phone.replace(/[^\d+]/g, "");

  return (
    <div className="px-6 pb-28 pt-32 md:px-12 md:pt-40">
      <div className="mx-auto max-w-3xl">
        <p className="label">{t("kicker")}</p>
        <h1 className="mt-6 font-serif text-5xl leading-[1.05] md:text-7xl">{t("pageTitle")}</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-hardwood">{t("lede")}</p>
        <dl className="mt-12 space-y-8">
          <div>
            <dt className="label">{t("email")}</dt>
            <dd className="mt-3 break-words text-lg leading-snug">
              <a href={`mailto:${settings.studioEmail}`} className="draw-underline">
                {settings.studioEmail}
              </a>
            </dd>
          </div>
          {phone ? (
            <div>
              <dt className="label">{t("mobile")}</dt>
              <dd className="mt-3 text-lg leading-snug">
                <a href={`tel:${tel}`} className="draw-underline">
                  {phone}
                </a>
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="label">{t("studio")}</dt>
            <dd className="mt-3 text-lg leading-snug">{t("city")}</dd>
          </div>
        </dl>
        <div className="mt-20">
          <p className="label">{t("title")}</p>
          <div className="mt-8">
            <Suspense>
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
