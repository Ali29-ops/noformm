import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSettings, studioWhatsAppDigits } from "@/lib/settings";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "designer" });
  return {
    title: t("title").replace(/\.$/, ""),
    description: t("lede"),
  };
}

export default async function DesignerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const [t, settings] = await Promise.all([getTranslations("designer"), getSettings()]);
  const paragraphs = t.raw("paragraphs") as string[];
  const whatsapp = studioWhatsAppDigits(settings);
  const talkHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(t("whatsappText"))}`
    : `https://wa.me/?text=${encodeURIComponent(t("whatsappText"))}`;

  return (
    <div className="px-6 pb-28 pt-32 md:px-12 md:pt-40">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <div className="flex items-center gap-4">
            <p className="label shrink-0">{t("kicker")}</p>
            <span className="h-px w-28 bg-charcoal/30" aria-hidden />
          </div>
          <h1 className="mt-8 font-serif text-5xl leading-[1.05] md:text-7xl">{t("title")}</h1>
          <div className="mt-8 max-w-xl space-y-5 text-lg leading-relaxed text-hardwood">
            {paragraphs.map((paragraph, index) => (
              <p key={paragraph.slice(0, 24)} className={index === 0 ? "font-serif text-xl italic leading-snug text-charcoal md:text-2xl" : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
          <a
            href={talkHref}
            className="mt-10 inline-flex min-h-11 items-center justify-center gap-3 bg-charcoal px-6 font-sans text-[11px] uppercase tracking-label text-ivory"
            target="_blank"
            rel="noreferrer"
          >
            {t("talk")} <span aria-hidden>→</span>
          </a>
        </div>
        <div className="relative min-h-[28rem] md:min-h-[38rem]">
          <Image
            src="/designer/zeina.png"
            alt={t("title")}
            fill
            priority
            unoptimized
            sizes="(min-width: 768px) 42vw, 100vw"
            className="object-cover object-[center_20%]"
          />
        </div>
      </div>

      <section className="mx-auto mt-28 max-w-6xl md:mt-36" aria-labelledby="achievements-title">
        <div className="flex items-center gap-4">
          <h2 id="achievements-title" className="label shrink-0">
            {t("achievementsTitle")}
          </h2>
          <span className="h-px flex-1 bg-charcoal/20" aria-hidden />
        </div>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="relative aspect-square overflow-hidden bg-burgundy">
            <Image
              src="/designer/ahmed-helmy-award.webp"
              alt={t("awardAlt")}
              fill
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="label text-hardwood">{t("awardYear")}</p>
            <h3 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{t("awardName")}</h3>
            <p className="mt-4 font-serif text-2xl italic text-charcoal/80">{t("awardPlace")}</p>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-hardwood">{t("awardBody")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
