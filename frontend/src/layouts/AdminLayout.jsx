import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  MessageSquare,
  Star,
  ArrowLeft,
  Sun,
  Lock,
  Mail,
  LogOut,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/StoreContext";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Paket PLTS", icon: Package },
  { to: "/admin/orders", label: "Pesanan", icon: ShoppingBag },
  { to: "/admin/consultations", label: "Konsultasi & Feedback", icon: MessageSquare },
  { to: "/admin/reviews", label: "Ulasan", icon: Star },
];

export default function AdminLayout() {
  const { currentUser, authLoading, loginAdmin, logoutUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = currentUser?.role === "admin";

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    const res = await loginAdmin({
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setPassword("");
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-sm font-medium text-slate-600">
        Memverifikasi sesi admin...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Login Admin VelaSolaris
              </h1>
              <p className="text-xs text-slate-500">
                Masuk dengan akun administrator untuk mengelola katalog & pesanan.
              </p>
            </div>
          </div>

          {currentUser && (
            <div className="mt-5 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p>
                Saat ini Anda masuk sebagai{" "}
                <strong>{currentUser.name}</strong> ({currentUser.role}).
                Gunakan akun Admin untuk mengakses panel ini.
              </p>
              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-800 transition hover:bg-amber-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar dari Akun Customer
              </button>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setError("");
                    setEmail(e.target.value);
                  }}
                  placeholder="admin@velasolaris.com"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setError("");
                    setPassword(e.target.value);
                  }}
                  placeholder="Masukkan password admin"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-10 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Memverifikasi..." : "Masuk ke Admin Panel"}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Toko
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="flex w-full flex-col justify-between border-b border-slate-800 bg-slate-900 text-slate-100 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <Link to="/admin" className="flex items-center gap-2.5 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
                <Sun className="h-4 w-4" />
              </span>
              <div>
                <span className="block text-sm leading-none">VelaSolaris</span>
                <span className="text-[11px] font-medium text-amber-400">Admin Panel</span>
              </div>
            </Link>
          </div>

          <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-amber-500 text-slate-950"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800 p-3">
          <div className="rounded-lg bg-slate-800/70 px-3 py-2">
            <p className="truncate text-xs font-semibold text-white">
              {currentUser.name}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {currentUser.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logoutUser}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-slate-800 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Admin</span>
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-5 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
