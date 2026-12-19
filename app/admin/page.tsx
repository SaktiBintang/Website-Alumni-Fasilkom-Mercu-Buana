import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Database, GraduationCap, ShieldCheck, UserCheck, Users } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AlumniAdmin } from "@/components/admin/AlumniAdmin";
import { RepositoryAdmin } from "@/components/admin/RepositoryAdmin";
import { getCurrentUser } from "@/lib/auth";
import { getAdminOverview } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | Fasilkom Mercu Buana", robots: { index: false } };

const TABS = [
  { key: "overview", label: "Ringkasan" },
  { key: "alumni", label: "Kelola Alumni" },
  { key: "repository", label: "Moderasi Repository" },
] as const;

export default async function AdminPage({ searchParams }: { searchParams: { tab?: string } }) {
  // Proteksi sisi server: belum login → /login, bukan ADMIN → /
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  if (me.role !== "ADMIN") redirect("/");

  const tab = TABS.find((t) => t.key === searchParams.tab)?.key ?? "overview";

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-blue-700" /> Dashboard Admin
            </h1>
            <p className="text-slate-500 mt-1">Kelola data alumni dan moderasi repository dataset.</p>
          </div>

          <nav className="flex gap-1.5 p-1.5 bg-white border border-slate-200/80 rounded-2xl w-fit max-w-full overflow-x-auto" aria-label="Menu admin">
            {TABS.map((t) => (
              <Link
                key={t.key}
                href={t.key === "overview" ? "/admin" : `/admin?tab=${t.key}`}
                aria-current={tab === t.key ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-xl transition-colors",
                  tab === t.key ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          {tab === "overview" && <Overview />}
          {tab === "alumni" && <AlumniAdmin />}
          {tab === "repository" && <RepositoryAdmin />}
        </div>
      </main>
      <Footer />
    </div>
  );
}

async function Overview() {
  const o = await getAdminOverview();
  const cards = [
    { label: "Total Alumni", value: o.totalAlumni, icon: Users },
    { label: "Program Studi", value: o.prodi, icon: GraduationCap },
    { label: "Dataset Repository", value: o.datasets, icon: Database },
    { label: "Profil Terisi", value: o.profilTerisi, icon: UserCheck, hint: `${o.totalAlumni ? Math.round((o.profilTerisi / o.totalAlumni) * 100) : 0}% dari total alumni` },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl bg-gradient-to-br from-blue-950 to-blue-800 p-5 text-white shadow-md">
          <c.icon className="w-6 h-6 text-sky-300" />
          <p className="mt-4 text-3xl font-extrabold font-heading tabular-nums">{c.value.toLocaleString("id-ID")}</p>
          <p className="text-sm text-blue-100 font-medium">{c.label}</p>
          {c.hint && <p className="text-xs text-blue-200/80 mt-1">{c.hint}</p>}
        </div>
      ))}
    </div>
  );
}
