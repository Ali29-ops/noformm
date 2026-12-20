"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getCatalogBoard } from "@/lib/live-catalog";
import { productPhotoMaxBytes } from "@/lib/product-photo-upload";
import { reviewPhotoTypes } from "@/lib/review-photos";
import { deleteStylingScene, getStylingScenes, saveStylingScene } from "@/lib/styling-scenes";

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function finish(status: "saved" | "invalid" | "deleted" = "saved"): never {
  if (status !== "invalid") {
    revalidatePath("/admin/styling");
    revalidatePath("/[locale]/styling", "page");
  }
  redirect(`/admin/styling?status=${status}`);
}

export async function saveScene(form: FormData) {
  await requireAdmin();
  const id = field(form, "id");
  const scenes = await getStylingScenes();
  const current = scenes.find((scene) => scene.id === id);
  if (id && !current) finish("invalid");

  const en = { kicker: field(form, "kickerEn"), title: field(form, "titleEn") };
  const ar = { kicker: field(form, "kickerAr"), title: field(form, "titleAr") };
  const order = Number(field(form, "order"));
  const pieces = [...new Set(form.getAll("piece").map((value) => String(value).trim()).filter(Boolean))];
  const file = form.get("photo");
  const photo = file instanceof File && file.size > 0 ? file : undefined;
  const image = field(form, "image") || current?.image || "";
  const products = await getCatalogBoard();
  const known = new Set(products.map((product) => product.slug));

  if (!en.kicker || !en.title || !Number.isSafeInteger(order) || pieces.length === 0 || pieces.some((slug) => !known.has(slug))) {
    finish("invalid");
  }
  if (photo && (!Object.values(reviewPhotoTypes).includes(photo.type) || photo.size > productPhotoMaxBytes)) {
    return { error: "Could not prepare this photo. Refresh the editor and choose a JPEG, PNG, WebP or AVIF image." };
  }
  if (!photo && !/^\/(?![/\\])/.test(image) && !/^https?:\/\/[^\s]+$/i.test(image)) {
    return { error: "Choose a photo or enter a valid photo URL." };
  }

  try {
    await saveStylingScene(
      {
        id: current?.id ?? randomUUID(),
        image,
        order,
        visible: form.has("visible"),
        pieces,
        en,
        ar: {
          kicker: ar.kicker || en.kicker,
          title: ar.title || en.title,
        },
      },
      photo,
    );
  } catch (error) {
    console.error("Could not save a styling photo", error);
    return { error: "Could not save this styling photo. Please try again." };
  }
  finish();
}

export async function removeScene(form: FormData) {
  await requireAdmin();
  const id = field(form, "id");
  const scenes = await getStylingScenes();
  if (!scenes.some((scene) => scene.id === id)) finish("invalid");
  await deleteStylingScene(id);
  finish("deleted");
}
