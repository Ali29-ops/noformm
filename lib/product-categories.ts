export const categoryIds = ["chair", "table", "bench", "pouf", "storage"] as const;

export type ProductCategory = (typeof categoryIds)[number];

const bySlug: Record<string, ProductCategory> = {
  "lounge-chair": "chair",
  "steel-lounge-chair": "chair",
  "sphere-bench": "bench",
  "tiled-bench": "bench",
  "folded-pouf": "pouf",
  "sphere-ottoman": "pouf",
  "tiled-pouf": "pouf",
  "fringes-pouf": "pouf",
  commode: "storage",
};

export function categoryFor(slug: string): ProductCategory {
  if (bySlug[slug]) return bySlug[slug];
  if (slug.includes("chair")) return "chair";
  if (slug.includes("bench")) return "bench";
  if (slug.includes("pouf") || slug.includes("ottoman")) return "pouf";
  if (slug.includes("commode") || slug.includes("cabinet")) return "storage";
  return "table";
}
