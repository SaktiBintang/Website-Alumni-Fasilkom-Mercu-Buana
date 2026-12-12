import type { CountItem, InsightData } from "@/lib/insight";

const PRODI_COLORS = ["bg-blue-600", "bg-sky-400", "bg-indigo-500", "bg-emerald-500"];
const prodiColor = (i: number) => PRODI_COLORS[i % PRODI_COLORS.length];

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function BarList({ items, belum, total }: { items: CountItem[]; belum: number; total: number }) {
  const max = Math.max(1, ...items.map((i) => i.value), belum);
  const row = (label: string, value: number, color: string, muted = false) => (
    <li key={label} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
      <span className={`truncate ${muted ? "text-slate-400 italic" : "text-slate-700"}`} title={label}>{label}</span>
      <div className="h-3 rounded-full bg-slate-100 overflow-hidden" role="img" aria-label={`${label}: ${value}`}>
        <div className={`h-full rounded-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="tabular-nums text-slate-500 w-20 text-right">
        {value.toLocaleString("id-ID")} <span className="text-slate-300">({total ? Math.round((value / total) * 100) : 0}%)</span>
      </span>
    </li>
  );
  return (
    <ul className="space-y-2.5">
      {items.map((i) => row(i.label, i.value, "bg-blue-600"))}
      {row("Belum diisi", belum, "bg-slate-300", true)}
    </ul>
  );
}

function Completion({ terisi, belum }: { terisi: number; belum: number }) {
  const total = terisi + belum;
  const pct = total ? Math.round((terisi / total) * 100) : 0;
  return (
    <p className="text-xs text-slate-500 mb-4">
      Data terisi: <strong className="text-slate-700">{terisi.toLocaleString("id-ID")}</strong> dari {total.toLocaleString("id-ID")} alumni ({pct}%).
      Grafik makin akurat seiring alumni melengkapi profilnya.
    </p>
  );
}

function ProdiTahunChart({ data }: { data: InsightData["prodiTahun"] }) {
  const totals = data.years.map((y) => data.prodi.reduce((s, p) => s + (data.matrix[p]?.[y] ?? 0), 0));
  const max = Math.max(1, ...totals);
  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-4 text-xs text-slate-600">
        {data.prodi.map((p, i) => (
          <span key={p} className="inline-flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm ${prodiColor(i)}`} /> {p}
          </span>
        ))}
      </div>
      <div className="flex items-end gap-2 sm:gap-4 h-56 border-b border-slate-200 overflow-x-auto pb-px">
        {data.years.map((y, idx) => (
          <div key={y} className="flex-1 min-w-[2.5rem] h-full flex flex-col justify-end items-center gap-1">
            <span className="text-xs tabular-nums text-slate-500">{totals[idx]}</span>
            <div className="w-full max-w-[3.5rem] flex flex-col-reverse rounded-t-md overflow-hidden" style={{ height: `${(totals[idx] / max) * 85}%` }}>
              {data.prodi.map((p, i) => {
                const v = data.matrix[p]?.[y] ?? 0;
                return v ? (
                  <div key={p} className={prodiColor(i)} style={{ height: `${(v / totals[idx]) * 100}%` }} title={`${p} ${y}: ${v}`} />
                ) : null;
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 sm:gap-4 mt-2">
        {data.years.map((y) => (
          <span key={y} className="flex-1 min-w-[2.5rem] text-center text-xs text-slate-500">{y}</span>
        ))}
      </div>
    </div>
  );
}

export function InsightCharts({ data, only }: { data: InsightData; only?: "prodi" }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <Panel title="Sebaran Alumni per Program Studi & Tahun Lulus" subtitle={`${data.totalAlumni.toLocaleString("id-ID")} alumni terdata`}>
          <ProdiTahunChart data={data.prodiTahun} />
        </Panel>
      </div>
      {only !== "prodi" && (
        <>
          <Panel title="Sebaran Domain Pekerjaan">
            <Completion terisi={data.domain.terisi} belum={data.domain.belum} />
            <BarList items={data.domain.items} belum={data.domain.belum} total={data.totalAlumni} />
          </Panel>
          <Panel title="Sebaran Profesi">
            <Completion terisi={data.profesi.terisi} belum={data.profesi.belum} />
            <BarList items={data.profesi.items} belum={data.profesi.belum} total={data.totalAlumni} />
          </Panel>
        </>
      )}
    </div>
  );
}
