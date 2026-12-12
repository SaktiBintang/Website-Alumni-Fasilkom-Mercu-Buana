import Link from "next/link";
import { Briefcase, Building2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import type { AlumniCard as Data } from "@/lib/alumni";

export function AlumniCard({ a }: { a: Data }) {
  return (
    <Link
      href={`/direktori/${a.nim}`}
      className="group block bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="flex items-center gap-4">
        <Avatar name={a.namaLengkap} url={a.fotoUrl} className="w-14 h-14 text-lg shrink-0" />
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900 truncate group-hover:text-blue-700 transition-colors">
            {a.namaLengkap}
          </h3>
          {a.educations.map((e) => (
            <p key={e.jenjang} className="text-xs text-slate-500 truncate">
              {e.jenjang} {e.prodi}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {a.educations.map((e) => (
          <span key={e.jenjang} className="text-[11px] font-medium px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
            {e.jenjang} · Angkatan {e.angkatan} · Lulus {e.tahunLulus}
          </span>
        ))}
      </div>

      {(a.profesi || a.institusi) && (
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-sm text-slate-600">
          {a.profesi && (
            <p className="flex items-center gap-2 truncate">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{a.jabatan ? `${a.profesi} · ${a.jabatan}` : a.profesi}</span>
            </p>
          )}
          {a.institusi && (
            <p className="flex items-center gap-2 truncate">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{a.institusi}</span>
            </p>
          )}
        </div>
      )}
    </Link>
  );
}
