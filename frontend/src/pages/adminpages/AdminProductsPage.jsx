import { useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { useCatalog } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import ProductImage from "../../components/ProductImage";

const EMPTY_FORM = {
  category_id: 1,
  name: "",
  capacity_wp: "",
  price: "",
  stock: "",
  badge: "",
  summary: "",
  inverter: "",
  jumlah_inverter: 1,
  battery: "",
  jumlah_baterai: 1,
  panels: "",
  jumlah_panel: 1,
  daily_est: "",
};

export default function AdminProductsPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct } =
    useCatalog();
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");

  const openCreate = () => {
    setError("");
    setEditingId(null);
    setImageFile(null);
    setImagePreview("");
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || 1,
    });
    setShowForm(true);
  };

  const openEdit = (pkg) => {
    setError("");
    setEditingId(pkg.id);
    setImageFile(null);
    setImagePreview("");
    setForm({
      category_id: pkg.category_id || categories[0]?.id || 1,
      name: pkg.name,
      capacity_wp: pkg.capacity_wp || "",
      price: pkg.price,
      stock: pkg.stock,
      badge: pkg.badge || "",
      summary: pkg.summary || "",
      inverter: pkg.specifications?.inverter || pkg.specs?.inverter || "",
      jumlah_inverter: pkg.specifications?.jumlah_inverter || 1,
      battery: pkg.specifications?.baterai || pkg.specs?.battery || "",
      jumlah_baterai: pkg.specifications?.jumlah_baterai || 1,
      panels: pkg.specifications?.panel || pkg.specs?.panels || "",
      jumlah_panel: pkg.specifications?.jumlah_panel || 1,
      daily_est:
        pkg.energy_per_day !== null && pkg.energy_per_day !== undefined
          ? String(pkg.energy_per_day)
          : pkg.specs?.daily_est || "",
    });
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const parsedEnergy = String(form.daily_est || "")
      .replace(",", ".")
      .match(/[\d.]+/);

    const specifications = {
      panel: form.panels.trim(),
      jumlah_panel: Number(form.jumlah_panel) || 1,
      inverter: form.inverter.trim(),
      jumlah_inverter: Number(form.jumlah_inverter) || 1,
      baterai: form.battery.trim(),
      jumlah_baterai: Number(form.jumlah_baterai) || 1,
    };

    let payload;
    if (imageFile) {
      payload = new FormData();
      payload.append("category_id", String(Number(form.category_id)));
      payload.append("name", form.name.trim());
      payload.append("description", form.summary.trim());
      payload.append("price", String(Number(form.price)));
      payload.append("stock", String(Number(form.stock)));
      if (parsedEnergy) {
        payload.append("energy_per_day", String(Number(parsedEnergy[0])));
      }
      Object.entries(specifications).forEach(([key, val]) => {
        payload.append(`specifications[${key}]`, String(val));
      });
      payload.append("img", imageFile);
    } else {
      payload = {
        category_id: Number(form.category_id),
        name: form.name.trim(),
        description: form.summary.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        energy_per_day: parsedEnergy ? Number(parsedEnergy[0]) : null,
        specifications,
      };
    }

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setShowForm(false);
      setEditingId(null);
      setImageFile(null);
      setImagePreview("");
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (pkg) => {
    if (window.confirm(`Hapus paket "${pkg.name}" dari katalog?`)) {
      setError("");
      try {
        await deleteProduct(pkg.id);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Paket PLTS</h1>
          <p className="text-sm text-slate-600">Tambah, ubah harga/stok, atau hapus paket di katalog.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" /> Tambah Paket
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? "Edit Paket PLTS" : "Tambah Paket PLTS Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Nama Paket</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="VelaSolaris Smart 3900 Wp"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Kategori Sistem</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Kapasitas (Wp)</label>
              <input
                type="number"
                required
                min={100}
                value={form.capacity_wp}
                onChange={(e) => setForm({ ...form, capacity_wp: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Harga (IDR)</label>
              <input
                type="number"
                required
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Stok Unit</label>
              <input
                type="number"
                required
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Badge</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="Terlaris Rumah Tangga"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Ringkasan Paket</label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Panel Surya</label>
              <input
                type="text"
                required
                value={form.panels}
                onChange={(e) => setForm({ ...form, panels: e.target.value })}
                placeholder="6x Solar Panel Monocrystalline 650 Wp"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Inverter</label>
              <input
                type="text"
                required
                value={form.inverter}
                onChange={(e) => setForm({ ...form, inverter: e.target.value })}
                placeholder="5 kW Smart Hybrid Inverter"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Baterai</label>
              <input
                type="text"
                required
                value={form.battery}
                onChange={(e) => setForm({ ...form, battery: e.target.value })}
                placeholder="LiFePO4 48V 100Ah (4.8 kWh)"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Estimasi Produksi Harian</label>
              <input
                type="text"
                required
                value={form.daily_est}
                onChange={(e) => setForm({ ...form, daily_est: e.target.value })}
                placeholder="± 13–15 kWh / hari"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Foto Contoh Paket (Opsional, JPG/PNG/WebP maks. 2 MB)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-4">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview produk"
                  className="h-16 w-24 rounded-lg border border-slate-200 object-cover"
                />
              ) : editingId ? (
                <div className="h-16 w-24 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <ProductImage
                    product={products.find((p) => p.id === editingId)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {editingId ? "Simpan Perubahan" : "Simpan Paket"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Paket</th>
              <th className="px-4 py-3">Tipe</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((pkg) => (
              <tr key={pkg.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                      <ProductImage
                        product={pkg}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{pkg.name}</p>
                      <p className="text-xs text-slate-500">{pkg.capacity_wp} Wp • {pkg.badge}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">{pkg.system_type}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{formatRupiah(pkg.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      pkg.stock <= 3 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {pkg.stock} unit
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1">
                    <button
                      onClick={() => openEdit(pkg)}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(pkg)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
