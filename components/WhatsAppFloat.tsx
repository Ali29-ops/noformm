"use client";

import { usePathname } from "@/i18n/navigation";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFloat({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  if (pathname === "/collections" || pathname.startsWith("/checkout")) return null;
  // Product pages carry a sticky add-to-cart bar on phones; lift the button above it.
  const onProduct = /^\/collections\/[^/]+\/[^/]+$/.test(pathname);
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      title={label}
      className={`fixed end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 ${
        onProduct ? "bottom-24 md:bottom-6" : "bottom-6"
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
