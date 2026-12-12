/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// Warna lembut deterministik berdasarkan nama
const PALETTES = [
  "bg-blue-100 text-blue-700",
  "bg-sky-100 text-sky-700",
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
];
function palette(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

export function Avatar({
  name,
  url,
  className,
}: {
  name: string;
  url?: string | null;
  className?: string;
}) {
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        loading="lazy"
        className={cn("rounded-full object-cover bg-slate-100", className)}
      />
    );
  }
  return (
    <div
      aria-label={name}
      className={cn(
        "rounded-full flex items-center justify-center font-semibold select-none",
        palette(name),
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
