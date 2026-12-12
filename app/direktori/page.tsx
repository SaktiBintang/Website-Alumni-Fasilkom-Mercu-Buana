import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AlumniCard } from "@/components/ui/AlumniCard";
import { DirectoryFilters } from "@/components/sections/DirectoryFilters";
import { getFilterOptions, parseIntParam, queryAlumni } from "@/lib/alumni";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Direktori Alumni | Fasilkom Mercu Buana" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function DirektoriPage({ searchParams }: { searchParams: SP }) {
  const filters = {
    q: one(searchParams.q),
    prodi: one(searchParams.prodi),
    angkatan: parseIntParam(one(searchParams.angkatan)),
    tahunLulus: parseIntParam(one(searchParams.tahunLulus)),
    page: parseIntParam(one(searchParams.page)),
    pageSize: 12,
  };
  const [{ items, total, page, totalPages }, options] = await Promise.all([
    queryAlumni(filters),
    getFilterOptions(),
  ]);

  const href = (p: number) => {
    const u = new URLSearchParams();
    for (const k of ["q", "prodi", "angkatan", "tahunLulus"] as const) {
      const v = one(searchParams[k]);
      if (v) u.set(k, v);
    }
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return s ? `/direktori?${s}` : "/direktori";
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Direktori Alumni</h1>
            <p className="text-slate-500 mt-1">{total.toLocaleString("id-ID")} alumni ditemukan</p>
          </div>

          <Suspense>
            <DirectoryFilters angkatan={options.angkatan} tahunLulus={options.tahunLulus} />
          </Suspense>

          {items.length === 0 ? (
            <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200/80">
              Tidak ada alumni yang cocok dengan filter.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((a) => <AlumniCard key={a.nim} a={a} />)}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-3 pt-4" aria-label="Pagination">
              {page > 1 ? (
                <Link href={href(page - 1)} className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm hover:bg-slate-50">
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </Link>
              ) : <span className="px-4 py-2 text-sm text-slate-300">Sebelumnya</span>}
              <span className="text-sm text-slate-600">Halaman {page} dari {totalPages}</span>
              {page < totalPages ? (
                <Link href={href(page + 1)} className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm hover:bg-slate-50">
                  Berikutnya <ChevronRight className="w-4 h-4" />
                </Link>
              ) : <span className="px-4 py-2 text-sm text-slate-300">Berikutnya</span>}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
