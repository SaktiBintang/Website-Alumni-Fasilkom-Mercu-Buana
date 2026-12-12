import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Briefcase, Building2, GraduationCap, Layers, Linkedin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Avatar } from "@/components/ui/Avatar";
import { getAlumniByNim } from "@/lib/alumni";

export const dynamic = "force-dynamic";

async function load(nim: string) {
  if (!/^\d{5,20}$/.test(nim)) return null;
  return getAlumniByNim(nim);
}

export async function generateMetadata({ params }: { params: { nim: string } }): Promise<Metadata> {
  const a = await load(params.nim);
  return { title: a ? `${a.namaLengkap} | Alumni Fasilkom UMB` : "Alumni tidak ditemukan" };
}

export default async function DetailAlumniPage({ params }: { params: { nim: string } }) {
  const a = await load(params.nim);
  if (!a) notFound();

  const hasLinkedin = !!a.linkedinUrl && /^https?:\/\//i.test(a.linkedinUrl);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <Link href="/direktori" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Direktori
          </Link>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar name={a.namaLengkap} url={a.fotoUrl} className="w-24 h-24 text-3xl shrink-0" />
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-bold text-slate-900">{a.namaLengkap}</h1>
                {(a.profesi || a.jabatan) && (
                  <p className="text-slate-600 mt-1">{[a.profesi, a.jabatan].filter(Boolean).join(" · ")}</p>
                )}
                {a.institusi && <p className="text-slate-500 text-sm">{a.institusi}</p>}
              </div>
              {hasLinkedin && (
                <a
                  href={a.linkedinUrl!}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  <Linkedin className="w-4 h-4" /> LinkedIn
                </a>
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" /> Riwayat Pendidikan
            </h2>
            <ul className="space-y-3">
              {a.educations.map((e) => (
                <li key={e.jenjang} className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                  <p className="font-medium text-slate-900">{e.jenjang} — {e.prodi}</p>
                  <p className="text-sm text-slate-500 mt-0.5">Angkatan {e.angkatan} · Lulus {e.tahunLulus}</p>
                </li>
              ))}
            </ul>
          </section>

          {(a.profesi || a.jabatan || a.institusi || a.domainPekerjaan || a.bio) && (
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" /> Karier
              </h2>
              <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                {a.profesi && <div><dt className="text-slate-400">Profesi</dt><dd className="text-slate-800">{a.profesi}</dd></div>}
                {a.jabatan && <div><dt className="text-slate-400">Jabatan</dt><dd className="text-slate-800">{a.jabatan}</dd></div>}
                {a.institusi && (
                  <div><dt className="text-slate-400 flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />Institusi</dt><dd className="text-slate-800">{a.institusi}</dd></div>
                )}
                {a.domainPekerjaan && (
                  <div><dt className="text-slate-400 flex items-center gap-1"><Layers className="w-3.5 h-3.5" />Domain Pekerjaan</dt><dd className="text-slate-800">{a.domainPekerjaan}</dd></div>
                )}
              </dl>
              {a.bio && <p className="text-slate-700 whitespace-pre-line leading-relaxed pt-2 border-t border-slate-100">{a.bio}</p>}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
