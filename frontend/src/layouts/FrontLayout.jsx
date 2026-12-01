import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ShoppingCart, Mail, MapPin, LogOut, UserCheck } from "lucide-react";
import { useStore } from "../context/StoreContext";
import AuthModal from "../components/AuthModal";
import logoVela from "../assets/logo-velasolaris.png";

export default function FrontLayout() {
  const { cartCount, currentUser, logoutUser } = useStore();
  const [authModalMode, setAuthModalMode] = useState(null); // null | "login" | "register"

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? "text-amber-600" : "text-slate-700 hover:text-amber-600"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-900">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg">
              <img
                src={logoVela}
                alt="Logo VelaSolaris"
                className="h-full w-full translate-y-[18%] scale-[2] object-contain"
              />
            </span>
            <div>
              <span className="block text-base leading-none">VelaSolaris</span>
              <span className="text-[11px] font-medium text-amber-600">
                Smart Energy Architect
              </span>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
            <NavLink to="/" end className={navLinkClass}>
              Katalog
            </NavLink>
            <NavLink to="/consultation" className={navLinkClass}>
              Konsultasi
            </NavLink>
            <NavLink to="/orders" className={navLinkClass}>
              Riwayat
            </NavLink>

            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-white transition hover:bg-slate-800"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Keranjang ({cartCount})</span>
            </Link>

            {currentUser ? (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 border border-amber-200">
                  <UserCheck className="h-3.5 w-3.5 text-amber-600" />
                  <span>{currentUser.name}</span>
                </span>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  title="Keluar"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <button
                  type="button"
                  onClick={() => setAuthModalMode("login")}
                  className="rounded-lg border border-amber-400 px-3.5 py-1.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalMode("register")}
                  className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-amber-700"
                >
                  Daftar
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                <img
                  src={logoVela}
                  alt="Logo VelaSolaris"
                  className="h-full w-full translate-y-[18%] scale-[2] object-contain"
                />
              </span>
              <span className="text-lg font-bold text-white">VelaSolaris</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Solusi paket Pembangkit Listrik Tenaga Surya (PLTS) Off-Grid dan
              Hybrid untuk kebutuhan rumah tinggal, villa, dan operasional usaha.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Navigasi
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-400">
                  Katalog Paket PLTS
                </Link>
              </li>
              <li>
                <Link to="/consultation" className="hover:text-amber-400">
                  Konsultasi Daya
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-amber-400">
                  Riwayat Pesanan
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-amber-400">
                  Keranjang Belanja
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Kontak & Layanan
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-400" />
                <span>Bali — Indonesia</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-400" />
                <span>sales.velasolaris@gmail.com</span>
              </li>
              <li>
                <a
                  href={`https://api.whatsapp.com/send?phone=6282310001567&text=${encodeURIComponent(
                    "Halo VelaSolaris, saya ingin berkonsultasi mengenai paket PLTS."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 transition hover:text-amber-400"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-amber-400"
                  >
                    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                  </svg>
                  <span>Chat via WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/velasolaris.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-amber-400"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-amber-400"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>@velasolaris.id</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} VelaSolaris • Smart Energy Architect. All
          rights reserved.
        </div>
      </footer>

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
        />
      )}
    </div>
  );
}