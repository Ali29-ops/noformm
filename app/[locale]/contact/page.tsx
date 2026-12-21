import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/ContactForm";
import { getSettings } from "@/lib/settings";
import type { Locale } from "@/i18n/routing";

// Swap this for any photo in /public to change the picture behind the heading.
const HERO_IMAGE = "/catalog/campaign/at-home.jpg";
const STUDIO_PHONE = "01007755999";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "contact" });
  return {
    title: t("kicker"),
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
  // The studio line; a number saved in Admin → Settings takes its place.
  const phone = settings.studioPhone.trim() || settings.whatsapp.trim() || STUDIO_PHONE;
  const tel = phone.replace(/[^\d+]/g, "");

  return (
    <div className="pb-28">
      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-charcoal px-6 pb-16 pt-40 text-ivory md:px-12 md:pb-24">
        <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="scale-125 object-cover object-center md:scale-100" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/55 to-charcoal/35" aria-hidden />
        <div className="relative mx-auto w-full max-w-editorial">
          <p className="label text-ivory/70">{t("kicker")}</p>
          <h1 className="mt-6 max-w-4xl font-serif text-5xl uppercase leading-[1.02] md:text-8xl">{t("pageTitle")}</h1>
          <p className="mt-8 max-w-xl font-serif text-2xl leading-snug md:text-3xl">{t("lede")}</p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ivory/80">{t("ledeMore")}</p>
        </div>
      </section>

      <div className="mx-auto mt-20 grid max-w-editorial gap-16 px-6 md:mt-28 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-24 md:px-12">
        <div>
          <h2 className="font-serif text-4xl md:text-5xl">{t("title")}</h2>
          <div className="mt-10">
            <Suspense>
              <ContactForm />
            </Suspense>
          </div>
        </div>
        <dl className="space-y-8 md:pt-4">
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
      </div>
    </div>
  );
}
