import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingCart,
  ArrowLeft,
  ShieldCheck,
  SlidersHorizontal,
  MapPin,
  CreditCard,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { useAuth, useCatalog, useCartOrder } from "../../context/StoreContext";
import { calculatePackageBuild } from "../../data/componentCatalog";
import { formatRupiah } from "../../utils/formatters";
import ProductImage from "../../components/ProductImage";
import ComponentConfigurator from "../../components/ComponentConfigurator";

const PAYMENT_METHODS = [
  {
    value: "transfer_manual",
    label: "Transfer Bank Manual",
    desc: "BCA / Mandiri • Verifikasi tim admin",
  },
  {
    value: "virtual_account",
    label: "Virtual Account",
    desc: "Konfirmasi otomatis 24 jam",
  },
  {
    value: "qris",
    label: "QRIS",
    desc: "Scan via e-wallet atau mobile banking",
  },
];

function QtyStepper({ qty, max, onChange }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
      <button
        type="button"
        onClick={() => onChange(qty - 1)}
        className="p-2 text-slate-600 transition hover:bg-slate-50"
        aria-label="Kurangi jumlah"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-xs font-semibold text-slate-900 tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
        className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Tambah jumlah"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function CartCheckoutPage() {
  const { currentUser } = useAuth();
  const { products } = useCatalog();
  const {
    cart,
    customCartItems,
    directCheckoutItem,
    setDirectCheckoutItem,
    cartCount,
    updateCartQty,
    addCustomToCart,
    updateCustomCartQty,
    removeCustomCartItem,
    updateDirectCheckoutItem,
    clearDirectCheckout,
    createOrder,
    selectedBaseProductId,
    selectBasePackage,
    customComponents,
    setCustomComponents,
    checkoutMode,
    setCheckoutMode,
  } = useCartOrder();
  const navigate = useNavigate();

  const [customerNameInput, setCustomerNameInput] = useState(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("transfer_manual");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingDirect, setEditingDirect] = useState(false);
  const [showAddCustomPanel, setShowAddCustomPanel] = useState(false);

  const customerName = customerNameInput ?? currentUser?.name ?? "";

  const isDirectMode = checkoutMode === "direct" && Boolean(directCheckoutItem);
  const hasCartItems = cart.length > 0 || customCartItems.length > 0;
  const isStandaloneCustomMode = checkoutMode === "custom" && !isDirectMode;

  const baseProduct =
    products.find((p) => Number(p.id) === Number(selectedBaseProductId)) ||
    products[0] ||
    null;

  const customBuild = calculatePackageBuild(baseProduct, customComponents);

  const cartStandardTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const cartCustomTotal = customCartItems.reduce(
    (sum, item) => sum + item.unit_price * item.qty,
    0
  );
  const directTotal = directCheckoutItem
    ? directCheckoutItem.unit_price * directCheckoutItem.qty
    : 0;

  const activeTotalPrice = isDirectMode
    ? directTotal
    : isStandaloneCustomMode
    ? customBuild.totalPrice
    : cartStandardTotal + cartCustomTotal;

  const openDirectEditor = () => {
    if (!editingDirect && directCheckoutItem) {
      if (directCheckoutItem.base_product_id) {
        const found = products.find(
          (p) => Number(p.id) === Number(directCheckoutItem.base_product_id)
        );
        if (found) {
          selectBasePackage(found, directCheckoutItem.counts);
        } else {
          setCustomComponents(directCheckoutItem.counts);
        }
      } else {
        setCustomComponents(directCheckoutItem.counts);
      }
    }
    setEditingDirect((prev) => !prev);
  };

  const applyDirectEditor = () => {
    if (customBuild.totalItems <= 0) return;
    updateDirectCheckoutItem(
      customBuild.purchaseType === "package" ? baseProduct : null,
      customBuild
    );
    setEditingDirect(false);
  };

  const handleAppendCustomToCart = () => {
    if (customBuild.totalItems <= 0) return;
    const ok = addCustomToCart(
      customBuild.purchaseType === "package" ? baseProduct : null,
      customBuild,
      1
    );
    if (ok) {
      setShowAddCustomPanel(false);
    }
  };

  const updateDirectQty = (nextQty) => {
    if (!directCheckoutItem) return;
    const clamped = Math.min(
      directCheckoutItem.max_qty || 20,
      Math.max(1, nextQty)
    );
    setDirectCheckoutItem((prev) => (prev ? { ...prev, qty: clamped } : null));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!currentUser || !localStorage.getItem("vs_token")) {
      setError(
        "Silakan Masuk atau Daftar akun terlebih dahulu melalui tombol di pojok kanan atas untuk membuat pesanan."
      );
      return;
    }

    if (isStandaloneCustomMode && customBuild.totalItems <= 0) {
      setError("Pilih minimal 1 komponen sebelum membuat pesanan.");
      return;
    }

    if (!isDirectMode && !isStandaloneCustomMode && !hasCartItems) {
      setError("Keranjang masih kosong.");
      return;
    }

    setSubmitting(true);
    try {
      if (isDirectMode) {
        await createOrder({
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          province: province.trim(),
          postalCode: postalCode.trim(),
          paymentMethod,
          notes: notes.trim(),
          directItem: directCheckoutItem,
          directCheckout: true,
        });
      } else if (isStandaloneCustomMode) {
        await createOrder({
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          province: province.trim(),
          postalCode: postalCode.trim(),
          paymentMethod,
          notes: notes.trim(),
          baseProductId:
            customBuild.purchaseType === "package"
              ? baseProduct?.id ?? null
              : null,
          customComponents: customBuild.counts,
          directCheckout: true,
        });
      } else {
        await createOrder({
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          province: province.trim(),
          postalCode: postalCode.trim(),
          paymentMethod,
          notes: notes.trim(),
          customItems: customCartItems,
          directCheckout: false,
        });
      }
      navigate("/orders");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isDirectMode && !hasCartItems && !isStandaloneCustomMode) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <ShoppingCart className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Keranjang Masih Kosong
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pilih paket PLTS dari katalog atau atur sendiri komponen panel surya,
          inverter, dan baterai Anda.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Lihat Katalog Paket
          </Link>
          <button
            type="button"
            onClick={() => setCheckoutMode("custom")}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Atur Komponen Sendiri
          </button>
          <Link
            to="/orders"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Riwayat Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

  const canSubmit =
    !submitting &&
    (isDirectMode
      ? Boolean(directCheckoutItem)
      : isStandaloneCustomMode
      ? customBuild.totalItems > 0
      : hasCartItems);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke katalog
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {isDirectMode || isStandaloneCustomMode ? "Checkout" : "Keranjang"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {isDirectMode
              ? "Periksa produk atau komponen pilihan Anda lalu lengkapi lokasi pemasangan."
              : isStandaloneCustomMode
              ? "Atur komponen sesuai kebutuhan daya Anda sebelum pesan."
              : "Tinjau item di keranjang Anda sebelum membuat pesanan."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirectMode && cartCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckoutMode("cart")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Lihat Keranjang ({cartCount})</span>
            </button>
          )}

          {isStandaloneCustomMode && (
            <button
              type="button"
              onClick={() => setCheckoutMode("cart")}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Kembali ke Keranjang ({cartCount})
            </button>
          )}

          {!isDirectMode && !isStandaloneCustomMode && (
            <button
              type="button"
              onClick={() => setShowAddCustomPanel((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                showAddCustomPanel
                  ? "border-amber-500 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                {showAddCustomPanel
                  ? "Tutup Konfigurator"
                  : "+ Rakit / Tambah Komponen"}
              </span>
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={handleCheckout}
        className="grid items-start gap-8 lg:grid-cols-12"
      >
        {/* Kolom Kiri: Langkah 1 (Item Pesanan) & Langkah 2 (Alamat) */}
        <div className="space-y-6 lg:col-span-7">
          {isDirectMode && directCheckoutItem && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <Zap className="h-3.5 w-3.5" />
                    <span>1. Produk Dipilih</span>
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    Detail Pesanan
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openDirectEditor}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-amber-400 hover:text-amber-700"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>
                    {editingDirect ? "Tutup Ubah Komponen" : "Ubah Komponen"}
                  </span>
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <ProductImage
                        product={directCheckoutItem.product_snapshot}
                        alt={directCheckoutItem.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          directCheckoutItem.purchase_type === "component"
                            ? "bg-slate-900 text-white"
                            : directCheckoutItem.is_customized
                            ? "bg-amber-500 text-slate-950"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {directCheckoutItem.purchase_type === "component"
                          ? "Komponen Satuan"
                          : directCheckoutItem.is_customized
                          ? "Paket Custom"
                          : directCheckoutItem.category}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {directCheckoutItem.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {directCheckoutItem.subtitle}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                        {formatRupiah(directCheckoutItem.unit_price)} / unit
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-slate-400">Subtotal</p>
                      <p className="text-base font-bold text-slate-900 tabular-nums">
                        {formatRupiah(directTotal)}
                      </p>
                    </div>
                    <QtyStepper
                      qty={directCheckoutItem.qty}
                      max={directCheckoutItem.max_qty || 20}
                      onChange={updateDirectQty}
                    />
                  </div>
                </div>

                {directCheckoutItem.components?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3">
                    {directCheckoutItem.components.map((comp) => (
                      <span
                        key={comp.key}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {comp.qty}× {comp.name}
                        {comp.tierKey ? ` (${comp.tierKey.toUpperCase()})` : ""}
                      </span>
                    ))}
                  </div>
                )}

                {cartCount > 0 && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                    <span>
                      Item di keranjang Anda ({cartCount}) tetap tersimpan aman.
                    </span>
                    <button
                      type="button"
                      onClick={clearDirectCheckout}
                      className="font-semibold text-slate-700 hover:text-slate-900 hover:underline"
                    >
                      Pakai item di keranjang
                    </button>
                  </div>
                )}
              </div>

              {editingDirect && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/30 p-3">
                  <ComponentConfigurator
                    mode="checkout"
                    products={products}
                    selectedProductId={baseProduct?.id}
                    onSelectProduct={selectBasePackage}
                    selection={customComponents}
                    onChange={setCustomComponents}
                  />
                  <div className="flex flex-wrap items-center justify-end gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => setEditingDirect(false)}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={customBuild.totalItems === 0}
                      onClick={applyDirectEditor}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      Terapkan Perubahan ({formatRupiah(customBuild.totalPrice)})
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {isStandaloneCustomMode && (
            <ComponentConfigurator
              mode="checkout"
              products={products}
              selectedProductId={baseProduct?.id}
              onSelectProduct={selectBasePackage}
              selection={customComponents}
              onChange={setCustomComponents}
            />
          )}

          {!isDirectMode && !isStandaloneCustomMode && (
            <>
              {showAddCustomPanel && (
                <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/30 p-3">
                  <ComponentConfigurator
                    mode="checkout"
                    products={products}
                    selectedProductId={baseProduct?.id}
                    onSelectProduct={selectBasePackage}
                    selection={customComponents}
                    onChange={setCustomComponents}
                  />
                  <div className="flex flex-wrap items-center justify-end gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => setShowAddCustomPanel(false)}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Tutup
                    </button>
                    <button
                      type="button"
                      disabled={customBuild.totalItems === 0}
                      onClick={handleAppendCustomToCart}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      <span>
                        Tambahkan ke Keranjang ({formatRupiah(customBuild.totalPrice)})
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="border-b border-slate-100 pb-3">
                  <p className="text-xs font-semibold text-amber-700">
                    1. Daftar Pesanan di Keranjang
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    {cartCount} Item di Keranjang
                  </h2>
                </div>

                <div className="space-y-3">
                  {cart.map(({ product, qty }) => {
                    const capLabel = product.capacity_wp
                      ? `${Number(product.capacity_wp).toLocaleString("id-ID")} Wp`
                      : "";
                    return (
                      <div
                        key={`std-${product.id}`}
                        className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                            <ProductImage
                              product={product}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              {capLabel ? `${capLabel} • ` : ""}
                              {product.system_type}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900">
                              {product.name}
                            </h3>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatRupiah(product.price)} / unit • Stok:{" "}
                              {product.stock}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-slate-400">
                              Subtotal
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              {formatRupiah(product.price * qty)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <QtyStepper
                              qty={qty}
                              max={product.stock}
                              onChange={(nextQty) =>
                                updateCartQty(product.id, nextQty)
                              }
                            />
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, 0)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Hapus dari keranjang"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {customCartItems.map((item) => (
                    <div
                      key={item.custom_id}
                      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <ProductImage
                              product={item.product_snapshot}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                item.purchase_type === "component"
                                  ? "bg-slate-900 text-white"
                                  : "bg-amber-500 text-slate-950"
                              }`}
                            >
                              {item.purchase_type === "component"
                                ? "Komponen Satuan"
                                : "Paket Custom"}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatRupiah(item.unit_price)} / unit
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-3 sm:border-t-0 sm:pt-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-slate-400">
                              Subtotal
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              {formatRupiah(item.unit_price * item.qty)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <QtyStepper
                              qty={item.qty}
                              max={item.max_qty || 20}
                              onChange={(nextQty) =>
                                updateCustomCartQty(item.custom_id, nextQty)
                              }
                            />
                            <button
                              type="button"
                              onClick={() => removeCustomCartItem(item.custom_id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Hapus dari keranjang"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {item.components?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5">
                          {item.components.map((comp) => (
                            <span
                              key={comp.key}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              {comp.qty}× {comp.name}
                              {comp.tierKey
                                ? ` (${comp.tierKey.toUpperCase()})`
                                : ""}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Langkah 2: Data Lokasi Pemasangan */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <MapPin className="h-3.5 w-3.5" />
                <span>2. Data Lokasi Pemasangan</span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                Informasi Penerima & Alamat Instalasi
              </h2>
              <p className="text-xs text-slate-500">
                Tim teknis akan menghubungi Anda untuk konfirmasi jadwal survei
                lokasi.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  placeholder="Nama penerima"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  No. WhatsApp / Telepon
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Alamat Lengkap Lokasi Pemasangan
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Contoh: Jl. Ahmad Yani No. 10, Kec. Buleleng"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kota / Kabupaten
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Singaraja / Denpasar"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Provinsi
                </label>
                <input
                  type="text"
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Bali"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kode Pos
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="81112"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Catatan Daya / Atap (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Daya PLN 2200 VA, atap genteng"
                className={inputClass}
              />
            </div>
          </section>
        </div>

        {/* Kolom Kanan: Langkah 3 (Ringkasan & Pembayaran Sticky) */}
        <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="border-b border-slate-100 pb-3">
            <p className="text-xs font-semibold text-amber-700">
              3. Ringkasan & Pembayaran
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              Rincian Pesanan
            </h2>
          </div>

          {!currentUser && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
              Masuk atau daftar akun melalui tombol{" "}
              <strong>Masuk / Daftar</strong> di pojok kanan atas untuk
              menyelesaikan pesanan ini.
            </div>
          )}

          {/* Rincian Item */}
          <div className="space-y-2.5 text-xs">
            {isDirectMode && directCheckoutItem && (
              <>
                <div className="flex items-start justify-between gap-2 text-slate-700">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {directCheckoutItem.qty}× {directCheckoutItem.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {directCheckoutItem.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                    {formatRupiah(directTotal)}
                  </span>
                </div>
                {directCheckoutItem.purchase_type === "component" &&
                  directCheckoutItem.components?.length > 1 && (
                    <div className="space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                      {directCheckoutItem.components.map((c) => (
                        <div
                          key={c.key}
                          className="flex items-center justify-between"
                        >
                          <span>
                            {c.qty * directCheckoutItem.qty}× {c.name}
                          </span>
                          <span className="tabular-nums">
                            {formatRupiah(c.subtotal * directCheckoutItem.qty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </>
            )}

            {isStandaloneCustomMode && (
              <>
                {customBuild.purchaseType === "package" && baseProduct && (
                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <ProductImage
                        product={baseProduct}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {baseProduct.name}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {customBuild.totalWp.toLocaleString("id-ID")} Wp •{" "}
                        {customBuild.totalKwh} kWh
                      </p>
                    </div>
                  </div>
                )}
                {customBuild.breakdown
                  .filter((item) =>
                    customBuild.purchaseType === "component"
                      ? item.qty > 0
                      : true
                  )
                  .map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 text-slate-600"
                    >
                      <span>
                        <strong className="text-slate-900">{item.qty}×</strong>{" "}
                        {item.name}
                        {item.tierKey ? ` (${item.tierKey.toUpperCase()})` : ""}
                      </span>
                      <span className="font-medium text-slate-700 tabular-nums">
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
              </>
            )}

            {!isDirectMode && !isStandaloneCustomMode && (
              <>
                {cart.map(({ product, qty }) => (
                  <div
                    key={`summary-std-${product.id}`}
                    className="flex items-center justify-between gap-2 text-slate-600"
                  >
                    <span>
                      <strong className="text-slate-900">{qty}×</strong>{" "}
                      {product.name}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(product.price * qty)}
                    </span>
                  </div>
                ))}

                {customCartItems.map((item) => (
                  <div
                    key={`summary-custom-${item.custom_id}`}
                    className="flex items-start justify-between gap-2 text-slate-600"
                  >
                    <div>
                      <span>
                        <strong className="text-slate-900">{item.qty}×</strong>{" "}
                        {item.title}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(item.unit_price * item.qty)}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Pilih Metode Pembayaran */}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <CreditCard className="h-3.5 w-3.5 text-slate-400" />
              <span>Metode Pembayaran</span>
            </label>
            <div className="space-y-2">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm.value;
                return (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => setPaymentMethod(pm.value)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? "border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/25"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {pm.label}
                      </p>
                      <p className="text-[11px] text-slate-500">{pm.desc}</p>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-amber-600" : "text-slate-200"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Biaya */}
          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm">
            {isStandaloneCustomMode &&
              customBuild.purchaseType === "package" &&
              baseProduct && (
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Paket Dasar ({baseProduct.name})</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {formatRupiah(customBuild.basePrice)}
                  </span>
                </div>
              )}

            {isStandaloneCustomMode &&
              customBuild.purchaseType === "package" &&
              customBuild.adjustmentTotal !== 0 && (
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Penyesuaian Komponen</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      customBuild.adjustmentTotal > 0
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {customBuild.adjustmentTotal > 0 ? "+" : "-"}{" "}
                    {formatRupiah(Math.abs(customBuild.adjustmentTotal))}
                  </span>
                </div>
              )}

            <div className="flex justify-between text-xs text-slate-600">
              <span>Biaya Survei & Pengiriman</span>
              <span className="font-semibold text-emerald-700">Gratis</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
              <span className="text-sm font-semibold text-slate-900">
                Total Pembayaran
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatRupiah(activeTotalPrice)}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Memproses Pesanan..." : "Buat Pesanan"}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Harga & spesifikasi diverifikasi langsung oleh server.</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
