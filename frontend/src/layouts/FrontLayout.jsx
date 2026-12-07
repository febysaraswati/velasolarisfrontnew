import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ShoppingCart, Mail, MapPin, LogOut, UserCheck, Menu, X } from "lucide-react";
import { useAuth, useCartOrder } from "../context/StoreContext";
import AuthModal from "../components/AuthModal";
import logoVela from "../assets/logo-velasolaris.png";

export default function FrontLayout() {
  const { currentUser, logoutUser } = useAuth();
  const { cartCount, setCheckoutMode } = useCartOrder();
  const [authModalMode, setAuthModalMode] = useState(null); // null | "login" | "register"
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-amber-500 after:transition-transform after:duration-250 after:ease-out ${
      isActive
        ? "text-amber-600 after:scale-x-100"
        : "text-slate-700 hover:text-amber-600 after:scale-x-0 hover:after:scale-x-100"
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-amber-50 text-amber-700 font-semibold translate-x-0.5"
        : "text-slate-700 hover:bg-slate-100 hover:text-amber-600 hover:translate-x-0.5"
    }`;

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? "border-slate-200/90 bg-white/95 shadow-sm shadow-slate-900/5"
            : "border-slate-200 bg-white/90"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="group flex items-center gap-2.5 font-bold text-slate-900"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg transition-transform duration-300 ease-out group-hover:scale-105 sm:h-12 sm:w-12">
              <img
                src={logoVela}
                alt="Logo VelaSolaris"
                className="h-full w-full translate-y-[18%] scale-[2] object-contain"
              />
            </span>
            <div className="min-w-0">
              <span className="block text-base leading-none transition-colors duration-200 group-hover:text-amber-700">
                VelaSolaris
              </span>
              <span className="block whitespace-nowrap text-[11px] font-medium text-amber-600">
                Smart Energy Architect
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop */}
          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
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
              onClick={() => setCheckoutMode("cart")}
              className="group relative inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-white transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-sm active:translate-y-0 active:scale-[0.97]"
            >
              <ShoppingCart className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110" />
              <span>Keranjang</span>
              <span
                key={`desktop-badge-${cartCount}`}
                className={`animate-badge-pop absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold leading-none ring-2 ring-white tabular-nums ${
                  cartCount > 0
                    ? "bg-amber-500 text-slate-950"
                    : "bg-slate-600 text-white"
                }`}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </Link>

            {currentUser ? (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                  <UserCheck className="h-3.5 w-3.5 text-amber-600" />
                  <span>{currentUser.name}</span>
                </span>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition duration-200 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.97]"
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
                  className="rounded-lg border border-amber-400 px-3.5 py-1.5 text-sm font-semibold text-amber-700 transition duration-200 hover:bg-amber-50 active:scale-[0.97]"
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalMode("register")}
                  className="rounded-lg bg-amber-400 px-3.5 py-1.5 text-sm font-semibold text-white transition duration-200 hover:bg-amber-700 active:scale-[0.97]"
                >
                  Daftar
                </button>
              </div>
            )}
          </nav>

          {/* Kontrol Mobile (Keranjang + Tombol Garis 3) */}
          <div className="flex items-center gap-2.5 md:hidden">
            <Link
              to="/cart"
              onClick={() => {
                setCheckoutMode("cart");
                closeMobileMenu();
              }}
              className="group relative inline-flex items-center justify-center rounded-lg bg-slate-900 p-2.5 text-white transition duration-200 hover:bg-slate-800 active:scale-[0.95]"
              aria-label={`Keranjang, ${cartCount} item`}
            >
              <ShoppingCart className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-12" />
              <span
                key={`mobile-badge-${cartCount}`}
                className={`animate-badge-pop absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none ring-2 ring-white tabular-nums ${
                  cartCount > 0
                    ? "bg-amber-500 text-slate-950"
                    : "bg-slate-600 text-white"
                }`}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-slate-700 transition duration-200 hover:bg-slate-100 active:scale-95"
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
            >
              <span className="relative h-5 w-5">
                <Menu
                  className={`absolute inset-0 h-5 w-5 transition-all duration-200 ease-out ${
                    mobileMenuOpen
                      ? "rotate-90 scale-75 opacity-0"
                      : "rotate-0 scale-100 opacity-100"
                  }`}
                />
                <X
                  className={`absolute inset-0 h-5 w-5 transition-all duration-200 ease-out ${
                    mobileMenuOpen
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-90 scale-75 opacity-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Dropdown Menu Mobile */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out md:hidden ${
            mobileMenuOpen
              ? "grid-rows-[1fr] border-t border-slate-200 opacity-100"
              : "pointer-events-none grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden bg-white">
            <div className="px-4 py-3">
              <nav className="space-y-1">
                <NavLink
                  to="/"
                  end
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass}
                >
                  Katalog
                </NavLink>
                <NavLink
                  to="/consultation"
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass}
                >
                  Konsultasi
                </NavLink>
                <NavLink
                  to="/orders"
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass}
                >
                  Riwayat
                </NavLink>
              </nav>

              <div className="mt-3 border-t border-slate-100 pt-3">
                {currentUser ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                      <UserCheck className="h-3.5 w-3.5 text-amber-600" />
                      <span>{currentUser.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileMenu();
                        logoutUser();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition duration-200 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Keluar</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileMenu();
                        setAuthModalMode("login");
                      }}
                      className="rounded-lg border border-amber-400 px-3.5 py-2 text-sm font-semibold text-amber-700 transition duration-200 hover:bg-amber-50 active:scale-[0.97]"
                    >
                      Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeMobileMenu();
                        setAuthModalMode("register");
                      }}
                      className="rounded-lg bg-amber-400 px-3.5 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-amber-700 active:scale-[0.97]"
                    >
                      Daftar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:px-6 lg:px-10 md:grid-cols-3">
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