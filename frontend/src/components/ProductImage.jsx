import { useState } from "react";
import { Sun } from "lucide-react";
import { getProductFallbackImage, getProductImage } from "../utils/productImage";

export default function ProductImage({
  product,
  alt,
  className = "h-full w-full object-cover",
  fallbackLabel = "Foto Paket PLTS",
}) {
  const primarySrc = getProductImage(product);
  const fallbackSrc = getProductFallbackImage(product);
  const [failedSrcs, setFailedSrcs] = useState([]);

  const src =
    primarySrc && !failedSrcs.includes(primarySrc)
      ? primarySrc
      : fallbackSrc && !failedSrcs.includes(fallbackSrc)
      ? fallbackSrc
      : null;

  if (!src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-400">
        <Sun className="h-6 w-6 stroke-[1.5]" />
        <span className="text-[11px] font-medium">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || product?.name || "Paket PLTS VelaSolaris"}
      className={className}
      loading="lazy"
      onError={() => setFailedSrcs((prev) => [...prev, src])}
    />
  );
}
