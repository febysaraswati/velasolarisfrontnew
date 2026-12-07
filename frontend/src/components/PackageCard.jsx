import { Link } from "react-router-dom";
import { Zap, ShieldCheck, Star, Sun } from "lucide-react";
import { formatRupiah } from "../utils/formatters";
import { toProductSlug } from "../utils/productSlug";
import ProductImage from "./ProductImage";
import CartIconButton from "./CartIconButton";

export default function PackageCard({ pkg, reviews = [], onAddToCart }) {
  const productReviews = reviews.filter(
    (rev) => Number(rev.product_id) === Number(pkg.id)
  );
  const reviewCount = productReviews.length;
  const avgRating =
    reviewCount > 0
      ? (
          productReviews.reduce((sum, rev) => sum + Number(rev.rating || 0), 0) /
          reviewCount
        ).toFixed(1)
      : null;

  const detailUrl = `/packages/${toProductSlug(pkg)}`;
  const stockCount = Number(pkg.stock || 0);
  const isOutOfStock = stockCount <= 0;
  const capacityLabel = pkg.capacity_wp
    ? `${Number(pkg.capacity_wp).toLocaleString("id-ID")} Wp`
    : "-";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5">
      <Link
        to={detailUrl}
        className="relative block aspect-16/10 w-full overflow-hidden border-b border-slate-100 bg-slate-100"
      >
        <ProductImage
          product={pkg}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-slate-950/35 to-transparent" />
        <span className="absolute left-3 top-3 rounded-md bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
          {capacityLabel} • {pkg.system_type}
        </span>
        {isOutOfStock && (
          <span className="absolute right-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
            Stok Kosong
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link to={detailUrl} className="block">
            <h3 className="text-[18px] font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-amber-700">
              {pkg.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            {avgRating ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 ring-1 ring-amber-200/80">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {avgRating}
                </span>
                <span className="text-slate-500">({reviewCount} ulasan)</span>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Star className="h-3.5 w-3.5 text-slate-300" />
                Belum ada rating
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                isOutOfStock ? "text-rose-600" : "text-emerald-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOutOfStock ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />
              {isOutOfStock ? "Habis" : `Stok ${stockCount}`}
            </span>
          </div>

          <ul className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs text-slate-700">
            <li className="flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="truncate font-medium">{pkg.specs.panels}</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate font-medium">{pkg.specs.battery}</span>
            </li>
            {pkg.specs?.daily_est && pkg.specs.daily_est !== "-" && (
              <li className="flex items-center gap-2 border-t border-slate-200/70 pt-2 text-slate-600">
                <Sun className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>Produksi:</span>
                <span className="font-semibold text-slate-800">
                  {pkg.specs.daily_est}
                </span>
              </li>
            )}
          </ul>
        </div>

        <div className="mt-5 pt-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Harga Paket
          </p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatRupiah(pkg.price)}
          </p>

          <div className="mt-3.5 flex items-center gap-2">
            <Link
              to={detailUrl}
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
            >
              Detail
            </Link>
            <CartIconButton
              disabled={isOutOfStock}
              onAdd={() => onAddToCart(pkg, 1)}
              title={isOutOfStock ? "Stok habis" : `Masukkan ${pkg.name} ke keranjang`}
            />
          </div>
        </div>
      </div>
    </article>
  );
}