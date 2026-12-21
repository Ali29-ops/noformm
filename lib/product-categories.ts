export const categoryIds = ["sofa", "bed", "chair", "table", "bench", "pouf", "storage"] as const;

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

/** True when `word` appears in the slug as a whole word ("luna-bed", not "bedside-table"). */
function hasWord(slug: string, ...words: string[]) {
  const parts = slug.split("-");
  return words.some((word) => parts.includes(word));
}

/**
 * Category from the product's slug (its web address name), so a product named
 * "Luna Sofa" or "Arc Bed" lands in the right filter without extra setup.
 */
export function categoryFor(slug: string): ProductCategory {
  if (bySlug[slug]) return bySlug[slug];
  if (hasWord(slug, "sofa", "sofas", "couch", "loveseat", "sectional", "daybed")) return "sofa";
  if (hasWord(slug, "bed", "beds", "headboard")) return "bed";
  if (slug.includes("chair")) return "chair";
  if (slug.includes("bench")) return "bench";
  if (slug.includes("pouf") || slug.includes("ottoman")) return "pouf";
  if (slug.includes("commode") || slug.includes("cabinet")) return "storage";
  return "table";
}
