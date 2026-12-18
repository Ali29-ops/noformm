import { getTranslations } from "next-intl/server";
import { getSettings, studioWhatsAppDigits } from "@/lib/settings";
import { WhatsAppFloat } from "./WhatsAppFloat";

/** Floating WhatsApp chat button. Renders only once a WhatsApp number or phone is set in Admin → Settings. */
export async function WhatsAppButton() {
  const [settings, t] = await Promise.all([getSettings(), getTranslations("footer")]);
  const digits = studioWhatsAppDigits(settings);
  if (!digits) return null;
  return <WhatsAppFloat href={`https://wa.me/${digits}`} label={t("chat")} />;
}
