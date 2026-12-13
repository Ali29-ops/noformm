import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { daysUntilBirthday, formatBirthday } from "@/lib/birthday";
import { emailTransportStatus } from "@/lib/email/send";
import { listCustomers } from "@/lib/repo/customers";
import { Button, PageTitle } from "@/components/admin/ui";
import { sendBirthdayCouponAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminBirthdaysPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; code?: string }>;
}) {
  await requireAdmin();
  const { sent, code } = await searchParams;
  const rows = await listCustomers();
  const withBirthday = rows
    .map(({ customer }) => customer)
    .filter((customer) => customer.dateOfBirth)
    .sort((a, b) => (daysUntilBirthday(a.dateOfBirth!) ?? 999) - (daysUntilBirthday(b.dateOfBirth!) ?? 999));
  const missing = rows.length - withBirthday.length;
  const mailLive = emailTransportStatus() === "resend";

  return (
    <div>
      <PageTitle
        title="Birthdays."
        lede="Accounts that shared a date of birth. Generate a one-use percent code and send it to their email."
      />

      {sent && code ? (
        <p className="mt-8 border border-sage/40 px-4 py-3 text-sm text-charcoal">
          {code} is on its way to {sent}.
          {mailLive ? "" : " Mail is not connected yet, so the message is waiting in Mail."}
        </p>
      ) : null}

      <ul className="mt-12 divide-y divide-hardwood/20 border-y border-hardwood/20">
        {withBirthday.map((customer) => {
          const days = daysUntilBirthday(customer.dateOfBirth!) ?? 0;
          const when = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
          return (
            <li key={customer.id} className="grid items-end gap-6 py-6 lg:grid-cols-[minmax(0,1.2fr)_auto]">
              <div>
                <p className="label">{when}</p>
                <p className="mt-2 font-serif text-2xl">
                  <Link href={`/admin/customers/${customer.id}`} className="draw-underline">
                    {customer.name}
                  </Link>
                </p>
                <p className="mt-1 text-sm text-hardwood">
                  {customer.email} · {formatBirthday(customer.dateOfBirth!)}
                </p>
              </div>
              <form action={sendBirthdayCouponAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="customerId" value={customer.id} />
                <label className="block">
                  <span className="label">Discount %</span>
                  <input name="percent" type="number" min={1} max={90} defaultValue={10} required className="mt-2 w-24" />
                </label>
                <label className="block">
                  <span className="label">Valid days</span>
                  <input name="days" type="number" min={1} max={365} defaultValue={30} required className="mt-2 w-24" />
                </label>
                <Button>Send coupon</Button>
              </form>
            </li>
          );
        })}
        {withBirthday.length === 0 ? <li className="py-8 text-hardwood">No birthdays yet. They are saved when someone creates an account.</li> : null}
      </ul>

      {missing > 0 ? (
        <p className="mt-6 text-sm text-hardwood">
          {missing} {missing === 1 ? "account has" : "accounts have"} no birthday.{" "}
          <Link href="/admin/customers" className="draw-underline">
            Customers
          </Link>
        </p>
      ) : null}
    </div>
  );
}
