import { useEffect, useRef, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";

/**
 * Tombol ikon keranjang interaktif dengan animasi konfirmasi singkat.
 */
export default function CartIconButton({
  onAdd,
  disabled = false,
  loading = false,
  title = "Masukkan ke keranjang",
  size = "md",
  className = "",
}) {
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = async (e) => {
    e.stopPropagation();
    if (disabled || loading || !onAdd) return;
    const result = await onAdd();
    if (result !== false) {
      setAdded(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setAdded(false), 1600);
    }
  };

  const sizeClass = size === "lg" ? "h-11 w-12" : "h-10 w-11";
  const iconSizeClass = size === "lg" ? "h-5 w-5" : "h-[18px] w-[18px]";

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={handleClick}
      title={disabled ? "Stok habis" : title}
      aria-label={disabled ? "Stok habis" : title}
      className={`group/cart relative inline-flex shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${sizeClass} ${
        disabled
          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
          : added
          ? "border-emerald-300 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20"
          : "border-amber-200 bg-amber-50/90 text-amber-800 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-500 hover:text-slate-950 hover:shadow-sm active:translate-y-0 active:scale-95"
      } ${className}`}
    >
      {added ? (
        <Check className={`${iconSizeClass} stroke-[2.5]`} />
      ) : (
        <>
          <ShoppingCart
            className={`${iconSizeClass} transition-transform duration-200 group-hover/cart:-rotate-12 group-hover/cart:scale-110`}
          />
          {!disabled && (
            <span
              className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-amber-500 text-[8px] font-black leading-none text-slate-950 ring-1 ring-white transition-colors group-hover/cart:bg-slate-950 group-hover/cart:text-amber-400"
              aria-hidden="true"
            >
              +
            </span>
          )}
        </>
      )}
    </button>
  );
}
