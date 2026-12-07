import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Minus,
  Plus,
  SlidersHorizontal,
  RotateCcw,
  AlertTriangle,
  Info,
  Package,
  Boxes,
  CheckCircle2,
} from "lucide-react";
import { calculatePackageBuild } from "../data/componentCatalog";
import { formatRupiah } from "../utils/formatters";
import CartIconButton from "./CartIconButton";

export default function ComponentConfigurator({
  products = [],
  selectedProductId,
  onSelectProduct,
  selection,
  onChange,
  mode = "home", // "home" | "satuan" | "checkout" | "detail"
  onProceedCheckout,
  onAddToCart,
  cartFeedback = "",
  onOpenCart,
}) {
  const [activeKey, setActiveKey] = useState("solar_panel");

  const isSatuanOnly = mode === "satuan";

  const baseProduct = isSatuanOnly
    ? null
    : products.find((p) => Number(p.id) === Number(selectedProductId)) ||
      products[0] ||
      null;

  const effectiveSelection = isSatuanOnly
    ? { ...selection, purchase_type: "component" }
    : selection;

  const build = calculatePackageBuild(baseProduct, effectiveSelection);

  const activeIndex = Math.max(
    0,
    build.breakdown.findIndex((c) => c.key === activeKey)
  );

  const handlePurchaseTypeSwitch = (nextType) => {
    if (nextType === "package") {
      onChange({
        ...build.counts,
        solar_panel: Math.max(1, build.counts.solar_panel || build.baseCounts.solar_panel),
        inverter: Math.max(1, build.counts.inverter || build.baseCounts.inverter),
        purchase_type: "package",
      });
    } else {
      onChange({
        ...build.counts,
        purchase_type: "component",
      });
    }
  };

  const updateQty = (key, nextVal, min = 0, max = 30) => {
    const clamped = Math.max(min, Math.min(max, Number(nextVal) || 0));
    setActiveKey(key);
    const nextCounts = {
      ...build.counts,
      [key]: clamped,
    };
    const isMissingCore =
      nextCounts.solar_panel === 0 || nextCounts.inverter === 0;
    onChange({
      ...nextCounts,
      purchase_type: isSatuanOnly || isMissingCore ? "component" : build.requestedType,
    });
  };

  const updateTier = (tierField, tierKey) => {
    onChange({
      ...build.counts,
      [tierField]: tierKey,
    });
  };

  const buySingleComponentOnly = (targetKey) => {
    setActiveKey(targetKey);
    onChange({
      ...build.counts,
      solar_panel: targetKey === "solar_panel" ? 1 : 0,
      inverter: targetKey === "inverter" ? 1 : 0,
      battery: targetKey === "battery" ? 1 : 0,
      purchase_type: "component",
    });
  };

  const resetToPackage = () => {
    if (isSatuanOnly) {
      onChange({
        purchase_type: "component",
        solar_panel: 1,
        inverter: 0,
        battery: 0,
        inverter_tier: "6300",
        battery_tier: "100ah",
      });
      return;
    }
    if (baseProduct && onSelectProduct && mode !== "detail") {
      onSelectProduct(baseProduct);
    } else {
      onChange(build.baseCounts);
    }
  };

  const renderStatusPill = (comp) => {
    if (build.purchaseType === "component") {
      if (comp.qty === 0) {
        return (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-400">
            Tidak dipilih
          </span>
        );
      }
      return (
        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/80 tabular-nums">
          {formatRupiah(comp.subtotal)}
        </span>
      );
    }

    if (comp.deltaQty === 0 && comp.deltaPrice === 0) {
      return (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Standar paket
        </span>
      );
    }

    const sign = comp.deltaPrice > 0 ? "+" : "-";
    const colorClass =
      comp.deltaPrice > 0
        ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
        : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80";

    return (
      <span
        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums ${colorClass}`}
      >
        {sign} {formatRupiah(Math.abs(comp.deltaPrice))}
      </span>
    );
  };

  const isRowLayout = mode === "checkout" || mode === "detail";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              {mode === "detail"
                ? "Kustomisasi Komponen & Pembelian Satuan"
                : isSatuanOnly
                ? "Komponen Satuan PLTS"
                : "Komponen & Harga Paket PLTS"}
            </span>
          </div>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {mode === "checkout"
              ? "1. Pilih Paket & Atur Komponen"
              : mode === "detail"
              ? "Sesuaikan Komponen Sesuai Kebutuhan"
              : isSatuanOnly
              ? "Beli Komponen PLTS Secara Satuan"
              : "Pilih Paket Harga atau Beli Komponen Satuan"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isSatuanOnly
              ? "Pilih komponen yang Anda butuhkan mulai dari 1 unit saja. Untuk paket lengkap, silakan pilih paket produk di atas."
              : "Pilih paket lengkap atau beralih ke mode satuan untuk membeli mulai dari 1 komponen saja."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isSatuanOnly && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => handlePurchaseTypeSwitch("package")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                  build.purchaseType === "package"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                <span>Paket Lengkap</span>
              </button>
              <button
                type="button"
                onClick={() => handlePurchaseTypeSwitch("component")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                  build.purchaseType === "component"
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Boxes className="h-3.5 w-3.5" />
                <span>Satuan</span>
              </button>
            </div>
          )}

          {(build.isCustomized && !isSatuanOnly) ||
          (isSatuanOnly &&
            (build.counts.solar_panel !== 1 ||
              build.counts.inverter !== 0 ||
              build.counts.battery !== 0)) ? (
            <button
              type="button"
              onClick={resetToPackage}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              title={
                isSatuanOnly
                  ? "Kembalikan pilihan komponen satuan"
                  : "Kembalikan ke spesifikasi standar paket"
              }
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Pilihan Paket Harga (Hanya di Home lama & Checkout saat mode Paket Lengkap) */}
      {!isSatuanOnly &&
        mode !== "detail" &&
        products.length > 0 &&
        build.purchaseType === "package" && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-700">
              Pilih Paket Harga
            </p>
            <span className="text-[11px] font-medium text-slate-500">
              {baseProduct?.name}
              {build.isCustomized ? " (Custom)" : " (Standar)"}
            </span>
          </div>

          <div
            className={`mt-2.5 grid gap-2.5 ${
              mode === "checkout"
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            }`}
          >
            {products.map((pkg) => {
              const isSelected = Number(baseProduct?.id) === Number(pkg.id);
              const specs = pkg.specifications || {};
              const panelCount = Number(specs.jumlah_panel) || 0;
              const batLabel =
                String(specs.baterai || "").match(/\d+Ah/i)?.[0] || "";

              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onSelectProduct?.(pkg)}
                  className={`flex flex-col justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                    isSelected
                      ? "border-amber-500 bg-amber-50/75 ring-1 ring-amber-500/30"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {pkg.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {panelCount} panel{batLabel ? ` • ${batLabel}` : ""}
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-amber-700 tabular-nums">
                    {formatRupiah(pkg.price)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Daftar Komponen */}
      {isRowLayout ? (
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-700">
              {build.purchaseType === "component"
                ? "Pilih Komponen Satuan (bisa beli hanya 1 item)"
                : `Atur Jumlah & Varian Komponen (${baseProduct?.name || "Paket"})`}
            </p>
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {build.totalWp.toLocaleString("id-ID")} Wp • {build.totalKwh} kWh
            </span>
          </div>

          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {build.breakdown.map((comp) => (
              <div
                key={comp.key}
                className="flex flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-2">
                    <img
                      src={comp.image}
                      alt={comp.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900">
                      {comp.name}
                    </h3>
                    <p className="text-xs text-slate-500">{comp.subtitle}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700 tabular-nums">
                        {formatRupiah(comp.price)} / {comp.unitLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => buySingleComponentOnly(comp.key)}
                        className="text-[11px] font-semibold text-amber-700 hover:underline"
                      >
                        Beli 1 ini saja
                      </button>
                    </div>

                    {comp.tiers && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {comp.tiers.map((tier) => {
                          const activeTier = comp.tierKey === tier.key;
                          return (
                            <button
                              key={tier.key}
                              type="button"
                              onClick={() => updateTier(comp.tierField, tier.key)}
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                                activeTier
                                  ? "border-amber-500 bg-amber-50 font-semibold text-amber-800"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                              }`}
                            >
                              {tier.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  {renderStatusPill(comp)}

                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      disabled={comp.qty <= comp.min}
                      onClick={() =>
                        updateQty(comp.key, comp.qty - 1, comp.min, comp.max)
                      }
                      className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Kurangi ${comp.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-bold text-slate-900 tabular-nums">
                      {comp.qty}
                    </span>
                    <button
                      type="button"
                      disabled={comp.qty >= comp.max}
                      onClick={() =>
                        updateQty(comp.key, comp.qty + 1, comp.min, comp.max)
                      }
                      className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Tambah ${comp.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:pb-0">
            {build.breakdown.map((comp) => {
              const isActive = isSatuanOnly ? comp.qty > 0 : activeKey === comp.key;
              const isOnlyThis =
                isSatuanOnly && comp.qty === 1 && build.totalItems === 1;

              return (
                <div
                  key={comp.key}
                  onClick={() => setActiveKey(comp.key)}
                  className={`group flex min-w-[240px] snap-start flex-col justify-between rounded-2xl border p-4 transition sm:min-w-0 ${
                    isActive
                      ? "border-amber-400 bg-amber-50/25 ring-2 ring-amber-500/15"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <img
                        src={comp.image}
                        alt={comp.name}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        className={`absolute right-2.5 top-2.5 rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 tabular-nums ${
                          isSatuanOnly && comp.qty > 0
                            ? "bg-slate-900 text-white ring-slate-900"
                            : "bg-white/95 text-slate-800 ring-slate-200/80"
                        }`}
                      >
                        ×{comp.qty}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold leading-snug text-slate-900">
                        {comp.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {comp.subtitle}
                    </p>

                    {comp.tiers && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {comp.tiers.map((tier) => {
                          const activeTier = comp.tierKey === tier.key;
                          return (
                            <button
                              key={tier.key}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateTier(comp.tierField, tier.key);
                              }}
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition ${
                                activeTier
                                  ? "border-amber-500 bg-amber-50 font-semibold text-amber-800"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                              }`}
                            >
                              {tier.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Satuan / {comp.unitLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-900 tabular-nums">
                        {formatRupiah(comp.price)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                        <button
                          type="button"
                          disabled={comp.qty <= comp.min}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQty(
                              comp.key,
                              comp.qty - 1,
                              comp.min,
                              comp.max
                            );
                          }}
                          className="p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Kurangi ${comp.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-900 tabular-nums">
                          {comp.qty}
                        </span>
                        <button
                          type="button"
                          disabled={comp.qty >= comp.max}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQty(
                              comp.key,
                              comp.qty + 1,
                              comp.min,
                              comp.max
                            );
                          }}
                          className="p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Tambah ${comp.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {renderStatusPill(comp)}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        buySingleComponentOnly(comp.key);
                      }}
                      className={`w-full rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                        isOnlyThis
                          ? "border-amber-400 bg-amber-50 text-amber-800"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800"
                      }`}
                    >
                      {isOnlyThis
                        ? `Terpilih (1 ${comp.name})`
                        : `Beli 1 ${comp.name} saja`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mx-auto mt-3 h-1.5 w-14 overflow-hidden rounded-full bg-slate-200"
            aria-hidden="true"
          >
            <div
              className="h-full w-6 rounded-full bg-amber-500 transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${activeIndex * 16}px)` }}
            />
          </div>
        </div>
      )}

      {/* Insight Kecocokan Sistem */}
      {(!isSatuanOnly || build.totalItems === 0) && build.insights.length > 0 && (
        <div className="mt-4 space-y-2">
          {build.insights.map((insight, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
                insight.tone === "warning"
                  ? "border border-amber-200 bg-amber-50/80 text-amber-900"
                  : "border border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              {insight.tone === "warning" ? (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              ) : (
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
              <span>{insight.text}</span>
            </div>
          ))}
        </div>
      )}

      {(mode === "home" || isSatuanOnly) && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/90 px-4 py-3.5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {build.purchaseType === "component"
                  ? `Komponen Satuan (${build.totalItems} item)`
                  : `${baseProduct?.name || "Paket PLTS"}${
                      build.isCustomized
                        ? " • Custom"
                        : " • Harga Paket"
                    }`}
              </p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <p className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {formatRupiah(build.totalPrice)}
                </p>
                {build.purchaseType === "package" &&
                  build.adjustmentTotal !== 0 && (
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      (Dasar {formatRupiah(build.basePrice)}{" "}
                      {build.adjustmentTotal > 0 ? "+" : "-"}{" "}
                      {formatRupiah(Math.abs(build.adjustmentTotal))})
                    </span>
                  )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {onAddToCart && (
                <CartIconButton
                  size="lg"
                  disabled={build.totalItems === 0}
                  onAdd={() => onAddToCart(build)}
                  title="Masukkan komponen ke keranjang"
                />
              )}
              <button
                type="button"
                disabled={build.totalItems === 0}
                onClick={() => onProceedCheckout?.(build)}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 px-6 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Checkout
              </button>
            </div>
          </div>

          {cartFeedback && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{cartFeedback}</span>
              </span>
              <Link
                to="/cart"
                onClick={onOpenCart}
                className="shrink-0 font-semibold text-emerald-900 underline"
              >
                Lihat Keranjang
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
