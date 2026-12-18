import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/** Builds a `generateMetadata` that titles the page from one translation key ("<title> — NO FORM"). */
export function titleFrom(namespace: "nav" | "footer", key: string, options: { noindex?: boolean } = {}) {
  return async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale: locale as Locale, namespace });
    return {
      title: (t as (k: string) => string)(key),
      ...(options.noindex ? { robots: { index: false } } : {}),
    };
  };
}
