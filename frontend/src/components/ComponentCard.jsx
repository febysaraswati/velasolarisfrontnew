import { Link } from "react-router-dom";
import { formatRupiah } from "../utils/formatters";
import ComponentIllustration from "./ComponentIllustration";

export default function ComponentCard({ component }) {
  const detailUrl = `/components/${component.slug}`;
  const prices = component.variants.map((v) => v.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const isOutOfStock = Number(component.stock || 0) <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-slate-900/5">
      <Link
        to={detailUrl}
        className="relative flex aspect-16/10 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-slate-50/90 p-5"
      >
        <ComponentIllustration
          component={component}
          className="h-32 w-32 transition-transform duration-300 ease-out group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
          {component.category}
        </span>
        <span className="absolute right-3 top-3 rounded-md border border-slate-200 bg-white/95 px-2 py-0.5 text-[11px] font-medium text-slate-700">
          {component.variants.length} varian
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-semibold text-amber-700">
            Sub-kategori: {component.subCategory}
          </p>
          <Link to={detailUrl} className="mt-1 block">
            <h3 className="line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-amber-700">
              {component.name}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {component.summary}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {component.variants.slice(0, 3).map((variant) => (
              <span
                key={variant.key}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {variant.label}
              </span>
            ))}
            {component.variants.length > 3 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                +{component.variants.length - 3} lagi
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-3.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                {minPrice === maxPrice ? "Harga Satuan" : "Mulai dari"}
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                {formatRupiah(minPrice)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                isOutOfStock ? "text-rose-600" : "text-emerald-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOutOfStock ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />
              {isOutOfStock
                ? "Habis"
                : `Stok ${component.stock} ${component.unitLabel}`}
            </span>
          </div>

          <Link
            to={detailUrl}
            className="mt-3.5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
          >
            Lihat Produk
          </Link>
        </div>
      </div>
    </article>
  );
}
