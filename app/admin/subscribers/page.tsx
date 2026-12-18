import { requireAdmin } from "@/lib/admin-auth";
import { listSubscribers } from "@/lib/repo/newsletter";
import { PageTitle, formatDate } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  await requireAdmin();
  const rows = await listSubscribers();
  const all = rows.map((row) => row.email).join(", ");

  return (
    <div>
      <PageTitle
        title="Newsletter."
        lede="Emails collected from the footer signup. Copy the list into your mail tool to send a campaign."
      />
      {rows.length > 0 ? (
        <details className="mt-8">
          <summary className="label cursor-pointer">Copy all {rows.length} emails</summary>
          <textarea readOnly rows={4} defaultValue={all} className="mt-3 resize-none border border-hardwood/30 p-3 text-sm" />
        </details>
      ) : null}
      <ul className="mt-10 divide-y divide-hardwood/20 border-y border-hardwood/20">
        {rows.map((row) => (
          <li key={row.email} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <a href={`mailto:${row.email}`} className="draw-underline">
              {row.email}
            </a>
            <span className="label">
              {row.locale.toUpperCase()} · {formatDate(row.createdAt)}
            </span>
          </li>
        ))}
        {rows.length === 0 ? <li className="py-8 text-hardwood">No subscribers yet.</li> : null}
      </ul>
    </div>
  );
}
