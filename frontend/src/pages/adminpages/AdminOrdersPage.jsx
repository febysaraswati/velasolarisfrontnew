import { useState } from "react";
import { useCartOrder } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "../../utils/api";

const ORDER_STATUS_KEYS = Object.keys(ORDER_STATUS_LABELS);
const PAYMENT_STATUS_KEYS = Object.keys(PAYMENT_STATUS_LABELS);

const STATUS_STYLE = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-700",
};

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderPaymentStatus } =
    useCartOrder();
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [error, setError] = useState("");

  const filtered =
    filterStatus === "Semua"
      ? orders
      : orders.filter(
          (o) => (o.raw_status || o.status) === filterStatus
        );

  const handleStatusChange = async (order, nextStatus) => {
    setError("");
    try {
      await updateOrderStatus(order.order_id ?? order.id, nextStatus);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePaymentChange = async (order, nextPayment) => {
    setError("");
    try {
      await updateOrderPaymentStatus(order.order_id ?? order.id, nextPayment);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Pesanan</h1>
          <p className="text-sm text-slate-600">
            Pantau pesanan masuk dan perbarui status pengerjaan teknis.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="Semua">Semua Status ({orders.length})</option>
          {ORDER_STATUS_KEYS.map((key) => (
            <option key={key} value={key}>
              {ORDER_STATUS_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada pesanan untuk filter ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const rawStatus = order.raw_status || "pending";
            const rawPayment = order.raw_payment_status || "unpaid";
            return (
            <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-base font-bold text-slate-900">Order #{order.id}</span>
                  <span className="ml-2 text-xs text-slate-500">• {order.created_at}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      STATUS_STYLE[rawStatus] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {order.status}
                  </span>
                  <select
                    value={rawStatus}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    {ORDER_STATUS_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {ORDER_STATUS_LABELS[key]}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rawPayment}
                    onChange={(e) => handlePaymentChange(order, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                  >
                    {PAYMENT_STATUS_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {PAYMENT_STATUS_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p>
                  Pelanggan: <strong className="text-slate-900">{order.customer_name}</strong> ({order.phone})
                </p>
                <p>
                  Alamat: <strong className="text-slate-900">{order.address}</strong>
                </p>
                {order.notes && (
                  <p className="sm:col-span-2">
                    Catatan Teknis: <strong className="text-amber-700">{order.notes}</strong>
                  </p>
                )}
              </div>

              <ul className="divide-y divide-slate-100 rounded-lg bg-slate-50 px-4 py-2 text-sm">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between py-1.5">
                    <span>
                      {item.name} ({item.capacity_wp} Wp) × {item.qty}
                    </span>
                    <span className="font-medium">{formatRupiah(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end text-sm font-bold text-slate-900">
                Total: {formatRupiah(order.total_price)}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
