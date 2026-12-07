import { Link } from "react-router-dom";
import {
  PackageCheck,
  MapPin,
  Phone,
  User,
  CreditCard,
  FileText,
  Calendar,
} from "lucide-react";
import { useCartOrder, useCatalog, useEngagement } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import { toProductSlug } from "../../utils/productSlug";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";

const ORDER_STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200/80",
  processing: "bg-sky-50 text-sky-800 ring-sky-200/80",
  shipped: "bg-indigo-50 text-indigo-800 ring-indigo-200/80",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const PAYMENT_STATUS_STYLE = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  unpaid: "bg-slate-100 text-slate-700 ring-slate-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const PAYMENT_METHOD_LABEL = {
  transfer_manual: "Transfer Bank Manual",
  virtual_account: "Virtual Account",
  qris: "QRIS",
};

export default function OrdersHistoryPage() {
  const { orders } = useCartOrder();
  const { products } = useCatalog();
  const { consultations, feedbacks } = useEngagement();

  const resolveProductForItem = (item) => {
    const match = products.find((p) => Number(p.id) === Number(item.product_id));
    if (match) return match;
    return {
      id: item.product_id,
      name: item.name,
      capacity_wp: item.capacity_wp,
    };
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Riwayat Pesanan
            </h1>
            <p className="text-sm text-slate-500">
              Pantau status pengerjaan teknis, pembayaran, dan detail paket yang dipesan.
            </p>
          </div>
          {orders.length > 0 && (
            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
              {orders.length} pesanan
            </span>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <PackageCheck className="h-5 w-5" />
            </div>
            <p className="mt-4 text-base font-bold text-slate-900">
              Belum ada pesanan yang dibuat
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Pesanan PLTS yang Anda checkout akan tercatat rapi di halaman ini.
            </p>
            <Link
              to="/"
              className="mt-5 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Jelajahi Katalog PLTS
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const statusClass =
                ORDER_STATUS_STYLE[order.raw_status] ||
                "bg-amber-50 text-amber-800 ring-amber-200/80";
              const paymentClass =
                PAYMENT_STATUS_STYLE[order.raw_payment_status] ||
                "bg-slate-100 text-slate-700 ring-slate-200";
              const paymentLabel =
                PAYMENT_METHOD_LABEL[order.payment_method] ||
                order.payment_method ||
                "Transfer Manual";

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        #{order.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {order.created_at}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.payment_status && (
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${paymentClass}`}
                        >
                          {order.payment_status}
                        </span>
                      )}
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${statusClass}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    <div className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-start gap-2">
                        <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Pemesan
                          </p>
                          <p className="font-semibold text-slate-900">
                            {order.customer_name}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600">
                            <Phone className="h-3 w-3 text-slate-400" />
                            {order.phone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Lokasi Pemasangan
                          </p>
                          <p className="font-medium text-slate-800">
                            {order.address}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">
                            Pembayaran
                          </p>
                          <p className="font-semibold text-slate-900">
                            {paymentLabel}
                          </p>
                          {order.notes && (
                            <p className="mt-0.5 inline-flex items-start gap-1 text-amber-700">
                              <FileText className="mt-0.5 h-3 w-3 shrink-0" />
                              <span>{order.notes}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <ul className="divide-y divide-slate-100">
                      {order.items.map((item, idx) => {
                        const isCatalogProduct = Boolean(item.product_id);
                        const matchedProduct = resolveProductForItem(item);
                        const detailPath = isCatalogProduct
                          ? `/packages/${toProductSlug(matchedProduct)}`
                          : null;
                        const thumbClass = isCatalogProduct
                          ? "h-full w-full object-cover"
                          : "h-full w-full object-contain p-1.5";
                        const thumbBg = isCatalogProduct
                          ? "bg-slate-100"
                          : "bg-white";

                        return (
                          <li
                            key={idx}
                            className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center gap-3.5">
                              {detailPath ? (
                                <Link
                                  to={detailPath}
                                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 ${thumbBg}`}
                                >
                                  <ProductImage
                                    product={matchedProduct}
                                    className={thumbClass}
                                  />
                                </Link>
                              ) : (
                                <div
                                  className={`flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 ${thumbBg}`}
                                >
                                  <ComponentIllustration
                                    name={item.name}
                                    className="h-11 w-11"
                                  />
                                </div>
                              )}
                              <div>
                                {detailPath ? (
                                  <Link
                                    to={detailPath}
                                    className="text-sm font-bold text-slate-900 transition hover:text-amber-700"
                                  >
                                    {item.name}
                                  </Link>
                                ) : (
                                  <p className="text-sm font-bold text-slate-900">
                                    {item.name}
                                  </p>
                                )}
                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                  {item.qty} unit × {formatRupiah(item.price)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              {detailPath &&
                                order.raw_status === "completed" &&
                                order.raw_payment_status === "paid" && (
                                  <Link
                                    to={detailPath}
                                    className="text-xs font-semibold text-amber-700 hover:underline"
                                  >
                                    Tulis Ulasan
                                  </Link>
                                )}
                              <span className="text-sm font-bold text-slate-900 tabular-nums">
                                {formatRupiah(item.price * item.qty)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                      <span className="text-xs text-slate-500">
                        Biaya survei & pengiriman:{" "}
                        <strong className="text-emerald-700">
                          {order.shipping_cost > 0
                            ? formatRupiah(order.shipping_cost)
                            : "Gratis"}
                        </strong>
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-medium text-slate-500">
                          Total Pembayaran
                        </span>
                        <span className="text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                          {formatRupiah(order.total_price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Konsultasi Terkirim ({consultations.length})
          </h2>
          {consultations.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada konsultasi.</p>
          ) : (
            consultations.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between gap-2 font-semibold text-slate-900">
                  <span>{c.name}</span>
                  <div className="flex items-center gap-2">
                    {c.status && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        {c.status}
                      </span>
                    )}
                    <span className="text-xs font-normal text-slate-400">
                      {c.created_at}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500">{c.contact}</p>
                {c.monthly_bill ? (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Tagihan listrik: {formatRupiah(c.monthly_bill)}/bln
                  </p>
                ) : null}
                <p className="mt-1.5 text-slate-700">{c.message}</p>
                {c.estimated_price ? (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    Estimasi penawaran: {formatRupiah(c.estimated_price)}
                  </p>
                ) : null}
                {c.admin_notes && (
                  <p className="mt-1 text-xs text-slate-600">
                    Catatan teknisi: {c.admin_notes}
                  </p>
                )}
              </div>
            ))
          )}
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Feedback Terkirim ({feedbacks.length})
          </h2>
          {feedbacks.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada feedback.</p>
          ) : (
            feedbacks.map((f) => (
              <div key={f.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>{f.name}</span>
                  <span className="text-xs font-normal text-slate-400">
                    {f.created_at}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-700">{f.message}</p>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
