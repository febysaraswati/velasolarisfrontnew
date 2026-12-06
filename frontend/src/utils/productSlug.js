export function toProductSlug(product) {
  if (!product) return "";
  const baseName = product.slug || product.name || "paket-plts";
  const slugified = String(baseName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return product.id ? `${slugified}-${product.id}` : slugified;
}

export function findProductByParam(products = [], param = "") {
  if (!param) return null;
  const clean = String(param).toLowerCase().trim();

  // 1. Cocokkan persis berdasarkan ID atau slug lengkap
  const exactMatch =
    products.find((p) => String(p.id) === clean) ||
    products.find((p) => toProductSlug(p) === clean) ||
    products.find((p) => String(p.slug || "").toLowerCase() === clean);

  if (exactMatch) return exactMatch;

  // 2. Fallback: ambil angka ID di ujung slug (misal "...-12")
  const trailingIdMatch = clean.match(/-(\d+)$/);
  if (trailingIdMatch) {
    return products.find((p) => String(p.id) === trailingIdMatch[1]) || null;
  }

  return null;
}