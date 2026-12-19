"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [nim, setNim] = useState("");
  const [tgl, setTgl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nim, password: tgl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login gagal.");
        return;
      }
      router.push(data.role === "ADMIN" ? "/admin" : data.hasProfile ? "/profil/edit" : "/");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Login Alumni</h1>
          <p className="text-sm text-slate-500 mt-1">
            Masuk dengan NIM dan password. Password awal adalah Tanggal Lahir (DDMMYYYY, contoh 05031999).
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="nim">NIM</label>
          <input id="nim" required inputMode="numeric" value={nim} onChange={(e) => setNim(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="tgl">Password</label>
          <input id="tgl" type="password" required maxLength={72} autoComplete="current-password" value={tgl}
            onChange={(e) => setTgl(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button disabled={loading} type="submit"
          className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </main>
  );
}
