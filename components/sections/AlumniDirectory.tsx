"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AlumniCard } from "@/components/ui/AlumniCard";
import type { AlumniCard as AlumniCardData } from "@/lib/alumni";

export function AlumniDirectory() {
  const [items, setItems] = useState<AlumniCardData[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/alumni?pageSize=8")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (cancelled) return;
        setItems(d.items);
        setTotal(d.total);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="direktori" className="py-24 sm:py-32 bg-slate-50 relative overflow-hidden">
      <div className="absolute -top-32 left-1/3 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge="Direktori Alumni"
          badgeIcon={<Users className="w-4 h-4" />}
          title="Jejaring Alumni"
          titleHighlight="Berdaya Saing Global"
          description="Temukan rekan alumni Fasilkom Mercu Buana berdasarkan program studi, angkatan, tahun lulus, dan bidang pekerjaan."
          align="center"
        />

        <div className="mt-12">
          {failed ? (
            <p className="text-center text-slate-500">Direktori belum dapat dimuat saat ini.</p>
          ) : items === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-slate-200/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((a) => (
                <AlumniCard key={a.nim} a={a} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/direktori"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md hover:bg-blue-700 transition-colors"
          >
            Lihat Semua{total ? ` ${total.toLocaleString("id-ID")}` : ""} Alumni <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
