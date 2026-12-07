import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCatalog, useCartOrder } from "../../context/StoreContext";
import PackageCard from "../../components/PackageCard";
import ComponentConfigurator from "../../components/ComponentConfigurator";
import { useDynamicSeo } from "../../hooks/useDynamicSeo";
import { toProductSlug } from "../../utils/productSlug";
import heroBg from "../../assets/background.jpg";

const ITEMS_PER_PAGE = 3;

const INITIAL_SATUAN_SELECTION = {
  purchase_type: "component",
  solar_panel: 1,
  inverter: 0,
  battery: 0,
  inverter_tier: "6300",
  battery_tier: "100ah",
};

export default function HomePage() {
  const navigate = useNavigate();
  const { products, categories, reviews } = useCatalog();
  const {
    addToCart,
    addCustomToCart,
    startDirectCheckout,
    setCheckoutMode,
  } = useCartOrder();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [satuanSelection, setSatuanSelection] = useState(
    INITIAL_SATUAN_SELECTION
  );
  const [satuanCartFeedback, setSatuanCartFeedback] = useState("");
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const filtered = products.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" || p.category_name === selectedCategory;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.summary && p.summary.toLowerCase().includes(query)) ||
      (p.system_type && p.system_type.toLowerCase().includes(query)) ||
      String(p.capacity_wp ?? "").toLowerCase().includes(query) ||
      (p.specs?.panels && p.specs.panels.toLowerCase().includes(query)) ||
      (p.specs?.battery && p.specs.battery.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filtered.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const seoConfig = useMemo(() => {
    const isFiltered =
      selectedCategory !== "All" || searchQuery.trim() !== "";
    const title = isFiltered
      ? `${selectedCategory !== "All" ? `${selectedCategory} — ` : ""}${
          searchQuery.trim() ? `"${searchQuery.trim()}" — ` : ""
        }Katalog PLTS | VelaSolaris`
      : "VelaSolaris — Katalog Paket PLTS Off-Grid & Hybrid";

    const description =
      "Pilih paket Pembangkit Listrik Tenaga Surya (PLTS) Off-Grid dan Hybrid dari 2600 Wp hingga 7800 Wp untuk rumah tinggal, villa, dan operasional usaha.";

    const catalogJsonLd = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Katalog Paket PLTS VelaSolaris",
      numberOfItems: filtered.length,
      itemListElement: filtered.slice(0, 10).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${window.location.origin}/packages/${toProductSlug(item)}`,
        name: item.name,
      })),
    };

    return {
      title,
      description,
      type: "website",
      jsonLd: catalogJsonLd,
    };
  }, [selectedCategory, searchQuery, filtered]);

  useDynamicSeo(seoConfig);

  const goToPage = (page) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-slate-950 px-6 py-8 text-white shadow-md shadow-slate-900/10 sm:px-9 sm:py-10">
        {/* Foto Background */}
        <img
          src={heroBg}
          alt="Teknisi PLTS VelaSolaris"
          className="absolute inset-0 h-full w-full object-cover object-[center_37%]"
        />

        {/* Scrim halus dari kiri agar foto sisi kanan tetap cerah */}
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/55 to-transparent" />

        {/* Konten Teks */}
        <div className="relative z-10 max-w-xl space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            VelaSolaris • Smart Energy Architect
          </p>

          <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
            Paket PLTS{" "}
            <span className="text-amber-400">Off-Grid &amp; Hybrid</span>{" "}
            2.600 – 7.800 Wp
          </h1>

          <p className="max-w-md text-xs leading-relaxed text-slate-200 sm:text-sm">
            Pilih kapasitas sistem tenaga surya siap pasang untuk rumah, villa,
            hingga area operasional Anda.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/consultation"
              className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.98] sm:text-sm"
            >
              Konsultasi Kebutuhan Daya
            </Link>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("katalog-paket")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="text-xs font-semibold text-white/90 underline-offset-4 transition hover:text-amber-300 hover:underline sm:text-sm"
            >
              Lihat Paket
            </button>
          </div>
        </div>
      </section>

      <div id="katalog-paket" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Katalog Paket PLTS</h2>
          <div className="flex flex-wrap gap-2">
            {["All", ...categories.map((c) => c.name)].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${selectedCategory === cat
                  ? "bg-amber-500 text-slate-950"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
              >
                {cat === "All" ? `Semua Paket (${products.length})` : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Kolom Pencarian */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama paket, kapasitas (cth: 3900), tipe (Hybrid/Off-Grid), panel, atau baterai..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              title="Hapus pencarian"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Paket PLTS tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Tidak ada paket yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reset Filter & Pencarian
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Menampilkan {startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} dari{" "}
              {filtered.length} paket
            </span>
            <span>
              Halaman {safePage} dari {totalPages}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedProducts.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                reviews={reviews}
                onAddToCart={addToCart}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${safePage === page
                      ? "bg-amber-500 text-slate-950"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      <ComponentConfigurator
        mode="satuan"
        products={products}
        selection={satuanSelection}
        onChange={setSatuanSelection}
        cartFeedback={satuanCartFeedback}
        onOpenCart={() => setCheckoutMode("cart")}
        onAddToCart={(build) => {
          if (!build || build.totalItems <= 0) return false;
          const ok = addCustomToCart(null, build, 1);
          if (ok) {
            setSatuanCartFeedback(
              `Komponen (${build.totalItems} item) masuk ke keranjang.`
            );
            if (feedbackTimerRef.current) {
              clearTimeout(feedbackTimerRef.current);
            }
            feedbackTimerRef.current = setTimeout(() => {
              setSatuanCartFeedback("");
            }, 3200);
          }
          return ok;
        }}
        onProceedCheckout={(build) => {
          if (!build || build.totalItems <= 0) return;
          startDirectCheckout(null, build, 1);
          navigate("/cart");
        }}
      />
    </div>
  );
}