import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Minus,
  Plus,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { useAuth, useCatalog, useCartOrder } from "../../context/StoreContext";
import {
  calculatePackageBuild,
  resolvePackageSpecMeta,
} from "../../data/componentCatalog";
import { formatRupiah } from "../../utils/formatters";
import { findProductByParam, toProductSlug } from "../../utils/productSlug";
import { getProductImage } from "../../utils/productImage";
import { useDynamicSeo } from "../../hooks/useDynamicSeo";
import ProductImage from "../../components/ProductImage";
import ComponentConfigurator from "../../components/ComponentConfigurator";
import CartIconButton from "../../components/CartIconButton";

export default function PackageDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { products, reviews, fetchProductReviews, addReview } = useCatalog();
  const {
    addToCart,
    addCustomToCart,
    startDirectCheckout,
    setCheckoutMode,
  } = useCartOrder();

  const pkg = useMemo(
    () => findProductByParam(products, slug),
    [products, slug]
  );

  // Rapikan address bar jika dibuka lewat ID angka lama (misal /packages/2 -> /packages/velasolaris-home-3900-wp-2)
  useEffect(() => {
    if (!pkg || !slug) return;
    const canonicalSlug = toProductSlug(pkg);
    if (slug !== canonicalSlug) {
      navigate(`/packages/${canonicalSlug}`, { replace: true });
    }
  }, [pkg, slug, navigate]);

  useEffect(() => {
    if (!pkg?.id) return;
    fetchProductReviews(pkg.id).catch(() => {});
  }, [pkg?.id, fetchProductReviews]);

  const pkgReviews = useMemo(() => {
    if (!pkg) return [];
    return reviews.filter((rev) => Number(rev.product_id) === Number(pkg.id));
  }, [reviews, pkg]);

  const reviewStats = useMemo(() => {
    if (pkgReviews.length === 0) return null;
    const total = pkgReviews.reduce(
      (sum, rev) => sum + Number(rev.rating || 0),
      0
    );
    return {
      ratingValue: (total / pkgReviews.length).toFixed(1),
      reviewCount: pkgReviews.length,
    };
  }, [pkgReviews]);

  const seoConfig = useMemo(() => {
    if (!pkg) {
      return {
        title: "Paket PLTS Tidak Ditemukan | VelaSolaris",
        description:
          "Paket Pembangkit Listrik Tenaga Surya yang dicari tidak ditemukan di katalog VelaSolaris.",
        type: "website",
        jsonLd: null,
      };
    }

    const capacityLabel = pkg.capacity_wp ? `${pkg.capacity_wp} Wp` : "";
    const systemLabel = pkg.system_type ? `Sistem ${pkg.system_type}` : "";
    const title = `${pkg.name}${capacityLabel ? ` (${capacityLabel})` : ""} | VelaSolaris`;
    const description =
      pkg.summary ||
      `Detail ${pkg.name} ${systemLabel} lengkap dengan spesifikasi panel surya, inverter, baterai, dan estimasi produksi daya harian.`;

    const resolvedImage = getProductImage(pkg);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: pkg.name,
      description,
      sku: `VS-${pkg.id}`,
      category: systemLabel || "Paket PLTS",
      ...(resolvedImage ? { image: resolvedImage } : {}),
      brand: {
        "@type": "Brand",
        name: "VelaSolaris",
      },
      offers: {
        "@type": "Offer",
        url: window.location.href,
        priceCurrency: "IDR",
        price: Number(pkg.price || 0),
        availability:
          Number(pkg.stock || 0) > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
      },
      ...(reviewStats
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: reviewStats.ratingValue,
              reviewCount: reviewStats.reviewCount,
            },
          }
        : {}),
    };

    return {
      title,
      description,
      image: resolvedImage || undefined,
      type: "product",
      jsonLd,
    };
  }, [pkg, reviewStats]);

  useDynamicSeo(seoConfig);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [qty, setQty] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [selectionByProduct, setSelectionByProduct] = useState({});
  const [cartFeedback, setCartFeedback] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  if (!pkg) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold text-slate-800">
          Paket PLTS tidak ditemukan.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold text-amber-600 hover:underline"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setReviewError("Silakan Masuk terlebih dahulu untuk mengirim ulasan.");
      return;
    }
    if (!comment.trim()) return;
    try {
      await addReview({ productId: pkg.id, rating, comment: comment.trim() });
      setRating(5);
      setComment("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      setReviewError(err.message);
    }
  };

  const isOutOfStock = Number(pkg.stock || 0) <= 0;
  const defaultMeta = resolvePackageSpecMeta(pkg);
  const activeSelection = selectionByProduct[pkg.id] ?? defaultMeta.baseCounts;
  const customBuild = calculatePackageBuild(pkg, activeSelection);

  const setActiveSelection = (nextSelection) => {
    setSelectionByProduct((prev) => ({
      ...prev,
      [pkg.id]: nextSelection,
    }));
  };

  const showCartFeedback = (message) => {
    setCartFeedback(message);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setCartFeedback("");
    }, 3200);
  };

  const resetSelection = () => {
    setSelectionByProduct((prev) => {
      const next = { ...prev };
      delete next[pkg.id];
      return next;
    });
  };

  const maxOrderQty = customBuild.isCustomized
    ? 20
    : Math.max(1, Number(pkg.stock || 0));
  const safeOrderQty = Math.min(maxOrderQty, Math.max(1, Number(qty) || 1));

  const handleAddToCartAction = async () => {
    if (addingToCart) return;
    if (customBuild.isCustomized) {
      if (customBuild.totalItems === 0) return false;
      const ok = addCustomToCart(pkg, customBuild, safeOrderQty);
      if (ok) {
        showCartFeedback(
          customBuild.purchaseType === "component"
            ? "Komponen masuk ke keranjang."
            : "Paket custom masuk ke keranjang."
        );
      }
      return ok;
    }

    if (isOutOfStock) return false;
    setAddingToCart(true);
    try {
      const ok = await addToCart(pkg, safeOrderQty);
      if (ok) {
        showCartFeedback(`${safeOrderQty}× ${pkg.name} masuk ke keranjang.`);
      }
      return ok;
    } finally {
      setAddingToCart(false);
    }
  };

  const handleDirectCheckout = () => {
    if (customBuild.isCustomized) {
      if (customBuild.totalItems === 0) return;
    } else if (isOutOfStock) {
      return;
    }
    startDirectCheckout(pkg, customBuild, safeOrderQty);
    navigate("/cart");
  };

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Katalog
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-16/10 w-full overflow-hidden bg-slate-100">
              <ProductImage
                product={pkg}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              <span>Ilustrasi instalasi • {pkg.name}</span>
              <span className="font-medium text-slate-700 tabular-nums">
                {customBuild.totalWp.toLocaleString("id-ID")} Wp •{" "}
                {customBuild.purchaseType === "component"
                  ? "Komponen Satuan"
                  : pkg.system_type}
              </span>
            </div>
          </div>

          <ComponentConfigurator
            mode="detail"
            products={products}
            selectedProductId={pkg.id}
            selection={activeSelection}
            onChange={setActiveSelection}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Spesifikasi Teknis{" "}
                {customBuild.isCustomized ? "(Hasil Custom)" : "Paket"}
              </h2>
              {customBuild.isCustomized && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  Diubah
                </span>
              )}
            </div>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">Panel Surya</dt>
                <dd className="text-right font-medium text-slate-900">
                  {customBuild.counts.solar_panel > 0
                    ? `${customBuild.counts.solar_panel}x ${
                        pkg.specifications?.panel || "Monocrystalline Tier 1 650W"
                      }`
                    : "Tidak dipilih"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">Inverter</dt>
                <dd className="text-right font-medium text-slate-900">
                  {customBuild.counts.inverter > 0
                    ? `${customBuild.counts.inverter}x ${customBuild.chosenInverterTier.name}`
                    : "Tidak dipilih"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">Penyimpanan Baterai</dt>
                <dd className="text-right font-medium text-slate-900">
                  {customBuild.counts.battery > 0
                    ? `${customBuild.counts.battery}x ${customBuild.chosenBatteryTier.spec}`
                    : "Tanpa baterai"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">Estimasi Produksi</dt>
                <dd className="text-right font-medium text-emerald-700 tabular-nums">
                  {customBuild.totalWp > 0
                    ? `± ${customBuild.estimatedDailyKwh} kWh / hari`
                    : "-"}
                </dd>
              </div>
              {customBuild.estimatedMonthlySavings > 0 ? (
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">Estimasi Hemat / Bulan</dt>
                  <dd className="text-right font-medium text-slate-900 tabular-nums">
                    ± {formatRupiah(customBuild.estimatedMonthlySavings)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>

        <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 tabular-nums">
              {customBuild.totalWp.toLocaleString("id-ID")} Wp • {pkg.system_type}
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {customBuild.purchaseType === "component"
                ? "Komponen Satuan"
                : customBuild.isCustomized
                ? "Paket Custom"
                : pkg.badge}
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
              {pkg.name}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-xs">
              {reviewStats ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 ring-1 ring-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {reviewStats.ratingValue}
                  </span>
                  <span className="text-slate-500">
                    ({reviewStats.reviewCount} ulasan pelanggan)
                  </span>
                </>
              ) : (
                <span className="text-slate-400">Belum ada ulasan</span>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {pkg.summary}
          </p>

          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {customBuild.purchaseType === "component"
                  ? "Total Komponen Satuan"
                  : customBuild.isCustomized
                  ? "Harga Rakitan Custom"
                  : "Harga Paket Lengkap"}
              </p>
              {customBuild.isCustomized && (
                <button
                  type="button"
                  onClick={resetSelection}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset standar
                </button>
              )}
            </div>

            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(customBuild.totalPrice)}
            </p>

            {customBuild.isCustomized ? (
              <div className="space-y-1 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600">
                {customBuild.breakdown
                  .filter((item) => item.qty > 0)
                  .map((item) => (
                    <div
                      key={item.key}
                      className="flex justify-between gap-2 tabular-nums"
                    >
                      <span>
                        {item.qty}× {item.name}
                      </span>
                      <span className="font-medium text-slate-800">
                        {customBuild.purchaseType === "component"
                          ? formatRupiah(item.subtotal)
                          : item.deltaQty === 0 && item.deltaPrice === 0
                          ? "Termasuk"
                          : `${item.deltaPrice > 0 ? "+" : "-"} ${formatRupiah(
                              Math.abs(item.deltaPrice)
                            )}`}
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <p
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
                  ? "Stok paket siap pasang habis (tetap bisa rakit custom)"
                  : `Stok tersedia: ${pkg.stock} unit`}
              </p>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-11 shrink-0 items-center rounded-xl border border-slate-300 bg-white">
                <button
                  type="button"
                  disabled={
                    (!customBuild.isCustomized && isOutOfStock) ||
                    safeOrderQty <= 1
                  }
                  onClick={() => setQty(Math.max(1, safeOrderQty - 1))}
                  className="p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxOrderQty}
                  disabled={!customBuild.isCustomized && isOutOfStock}
                  value={safeOrderQty}
                  onChange={(e) =>
                    setQty(
                      Math.max(
                        1,
                        Math.min(maxOrderQty, Number(e.target.value) || 1)
                      )
                    )
                  }
                  className="w-11 border-x border-slate-200 py-2 text-center text-sm font-semibold text-slate-900 tabular-nums focus:outline-none disabled:bg-slate-50"
                />
                <button
                  type="button"
                  disabled={
                    (!customBuild.isCustomized && isOutOfStock) ||
                    safeOrderQty >= maxOrderQty
                  }
                  onClick={() =>
                    setQty(Math.min(maxOrderQty, safeOrderQty + 1))
                  }
                  className="p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <CartIconButton
                size="lg"
                loading={addingToCart}
                disabled={
                  customBuild.isCustomized
                    ? customBuild.totalItems === 0
                    : isOutOfStock
                }
                onAdd={handleAddToCartAction}
                title={
                  !customBuild.isCustomized && isOutOfStock
                    ? "Stok habis"
                    : "Masukkan ke keranjang"
                }
              />

              <button
                type="button"
                disabled={
                  customBuild.isCustomized
                    ? customBuild.totalItems === 0
                    : isOutOfStock
                }
                onClick={handleDirectCheckout}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-amber-500 px-5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!customBuild.isCustomized && isOutOfStock
                  ? "Stok Habis"
                  : "Checkout"}
              </button>
            </div>

            {customBuild.isCustomized && (
              <button
                type="button"
                onClick={resetSelection}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset ke Paket Standar</span>
              </button>
            )}

            {cartFeedback && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{cartFeedback}</span>
                </span>
                <Link
                  to="/cart"
                  onClick={() => setCheckoutMode("cart")}
                  className="shrink-0 font-semibold text-emerald-900 underline"
                >
                  Lihat Keranjang
                </Link>
              </div>
            )}
          </div>

          <p className="border-t border-slate-100 pt-4 text-xs text-slate-500">
            Butuh penyesuaian kapasitas untuk lokasi Anda?{" "}
            <Link
              to="/consultation"
              className="font-semibold text-amber-700 hover:underline"
            >
              Konsultasi gratis
            </Link>
          </p>
        </aside>
      </div>

      {/* Bagian Ulasan / Reviews */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Tulis Ulasan Paket
          </h2>
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
            {currentUser ? (
              <p className="text-xs text-slate-500">
                Mengulas sebagai{" "}
                <strong className="text-slate-800">{currentUser.name}</strong>
              </p>
            ) : (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Masuk dengan akun yang telah menyelesaikan pembelian untuk menulis ulasan.
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Rating (1–5)
              </label>
              <div
                className="mt-1.5 flex items-center gap-1"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((num) => {
                  const active = num <= (hoverRating || rating);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      onMouseEnter={() => setHoverRating(num)}
                      className="rounded-md p-1 transition hover:scale-110"
                      aria-label={`Beri ${num} bintang`}
                    >
                      <Star
                        className={`h-6 w-6 transition ${
                          active
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-medium text-slate-500">
                  {hoverRating || rating} / 5 Bintang
                </span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Komentar
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan pengalaman atau pertanyaanmu soal paket ini..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
            >
              Kirim Ulasan
            </button>
            {reviewError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {reviewError}
              </p>
            )}
            {submitted && (
              <p className="text-xs font-medium text-emerald-700">
                Ulasan tersimpan!
              </p>
            )}
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Ulasan Pelanggan ({pkgReviews.length})
          </h2>
          <div className="mt-4 space-y-3">
            {pkgReviews.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada ulasan untuk paket ini.
              </p>
            ) : (
              pkgReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {rev.author}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <Star
                          key={num}
                          className={`h-3.5 w-3.5 ${
                            num <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700">{rev.comment}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {rev.created_at}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}