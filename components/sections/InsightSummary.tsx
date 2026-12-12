"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InsightCharts } from "@/components/sections/InsightCharts";
import type { InsightData } from "@/lib/insight";

export function InsightSummary() {
  const [data, setData] = useState<InsightData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/insight")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="insight" className="py-24 sm:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Alumni Insight"
          badgeIcon={<BarChart3 className="w-4 h-4" />}
          title="Sebaran Alumni"
          titleHighlight="Berbasis Data Nyata"
          description="Ringkasan sebaran lulusan per program studi dan tahun lulus, langsung dari database alumni."
          align="center"
        />
        <div className="mt-12">
          {failed ? (
            <p className="text-center text-slate-500">Data insight belum dapat dimuat saat ini.</p>
          ) : !data ? (
            <div className="h-80 rounded-2xl bg-slate-200/60 animate-pulse" />
          ) : (
            <InsightCharts data={data} only="prodi" />
          )}
        </div>
        <div className="mt-10 text-center">
          <Link href="/insight" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md hover:bg-blue-700 transition-colors">
            Lihat Insight Lengkap <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
