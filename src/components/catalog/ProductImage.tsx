import { ImageOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { safeUrl } from "@/lib/catalog/logic";
import { cn } from "@/lib/utils";

export function ProductImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const url = safeUrl(src);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    setFailed(Boolean(img && img.complete && img.naturalWidth === 0));
  }, [url]);

  if (!url || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn("flex items-center justify-center bg-[#002619]/60 text-[#94A3B8]", className)}
      >
        <ImageOff className="size-8 opacity-40" aria-hidden />
      </div>
    );
  }
  return (
    <img
      ref={ref}
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("object-cover transition-transform duration-500 hover:scale-105", className)}
    />
  );
}
