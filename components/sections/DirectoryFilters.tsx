"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

const PRODI = ["Teknik Informatika", "Sistem Informasi", "Magister Sains Data"];
const sel =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export function DirectoryFilters({
  angkatan,
  tahunLulus,
}: {
  angkatan: number[];
  tahunLulus: number[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");

  function update(key: string, value: string) {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    startTransition(() => router.push(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  // Debounce pencarian teks
  useEffect(() => {
    if (q === (sp.get("q") ?? "")) return;
    const t = setTimeout(() => update("q", q.trim()), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const hasFilter = ["q", "prodi", "angkatan", "tahunLulus"].some((k) => sp.get(k));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3" aria-busy={pending}>
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama, profesi, atau institusi..."
          aria-label="Pencarian alumni"
          className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select aria-label="Program Studi" className={sel} value={sp.get("prodi") ?? ""} onChange={(e) => update("prodi", e.target.value)}>
          <option value="">Semua Prodi</option>
          {PRODI.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select aria-label="Angkatan" className={sel} value={sp.get("angkatan") ?? ""} onChange={(e) => update("angkatan", e.target.value)}>
          <option value="">Semua Angkatan</option>
          {angkatan.map((a) => <option key={a} value={a}>Angkatan {a}</option>)}
        </select>
        <select aria-label="Tahun Lulus" className={sel} value={sp.get("tahunLulus") ?? ""} onChange={(e) => update("tahunLulus", e.target.value)}>
          <option value="">Semua Tahun Lulus</option>
          {tahunLulus.map((t) => <option key={t} value={t}>Lulus {t}</option>)}
        </select>
      </div>
      {hasFilter && (
        <button
          type="button"
          onClick={() => { setQ(""); startTransition(() => router.push(pathname, { scroll: false })); }}
          className="text-sm text-blue-600 hover:underline"
        >
          Reset filter
        </button>
      )}
    </div>
  );
}
