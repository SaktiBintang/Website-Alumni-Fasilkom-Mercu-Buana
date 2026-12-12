"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DOMAIN_PEKERJAAN, PROFESI } from "@/lib/taxonomy";
import { Avatar } from "@/components/ui/Avatar";

type Edu = { jenjang: string; prodi: string; angkatan: number; tahunLulus: number };
type Editable = {
  profesi: string; jabatan: string; institusi: string;
  domainPekerjaan: string; linkedinUrl: string; bio: string; fotoUrl: string;
};
type Msg = { ok: boolean; text: string } | null;

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";
const locked = "w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-slate-600 cursor-not-allowed";
const MAX = 2 * 1024 * 1024;

const Note = ({ m }: { m: Msg }) =>
  m ? <p role="status" className={m.ok ? "text-green-600 text-sm" : "text-red-600 text-sm"}>{m.text}</p> : null;

export default function EditForm({
  locked: lk, initial, isDefaultPassword,
}: {
  locked: { nim: string; namaLengkap: string; educations: Edu[] };
  initial: Editable;
  isDefaultPassword: boolean;
}) {
  const router = useRouter();
  const [f, setF] = useState<Editable>(initial);
  const [msg, setMsg] = useState<Msg>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof Editable) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });

  // Foto
  const fileRef = useRef<HTMLInputElement>(null);
  const [foto, setFoto] = useState(initial.fotoUrl);
  const [preview, setPreview] = useState<string | null>(null);
  const [fotoMsg, setFotoMsg] = useState<Msg>(null);
  const [uploading, setUploading] = useState(false);

  // Password
  const [defaultPw, setDefaultPw] = useState(isDefaultPassword);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [pwSaving, setPwSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const { fotoUrl: _ignored, ...payload } = f;
    const res = await fetch("/api/profil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) return router.push("/login");
    setMsg(res.ok ? { ok: true, text: "Profil berhasil disimpan." } : { ok: false, text: data.error ?? "Gagal menyimpan." });
    setSaving(false);
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setFotoMsg(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return setFotoMsg({ ok: false, text: "Format harus JPG, PNG, atau WebP." });
    }
    if (file.size > MAX) return setFotoMsg({ ok: false, text: "Ukuran foto maksimal 2 MB." });

    const local = URL.createObjectURL(file);
    setPreview(local);
    setUploading(true);
    const body = new FormData();
    body.append("foto", file);
    const res = await fetch("/api/profil/foto", { method: "POST", body });
    const data = await res.json().catch(() => ({}));
    setUploading(false);
    if (res.status === 401) return router.push("/login");
    if (res.ok) {
      setFoto(data.fotoUrl);
      setFotoMsg({ ok: true, text: "Foto profil diperbarui." });
      router.refresh();
    } else {
      setFotoMsg({ ok: false, text: data.error ?? "Upload gagal." });
    }
    setPreview(null);
    URL.revokeObjectURL(local);
  }

  async function removeFoto() {
    setUploading(true);
    const res = await fetch("/api/profil/foto", { method: "DELETE" });
    setUploading(false);
    if (res.ok) {
      setFoto("");
      setFotoMsg({ ok: true, text: "Foto dihapus." });
      router.refresh();
    } else setFotoMsg({ ok: false, text: "Gagal menghapus foto." });
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (pw.next.length < 8) return setPwMsg({ ok: false, text: "Password baru minimal 8 karakter." });
    if (pw.next !== pw.confirm) return setPwMsg({ ok: false, text: "Konfirmasi password tidak cocok." });
    setPwSaving(true);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
    });
    const data = await res.json().catch(() => ({}));
    setPwSaving(false);
    if (res.ok) {
      setPw({ current: "", next: "", confirm: "" });
      setDefaultPw(false);
      setPwMsg({ ok: true, text: "Password berhasil diganti." });
    } else setPwMsg({ ok: false, text: data.error ?? "Gagal mengganti password." });
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const shownFoto = preview ?? (foto || null);

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between text-sm">
          <Link href="/direktori" className="text-slate-500 hover:text-blue-600">← Direktori</Link>
          <button type="button" onClick={logout} className="text-slate-500 hover:text-red-600">Keluar</button>
        </div>

        {defaultPw && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Anda masih memakai password awal (tanggal lahir). Sebaiknya ganti password di bagian bawah halaman ini.
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Profil Alumni</h1>
            <p className="text-sm text-slate-500">Data akademik terkunci dan bersumber dari rekap resmi fakultas.</p>
          </div>

          <section className="space-y-3">
            <h2 className="font-semibold text-slate-800">Foto Profil</h2>
            <div className="flex items-center gap-5">
              <Avatar name={lk.namaLengkap} url={shownFoto} className="w-24 h-24 text-3xl shrink-0" />
              <div className="space-y-2">
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPickFile} className="hidden" />
                <div className="flex gap-2">
                  <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                    {uploading ? "Mengunggah..." : foto ? "Ganti Foto" : "Unggah Foto"}
                  </button>
                  {foto && !uploading && (
                    <button type="button" onClick={removeFoto} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Hapus</button>
                  )}
                </div>
                <p className="text-xs text-slate-400">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
                <Note m={fotoMsg} />
              </div>
            </div>
          </section>

          <form onSubmit={save} className="space-y-6">
            <section className="space-y-3">
              <h2 className="font-semibold text-slate-800">Data Terkunci</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="text-sm">NIM</label><input readOnly value={lk.nim} className={locked} /></div>
                <div><label className="text-sm">Nama Lengkap</label><input readOnly value={lk.namaLengkap} className={locked} /></div>
              </div>
              {lk.educations.map((e) => (
                <div key={e.jenjang} className="grid sm:grid-cols-3 gap-3">
                  <div><label className="text-sm">Prodi ({e.jenjang})</label><input readOnly value={e.prodi} className={locked} /></div>
                  <div><label className="text-sm">Angkatan</label><input readOnly value={e.angkatan} className={locked} /></div>
                  <div><label className="text-sm">Tahun Lulus</label><input readOnly value={e.tahunLulus} className={locked} /></div>
                </div>
              ))}
            </section>

            <section className="space-y-3">
              <h2 className="font-semibold text-slate-800">Informasi Karier</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="text-sm">Profesi</label>
                  <select value={f.profesi} onChange={set("profesi")} className={input}>
                    <option value="">— Pilih —</option>
                    {PROFESI.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div><label className="text-sm">Jabatan</label><input value={f.jabatan} onChange={set("jabatan")} placeholder="mis. Senior Data Analyst" className={input} /></div>
                <div><label className="text-sm">Institusi</label><input value={f.institusi} onChange={set("institusi")} className={input} /></div>
                <div>
                  <label className="text-sm">Domain Pekerjaan</label>
                  <select value={f.domainPekerjaan} onChange={set("domainPekerjaan")} className={input}>
                    <option value="">— Pilih —</option>
                    {DOMAIN_PEKERJAAN.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div><label className="text-sm">LinkedIn URL</label><input type="url" placeholder="https://www.linkedin.com/in/..." value={f.linkedinUrl} onChange={set("linkedinUrl")} className={input} /></div>
              <div><label className="text-sm">Bio</label><textarea rows={4} maxLength={1000} value={f.bio} onChange={set("bio")} className={input} /></div>
            </section>

            <Note m={msg} />
            <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>

          <form onSubmit={changePassword} className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="font-semibold text-slate-800">Ganti Password <span className="text-xs font-normal text-slate-400">(opsional)</span></h2>
            <div><label className="text-sm">Password Saat Ini</label><input type="password" autoComplete="current-password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={input} /></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="text-sm">Password Baru (min. 8 karakter)</label><input type="password" autoComplete="new-password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={input} /></div>
              <div><label className="text-sm">Konfirmasi Password Baru</label><input type="password" autoComplete="new-password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className={input} /></div>
            </div>
            <Note m={pwMsg} />
            <button disabled={pwSaving} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
              {pwSaving ? "Menyimpan..." : "Ganti Password"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
