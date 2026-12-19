"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Search, Trash2, X } from "lucide-react";

type Edu = { jenjang: string; prodi: string; angkatan: number; tahunLulus: number };
type Row = { nim: string; namaLengkap: string; educations: Edu[] };
type Page = { items: Row[]; total: number; page: number; totalPages: number };

const PRODI = ["Teknik Informatika", "Sistem Informasi", "Magister Sains Data"];
const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export function AlumniAdmin() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/alumni?q=${encodeURIComponent(query)}&page=${page}`, { cache: "no-store" });
    if (!res.ok) return setError("Gagal memuat data alumni.");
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
    if (!confirm(`Hapus alumni ${r.namaLengkap} (${r.nim})?\nProfil, riwayat pendidikan, dan dataset kontribusinya ikut terhapus. Tindakan ini tidak dapat dibatalkan.`)) return;
    const res = await fetch(`/api/admin/alumni/${encodeURIComponent(r.nim)}`, { method: "DELETE" });
    if (res.ok) load();
    else alert((await res.json().catch(() => ({}))).error ?? "Gagal menghapus.");
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau NIM..." aria-label="Cari alumni"
          className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">NIM</th>
              <th className="px-4 py-3 font-semibold">Nama</th>
              <th className="px-4 py-3 font-semibold">Prodi</th>
              <th className="px-4 py-3 font-semibold">Angkatan</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!data && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Memuat...</td></tr>}
            {data?.items.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
            {data?.items.map((r) => (
              <tr key={r.nim} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 tabular-nums text-slate-600 whitespace-nowrap">{r.nim}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{r.namaLengkap}</td>
                <td className="px-4 py-3 text-slate-600">{r.educations.map((e) => `${e.jenjang} ${e.prodi}`).join(", ")}</td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.educations.map((e) => e.angkatan).join(", ")}</td>
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <button onClick={() => setEditing(r)} aria-label={`Edit ${r.namaLengkap}`} className="p-2 text-slate-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => remove(r)} aria-label={`Hapus ${r.namaLengkap}`} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{data.total.toLocaleString("id-ID")} alumni</span>
          <div className="flex items-center gap-3">
            <button disabled={data.page <= 1} onClick={() => setPage(data.page - 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Sebelumnya</button>
            <span>Hal. {data.page} / {data.totalPages}</span>
            <button disabled={data.page >= data.totalPages} onClick={() => setPage(data.page + 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Berikutnya</button>
          </div>
        </div>
      )}

      {editing && <EditDialog row={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </div>
  );
}

function EditDialog({ row, onClose, onSaved }: { row: Row; onClose: () => void; onSaved: () => void }) {
  const [nama, setNama] = useState(row.namaLengkap);
  const [edus, setEdus] = useState(row.educations.map((e) => ({ ...e, angkatan: String(e.angkatan), tahunLulus: String(e.tahunLulus) })));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/admin/alumni/${encodeURIComponent(row.nim)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ namaLengkap: nama, educations: edus }),
    });
    setBusy(false);
    if (res.ok) onSaved();
    else setErr((await res.json().catch(() => ({}))).error ?? "Gagal menyimpan.");
  }

  const upd = (i: number, k: string, v: string) => setEdus(edus.map((e, j) => (j === i ? { ...e, [k]: v } : e)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Edit alumni">
      <form onSubmit={save} className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Edit Data Dasar Alumni</h2>
            <p className="text-xs text-slate-400">NIM {row.nim} (tidak dapat diubah)</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>
        <div><label className="text-sm">Nama Lengkap</label><input required value={nama} onChange={(e) => setNama(e.target.value)} className={input} /></div>
        {edus.map((e, i) => (
          <fieldset key={e.jenjang} className="rounded-xl border border-slate-200 p-4 space-y-3">
            <legend className="px-1 text-xs font-semibold text-blue-700">{e.jenjang}</legend>
            <div>
              <label className="text-sm">Program Studi</label>
              <select value={e.prodi} onChange={(ev) => upd(i, "prodi", ev.target.value)} className={input}>
                {PRODI.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm">Angkatan</label><input required type="number" value={e.angkatan} onChange={(ev) => upd(i, "angkatan", ev.target.value)} className={input} /></div>
              <div><label className="text-sm">Tahun Lulus</label><input required type="number" value={e.tahunLulus} onChange={(ev) => upd(i, "tahunLulus", ev.target.value)} className={input} /></div>
            </div>
          </fieldset>
        ))}
        {err && <p className="text-sm text-red-600" role="alert">{err}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Batal</button>
          <button disabled={busy} className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Menyimpan..." : "Simpan"}</button>
        </div>
      </form>
    </div>
  );
}
