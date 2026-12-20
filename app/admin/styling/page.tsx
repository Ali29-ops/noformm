import { requireAdmin } from "@/lib/admin-auth";
import { getCatalogBoard } from "@/lib/live-catalog";
import { productCopy } from "@/lib/product-copy";
import { getStylingScenes, type StylingSceneRecord } from "@/lib/styling-scenes";
import { PageTitle } from "@/components/admin/ui";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { removeScene } from "./actions";
import { SceneEditorForm } from "./SceneEditorForm";

const button = "border border-charcoal px-5 py-2.5 label";

type ProductChoice = { slug: string; name: string; collection: string; image: string | null; active: boolean };

export default async function AdminStylingPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const [{ status }, scenes, products] = await Promise.all([searchParams, getStylingScenes(), getCatalogBoard()]);
  const nextOrder = Math.max(0, ...scenes.map((scene) => scene.order)) + 10;
  const choices: ProductChoice[] = products.map((product) => ({
    slug: product.slug,
    name: productCopy(product, "en").name,
    collection: product.collection,
    image: product.images[0] ?? null,
    active: product.active,
  }));

  return (
    <div className="space-y-10">
      <PageTitle
        title="Styling photos."
        lede="Add a room photo, then choose the pieces that appear in it. Visitors tap the photo to see those pieces."
      />
      {status === "saved" && <p role="status">Changes saved.</p>}
      {status === "deleted" && <p role="status">Styling photo removed.</p>}
      {status === "invalid" && <p role="alert">Check the photo, labels, and at least one product, then try again.</p>}

      <details className="border-b border-hardwood/25 pb-6" open>
        <summary className="cursor-pointer font-serif text-3xl">Add a styling photo</summary>
        <SceneForm order={nextOrder} products={choices} />
      </details>

      <section className="space-y-4">
        <h2 className="font-serif text-3xl">Existing photos</h2>
        {scenes.map((scene, index) => (
          <details key={scene.id} className="border-b border-hardwood/25 pb-4">
            <summary className="flex cursor-pointer items-center gap-3 py-2">
              <img src={scene.image} alt="" className="h-14 w-16 shrink-0 object-cover" />
              <span className="min-w-0">
                <span className="block truncate">
                  {String(index + 1).padStart(2, "0")} · {scene.en.title}
                </span>
                <span className="block text-sm text-hardwood">
                  {scene.pieces.length} {scene.pieces.length === 1 ? "piece" : "pieces"} · {scene.visible ? "Visible" : "Hidden"}
                </span>
              </span>
            </summary>
            <SceneForm scene={scene} order={scene.order} products={choices} />
            <ConfirmForm action={removeScene} message="Remove this styling photo from the Styling page?" className="mt-4">
              <input type="hidden" name="id" value={scene.id} />
              <button className="min-h-11 font-sans text-[11px] uppercase tracking-label text-burgundy">Remove photo</button>
            </ConfirmForm>
          </details>
        ))}
        {scenes.length === 0 ? <p className="text-hardwood">No styling photos yet.</p> : null}
      </section>
    </div>
  );
}

function TextField({
  label,
  name,
  value,
  required,
}: {
  label: string;
  name: string;
  value?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} defaultValue={value} required={required} dir="auto" className="mt-2 w-full" />
    </label>
  );
}

function SceneForm({
  scene,
  order,
  products,
}: {
  scene?: StylingSceneRecord;
  order: number;
  products: ProductChoice[];
}) {
  const selected = new Set(scene?.pieces ?? []);
  return (
    <SceneEditorForm buttonClass={button} submitLabel={scene ? "Save photo" : "Add photo"}>
      {scene ? <input type="hidden" name="id" value={scene.id} /> : null}
      {scene ? <img src={scene.image} alt={scene.en.title} className="h-36 w-full max-w-sm object-cover" /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <TextField label="Label (EN)" name="kickerEn" value={scene?.en.kicker} required />
        <TextField label="Label (AR)" name="kickerAr" value={scene?.ar.kicker} />
        <TextField label="Photo title (EN)" name="titleEn" value={scene?.en.title} required />
        <TextField label="Photo title (AR)" name="titleAr" value={scene?.ar.title} />
        <TextField label="Photo URL" name="image" value={scene?.image} />
        <label className="block">
          <span className="label">Upload photo</span>
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="mt-2 w-full" />
        </label>
      </div>
      <fieldset>
        <legend className="label">Products in this photo</legend>
        <ul className="mt-3 grid max-h-80 gap-2 overflow-y-auto border border-hardwood/20 p-3 sm:grid-cols-2">
          {products.map((product) => (
            <li key={product.slug}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3">
                {product.image ? <img src={product.image} alt="" className="h-12 w-10 shrink-0 object-cover" /> : <span className="h-12 w-10 shrink-0 bg-charcoal/10" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{product.name}</span>
                  <span className="block text-xs text-hardwood">
                    {product.collection}
                    {product.active ? "" : " · hidden"}
                  </span>
                </span>
                <input
                  type="checkbox"
                  name="piece"
                  value={product.slug}
                  defaultChecked={selected.has(product.slug)}
                  className="h-5 w-5 shrink-0"
                />
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Display order</span>
          <input name="order" type="number" defaultValue={order} required className="mt-2 w-full" />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input name="visible" type="checkbox" defaultChecked={scene?.visible ?? true} className="h-4 w-4" />
          Visible on Styling
        </label>
      </div>
    </SceneEditorForm>
  );
}
