"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/admin/actions";

const groups: { title?: string; links: { href: string; label: string }[] }[] = [
  { links: [{ href: "/admin", label: "Overview" }] },
  {
    title: "Selling",
    links: [
      { href: "/admin/orders", label: "Orders" },
      { href: "/admin/sales", label: "Sales" },
      { href: "/admin/coupons", label: "Coupons" },
      { href: "/admin/demand", label: "Demand" },
    ],
  },
  {
    title: "Shop",
    links: [
      { href: "/admin/products", label: "Products" },
      { href: "/admin/styling", label: "Styling" },
      { href: "/admin/reviews", label: "Reviews" },
    ],
  },
  {
    title: "People",
    links: [
      { href: "/admin/customers", label: "Customers" },
      { href: "/admin/questionnaire", label: "Enquiries" },
      { href: "/admin/birthdays", label: "Birthdays" },
      { href: "/admin/subscribers", label: "Newsletter" },
    ],
  },
  {
    title: "System",
    links: [
      { href: "/admin/mail", label: "Mail" },
      { href: "/admin/activity", label: "Activity" },
      { href: "/admin/settings", label: "Settings" },
    ],
  },
];

type Integrations = { mail: boolean; payments: boolean; shipping: boolean };

/** Side menu on large screens, top bar with a drop-down on small ones. */
export function AdminNav({
  admin,
  integrations,
}: {
  admin: { name: string; email: string } | null;
  integrations: Integrations;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname === "/admin/login" || !admin) return null;

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
  const current = groups.flatMap((group) => group.links).find((link) => isActive(link.href));

  const menu = (roomy: boolean) =>
    groups.map((group) => (
      <div key={group.title ?? "home"} className={group.title ? "" : roomy ? "col-span-2" : ""}>
        {group.title ? <p className="px-3 pb-1 text-xs text-hardwood">{group.title}</p> : null}
        <ul>
          {group.links.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center px-3 text-[15px] transition-colors ${roomy ? "min-h-11" : "min-h-[30px]"} ${
                    active ? "bg-charcoal text-ivory" : "hover:bg-charcoal/[0.06]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    ));

  const footer = (
    <div className="space-y-3 border-t border-hardwood/25 px-3 pt-4 text-sm">
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        <Dot on={integrations.mail} label="Mail" />
        <Dot on={integrations.payments} label="Paymob" />
        <Dot on={integrations.shipping} label="Bosta" />
      </div>
      <p className="truncate text-hardwood" title={admin.email}>
        {admin.email}
      </p>
      <div className="flex items-center justify-between gap-4">
        <a href="/" target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
          View shop
        </a>
        <form action={logoutAction}>
          <button type="submit" className="underline-offset-4 hover:underline">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <aside
        id="admin-sidebar"
        className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-hardwood/25 bg-ivory px-3 py-5 lg:flex"
      >
        <Link href="/admin" className="shrink-0 px-3 font-serif text-2xl">
          NO FORM
        </Link>
        <nav className="mt-4 min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-3 [scrollbar-width:thin]" aria-label="Admin">
          {menu(false)}
        </nav>
        {footer}
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-hardwood/25 bg-ivory lg:hidden">
        <div className="flex h-16 items-center justify-between gap-6 px-6 md:px-12">
          <Link href="/admin" className="font-serif text-xl">
            NO FORM
          </Link>
          <button
            type="button"
            className="flex min-h-11 items-center gap-3 text-[15px]"
            aria-expanded={open}
            aria-controls="admin-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : (current?.label ?? "Menu")}
            <span aria-hidden className="flex w-5 flex-col gap-1.5">
              <span className={`h-px bg-charcoal transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px bg-charcoal transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
        <div
          id="admin-menu"
          hidden={!open}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-hardwood/25 px-3 pb-6 pt-4 shadow-xl md:px-9"
        >
          <nav className="grid grid-cols-2 gap-x-3 gap-y-5 pb-6" aria-label="Admin">
            {menu(true)}
          </nav>
          {footer}
        </div>
      </header>
    </>
  );
}

function Dot({ on, label }: { on: boolean; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-hardwood" title={`${label}: ${on ? "connected" : "not connected"}`}>
      <span className={`inline-block h-1.5 w-1.5 rounded-full ${on ? "bg-sage" : "bg-hardwood/40"}`} aria-hidden />
      {label}
      <span className="sr-only">{on ? "connected" : "not connected"}</span>
    </span>
  );
}
