import { desc } from "drizzle-orm";
import { getDb } from "../db";
import { newsletterSubscribers } from "../db/schema";

export async function subscribe(email: string, locale: string, source = "footer") {
  const db = await getDb();
  await db
    .insert(newsletterSubscribers)
    .values({ email: email.trim().toLowerCase(), locale, source })
    .onConflictDoNothing();
}

export async function listSubscribers() {
  const db = await getDb();
  return db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
}
