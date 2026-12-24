import { revalidatePath } from "next/cache";
import { readAdminSession } from "@/lib/admin-auth";
import { finishOutlook, OutlookError, type OutlookResult } from "@/lib/email/outlook";
import { audit } from "@/lib/repo/audit";

export const dynamic = "force-dynamic";

/** Relative on purpose: behind the VPS proxy the request URL is the internal one. */
function back(path: string) {
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

/** Microsoft returns the owner here after "Connect Outlook" in Admin → Mail. */
export async function GET(request: Request) {
  const admin = await readAdminSession();
  if (!admin) return back("/admin/login?expired=1");
  let result: OutlookResult = "connected";
  if (admin.role !== "owner") {
    result = "owner";
  } else {
    try {
      const mailbox = await finishOutlook({ params: new URL(request.url).searchParams, adminId: admin.id });
      await audit(admin.email, "outlook.connected", "settings", mailbox);
      revalidatePath("/admin", "layout");
    } catch (error) {
      result = error instanceof OutlookError ? error.result : "failed";
      console.error("[outlook] connect failed:", error instanceof Error ? error.message : error);
    }
  }
  return back(`/admin/mail?outlook=${result}`);
}
