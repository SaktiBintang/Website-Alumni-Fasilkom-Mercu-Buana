import Link from "next/link";
import type { Metadata } from "next";
import { Database, ExternalLink, Lock, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DatasetForm } from "@/components/sections/DatasetForm";
import { DeleteDatasetButton } from "@/components/ui/DeleteDatasetButton";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import { BIDANG_DATASET } from "@/lib/taxonomy";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Repository Dataset | Fasilkom Mercu Buana" };

const NDA_URL = process.env.NDA_DATASET_URL;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function RepositoryPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const uid = await getSessionUserId();
  const me = uid ? await prisma.user.findUnique({ where: { id: uid }, select: { id: true, role: true } }) : null;

  const q = one(searchParams.q)?.trim();
  const bidang = one(searchParams.bidang);

  // Katalog hanya di-query untuk member yang login
  let datasets: Awaited<ReturnType<typeof fetchDatasets>> = [];
  if (me) datasets = await fetchDatasets(q, bidang);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Database className="w-7 h-7 text-blue-600" /> Repository Dataset
            </h1>
            <p className="text-slate-600 mt-2 max-w-3xl">
              Ruang bersama anggota alumni Fasilkom untuk berbagi dataset bidang <strong>AI</strong>, <strong>BI</strong>, dan{" "}
              <strong>Data Science</strong> sebagai bahan belajar, riset, dan kolaborasi. Setiap anggota dapat menyumbangkan tautan
              dataset (Google Drive) beserta deskripsinya.
            </p>
          </div>

          {!me ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 text-center space-y-4">
              <Lock className="w-8 h-8 text-slate-400 mx-auto" />
              <h2 className="text-lg font-semibold text-slate-900">Katalog khusus anggota</h2>
              <p className="text-slate-500 max-w-md mx-auto text-sm">
                Silakan login dengan NIM untuk melihat katalog dataset dan menyumbangkan dataset baru.
              </p>
              <Link href="/login" className="inline-flex rounded-xl bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700">
                Login Alumni
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
              <div className="space-y-4 order-2 lg:order-1">
                <form method="get" className="flex flex-col sm:flex-row gap-3 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
                  <input name="q" defaultValue={q ?? ""} placeholder="Cari judul atau deskripsi..." aria-label="Cari dataset"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <select name="bidang" defaultValue={bidang ?? ""} aria-label="Bidang"
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                    <option value="">Semua Bidang</option>
                    {BIDANG_DATASET.map((b) => <option key={b}>{b}</option>)}
                  </select>
                  <button className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Cari</button>
                </form>

                {datasets.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 text-slate-500 text-sm">
                    {q || bidang ? "Tidak ada dataset yang cocok." : "Belum ada dataset. Jadilah yang pertama menyumbang!"}
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {datasets.map((d) => (
                      <li key={d.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">{d.kategoriBidang}</span>
                              <span className="text-xs text-slate-400">{d.tahun}</span>
                            </div>
                            <h3 className="font-semibold text-slate-900">{d.judul}</h3>
                          </div>
                          {(me.role === "ADMIN" || d.kontributorId === me.id) && <DeleteDatasetButton id={d.id} />}
                        </div>
                        <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">{d.deskripsi}</p>
                        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
                          <span>
                            Oleh {d.kontributor.profile?.namaLengkap ?? d.kontributor.nim} ·{" "}
                            {d.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                          <a href={d.driveUrl} target="_blank" rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700">
                            Buka Dataset <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <aside className="space-y-6 order-1 lg:order-2">
                <DatasetForm />
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-600" /> Repositori NDA Dataset (Ari)
                  </h2>
                  <p className="text-sm text-slate-600">
                    Koleksi dataset terpisah yang dikelola Ari dan tunduk pada perjanjian kerahasiaan (NDA). Akses dan ketentuan
                    pemakaian mengikuti repositori tersebut.
                  </p>
                  {NDA_URL ? (
                    <a href={NDA_URL} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
                      Buka Repositori NDA <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <p className="text-xs text-amber-700">Tautan belum dikonfigurasi (isi NDA_DATASET_URL di .env).</p>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function fetchDatasets(q?: string, bidang?: string) {
  const where: Prisma.DatasetRepositoryWhereInput = {};
  if (bidang && (BIDANG_DATASET as readonly string[]).includes(bidang)) where.kategoriBidang = bidang;
  if (q) {
    where.OR = [
      { judul: { contains: q, mode: "insensitive" } },
      { deskripsi: { contains: q, mode: "insensitive" } },
    ];
  }
  return prisma.datasetRepository.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { kontributor: { select: { nim: true, profile: { select: { namaLengkap: true } } } } },
  });
}
