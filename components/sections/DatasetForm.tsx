"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { BIDANG_DATASET } from "@/lib/taxonomy";

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export function DatasetForm() {
  const router = useRouter();
  const thisYear = new Date().getFullYear();
  const empty = { judul: "", kategoriBidang: "AI", tahun: String(thisYear), driveUrl: "", deskripsi: "" };
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/repository", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setF(empty);
      setMsg({ ok: true, text: "Dataset berhasil ditambahkan. Terima kasih atas kontribusinya!" });
      router.refresh();
    } else setMsg({ ok: false, text: data.error ?? "Gagal menyimpan." });
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-3">
      <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Plus className="w-4 h-4 text-blue-600" /> Sumbangkan Dataset</h2>
      <div><label className="text-sm">Judul</label><input required minLength={5} maxLength={150} value={f.judul} onChange={set("judul")} className={input} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm">Bidang</label>
          <select value={f.kategoriBidang} onChange={set("kategoriBidang")} className={input}>
            {BIDANG_DATASET.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div><label className="text-sm">Tahun</label><input required type="number" min={2000} max={thisYear + 1} value={f.tahun} onChange={set("tahun")} className={input} /></div>
      </div>
      <div><label className="text-sm">Tautan Google Drive</label><input required type="url" placeholder="https://drive.google.com/..." value={f.driveUrl} onChange={set("driveUrl")} className={input} /></div>
      <div><label className="text-sm">Deskripsi</label><textarea required rows={4} minLength={10} maxLength={1000} value={f.deskripsi} onChange={set("deskripsi")} className={input} /></div>
      <p className="text-xs text-slate-400">Pastikan tautan dapat diakses anggota (Anyone with the link) dan data tidak memuat informasi pribadi atau rahasia.</p>
      {msg && <p role="status" className={msg.ok ? "text-green-600 text-sm" : "text-red-600 text-sm"}>{msg.text}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        {busy ? "Menyimpan..." : "Tambah Dataset"}
      </button>
    </form>
  );
}
