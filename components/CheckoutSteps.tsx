import { getTranslations } from "next-intl/server";
import { CheckIcon, ReturnIcon, ShieldIcon, TruckIcon } from "./Icons";

export async function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  const t = await getTranslations("shop");
  const steps = [t("stepCart"), t("stepDetails"), t("stepConfirm")];
  return (
    <ol className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-wide md:gap-3">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "now" : "next";
        return (
          <li key={label} className="flex items-center gap-2 md:gap-3" aria-current={state === "now" ? "step" : undefined}>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                state === "next" ? "border border-hardwood/40 text-hardwood" : "bg-charcoal text-ivory"
              }`}
            >
              {state === "done" ? <CheckIcon className="h-3.5 w-3.5" /> : n}
            </span>
            <span className={state === "next" ? "text-hardwood" : "text-charcoal"}>{label}</span>
            {n < steps.length ? <span className="h-px w-6 bg-hardwood/30 md:w-10" aria-hidden /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export async function TrustBadges({ percent, returnsDays }: { percent: number; returnsDays: number }) {
  const t = await getTranslations("shop");
  const items = [
    { icon: <ShieldIcon />, label: t("trustSecure") },
    { icon: <TruckIcon />, label: t("trustDelivery") },
    { icon: <ReturnIcon />, label: t("trustReturns", { days: returnsDays }) },
    { icon: <CheckIcon />, label: t("trustDeposit", { percent }) },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 text-sm text-hardwood">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2.5">
          <span className="text-charcoal">{item.icon}</span>
          {item.label}
        </li>
      ))}
    </ul>
  );
}
