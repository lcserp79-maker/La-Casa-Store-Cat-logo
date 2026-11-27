import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const Spinner = ({ className }: { className?: string }) => <Loader2 className={cn("animate-spin text-muted-foreground", className)} />;

export const Skeleton = ({ className }: { className?: string }) => <div className={cn("animate-pulse rounded-xl bg-muted", className)} />;

/** Imagem com esqueleto enquanto carrega. */
export function SmartImage({ className, alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // A imagem pode terminar de carregar antes da hidratação; confere ao montar.
  useEffect(() => { if (ref.current?.complete) setLoaded(true); }, [props.src]);
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
      <img ref={ref} alt={alt} {...props} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)}
        className={cn("h-full w-full object-cover transition duration-500", loaded ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
