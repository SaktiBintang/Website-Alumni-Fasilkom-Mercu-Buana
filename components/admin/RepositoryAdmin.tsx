"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Search, Trash2 } from "lucide-react";

type Row = { id: string; judul: string; kategoriBidang: string; tahun: number; driveUrl: string; createdAt: string; kontributor: string };
type Page = { items: Row[]; total: number; page: number; totalPages: number };

export function RepositoryAdmin() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/repository?q=${encodeURIComponent(query)}&page=${page}`, { cache: "no-store" });
    if (!res.ok) return setError("Gagal memuat dataset.");
    setError("");
    setData(await res.json());
  }, [query, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(q.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  async function remove(r: Row) {
    if (!confirm(`Hapus dataset "${r.judul}" dari repository?`)) return;
    const res = await fetch(`/api/admin/repository/${r.id}`, { method: "DELETE" });
    if (res.ok) load();
    else alert((await res.json().catch(() => ({}))).error ?? "Gagal menghapus.");
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari judul atau deskripsi..." aria-label="Cari dataset"
          className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Judul</th>
              <th className="px-4 py-3 font-semibold">Bidang</th>
              <th className="px-4 py-3 font-semibold">Tahun</th>
              <th className="px-4 py-3 font-semibold">Kontributor</th>
              <th className="px-4 py-3 font-semibold">Ditambahkan</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!data && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Memuat...</td></tr>}
            {data?.items.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Belum ada dataset.</td></tr>}
            {data?.items.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-medium text-slate-900">{r.judul}</td>
                <td className="px-4 py-3"><span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">{r.kategoriBidang}</span></td>
                <td className="px-4 py-3 text-slate-600">{r.tahun}</td>
                <td className="px-4 py-3 text-slate-600">{r.kontributor}</td>
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <a href={r.driveUrl} target="_blank" rel="noopener noreferrer nofollow" aria-label="Buka tautan" className="inline-block p-2 text-slate-400 hover:text-blue-600"><ExternalLink className="w-4 h-4" /></a>
                  <button onClick={() => remove(r)} aria-label={`Hapus ${r.judul}`} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{data.total.toLocaleString("id-ID")} dataset</span>
          <div className="flex items-center gap-3">
            <button disabled={data.page <= 1} onClick={() => setPage(data.page - 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Sebelumnya</button>
            <span>Hal. {data.page} / {data.totalPages}</span>
            <button disabled={data.page >= data.totalPages} onClick={() => setPage(data.page + 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      )}
    </div>
  );
}
