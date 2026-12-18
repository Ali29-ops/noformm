import { titleFrom } from "@/lib/page-meta";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/LegalPage";
import type { Locale } from "@/i18n/routing";

export const generateMetadata = titleFrom("footer", "refunds");

export default async function RefundsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <LegalPage locale={locale} section="refunds" />;
}
