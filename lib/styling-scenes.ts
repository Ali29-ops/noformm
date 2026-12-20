import { randomUUID } from "node:crypto";
import { eq, like } from "drizzle-orm";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";
import { getDb, type Db } from "./db";
import { productPhotos, settings } from "./db/schema";

export type StylingSceneRecord = {
  id: string;
  image: string;
  order: number;
  visible: boolean;
  pieces: string[];
  en: { kicker: string; title: string };
  ar: { kicker: string; title: string };
};

const prefix = "styling.scenes.";
const readyKey = `${prefix}ready`;

const defaults: StylingSceneRecord[] = [
  {
    id: "night",
    image: "/styling/night-room.jpeg",
    order: 10,
    visible: true,
    pieces: ["sphere-bench", "folded-pouf", "commode"],
    en: { kicker: en.styling.scenes.night.kicker, title: en.styling.scenes.night.title },
    ar: { kicker: ar.styling.scenes.night.kicker, title: ar.styling.scenes.night.title },
  },
  {
    id: "sitting",
    image: "/styling/sitting-room.jpeg",
    order: 20,
    visible: true,
    pieces: ["lounge-chair", "lobe-coffee-table", "stem-side-table"],
    en: { kicker: en.styling.scenes.sitting.kicker, title: en.styling.scenes.sitting.title },
    ar: { kicker: ar.styling.scenes.sitting.kicker, title: ar.styling.scenes.sitting.title },
  },
  {
    id: "terrace",
    image: "/styling/terrace.jpeg",
    order: 30,
    visible: true,
    pieces: ["tiled-bench", "tiled-pouf", "steel-lounge-chair"],
    en: { kicker: en.styling.scenes.terrace.kicker, title: en.styling.scenes.terrace.title },
    ar: { kicker: ar.styling.scenes.terrace.kicker, title: ar.styling.scenes.terrace.title },
  },
  {
    id: "threshold",
    image: "/styling/threshold.jpeg",
    order: 40,
    visible: true,
    pieces: ["tiled-bench"],
    en: { kicker: en.styling.scenes.threshold.kicker, title: en.styling.scenes.threshold.title },
    ar: { kicker: ar.styling.scenes.threshold.kicker, title: ar.styling.scenes.threshold.title },
  },
];

function sortScenes(scenes: StylingSceneRecord[]) {
  return [...scenes].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

async function readSceneRows() {
  const db = await getDb();
  return db.select().from(settings).where(like(settings.key, `${prefix}%`));
}

export async function getStylingScenes() {
  const rows = await readSceneRows();
  const ready = rows.some((row) => row.key === readyKey);
  if (!ready) return sortScenes(defaults);
  return sortScenes(
    rows
      .filter((row) => row.key.startsWith(`${prefix}item.`))
      .map((row) => row.value as StylingSceneRecord),
  );
}

async function markReady(writer: Pick<Db, "insert">) {
  const updatedAt = new Date().toISOString();
  await writer
    .insert(settings)
    .values({ key: readyKey, value: true, updatedAt })
    .onConflictDoUpdate({ target: settings.key, set: { value: true, updatedAt } });
}

async function seedDefaults(writer: Pick<Db, "insert">) {
  const updatedAt = new Date().toISOString();
  for (const scene of defaults) {
    await writer
      .insert(settings)
      .values({ key: `${prefix}item.${scene.id}`, value: scene, updatedAt })
      .onConflictDoNothing();
  }
  await markReady(writer);
}

async function ensureSeeded() {
  const rows = await readSceneRows();
  if (rows.some((row) => row.key === readyKey)) return;
  const db = await getDb();
  await db.transaction(async (tx) => {
    await seedDefaults(tx);
  });
}

export async function saveStylingScene(scene: StylingSceneRecord, photo?: File) {
  await ensureSeeded();
  const db = await getDb();
  const key = `${prefix}item.${scene.id}`;
  const updatedAt = new Date().toISOString();
  const save = (writer: Pick<Db, "insert">, entry: StylingSceneRecord) =>
    writer
      .insert(settings)
      .values({ key, value: entry, updatedAt })
      .onConflictDoUpdate({ target: settings.key, set: { value: entry, updatedAt } });

  if (!photo) {
    await save(db, scene);
    return;
  }

  const id = randomUUID();
  const bytes = Buffer.from(await photo.arrayBuffer());
  await db.transaction(async (tx) => {
    await tx.insert(productPhotos).values({ id, contentType: photo.type, bytes, uploadedAt: Date.now() });
    await save(tx, { ...scene, image: `/api/product-photos/${id}` });
  });
}

export async function deleteStylingScene(id: string) {
  await ensureSeeded();
  const db = await getDb();
  await db.delete(settings).where(eq(settings.key, `${prefix}item.${id}`));
}
