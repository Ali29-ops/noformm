import { getTranslations } from "next-intl/server";
import { getSettings } from "@/lib/settings";

const UPDATED = "2026-12-10";

type LegalLink = { label: string; href: string; text: string };
type LegalBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "links"; items: LegalLink[] };

type LegalSection = {
  title: string;
  body?: string;
  blocks?: LegalBlock[];
};

export async function LegalPage({
  locale,
  section,
}: {
  locale: string;
  section: "privacy" | "terms" | "shipping" | "refunds";
}) {
  const t = await getTranslations(`legal.${section}`);
  const settings = await getSettings();
  const sections = t.raw("sections") as LegalSection[];
  const lede = t.has("lede") ? (t.raw("lede") as string[]) : [];
  const closing = t.has("closing") ? (t.raw("closing") as string[]) : [];
  const updated = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "long" }).format(
    new Date(UPDATED),
  );
  const vars: Record<string, string> = {
    days: String(settings.returnsWindowDays),
    depositPercent: String(settings.depositPercent),
    balancePercent: String(100 - settings.depositPercent),
    depositHoldHours: String(settings.depositHoldHours || 48),
    email: settings.studioEmail,
  };
  const fill = (body: string) => body.replace(/\{(\w+)\}/g, (match, key: string) => vars[key] ?? match);

  return (
    <div className="px-6 pb-28 pt-32 md:px-12 md:pt-40">
      <div className="mx-auto max-w-3xl">
        <p className="label">NO FORM</p>
        <h1 className="editorial-title mt-6">{t("title")}</h1>
        <p className="mt-4 text-sm text-hardwood">
          {t("updated")} · {updated}
        </p>
        {lede.length ? (
          <div className="mt-16 space-y-4">
            {lede.map((line) => (
              <p key={line} className="text-lg leading-relaxed text-hardwood">
                {fill(line)}
              </p>
            ))}
          </div>
        ) : null}
        <div className={lede.length ? "mt-16 space-y-12" : "mt-16 space-y-12"}>
          {sections.map((item) => (
            <section key={item.title}>
              <h2 className="font-serif text-3xl">{item.title}</h2>
              {item.body ? <p className="mt-4 text-lg leading-relaxed text-hardwood">{fill(item.body)}</p> : null}
              {item.blocks?.map((block, index) => {
                if (block.type === "h") {
                  return (
                    <h3 key={index} className="mt-8 font-serif text-2xl">
                      {fill(block.text)}
                    </h3>
                  );
                }
                if (block.type === "ul") {
                  return (
                    <ul key={index} className="mt-4 list-disc space-y-2 ps-6 text-lg leading-relaxed text-hardwood">
                      {block.items.map((line) => (
                        <li key={line}>{fill(line)}</li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === "links") {
                  return (
                    <ul key={index} className="mt-4 space-y-2 text-lg leading-relaxed text-hardwood">
                      {block.items.map((link) => (
                        <li key={link.href}>
                          {link.label}:{" "}
                          <a
                            href={fill(link.href)}
                            className="draw-underline"
                            {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                          >
                            {fill(link.text)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <p key={index} className="mt-4 text-lg leading-relaxed text-hardwood">
                    {fill(block.text)}
                  </p>
                );
              })}
            </section>
          ))}
          {closing.map((line) => (
            <p key={line} className="text-lg leading-relaxed text-hardwood">
              {fill(line)}
            </p>
          ))}
          <section>
            <p className="text-hardwood">
              {settings.studioName} ·{" "}
              <a href={`mailto:${settings.studioEmail}`} className="draw-underline">
                {settings.studioEmail}
              </a>
              {settings.studioPhone ? ` · ${settings.studioPhone}` : ""}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
