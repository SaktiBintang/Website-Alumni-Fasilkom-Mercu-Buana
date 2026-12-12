import React from "react";
import { Mail, MapPin, Phone, Globe, Building2, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { contactInfo as c } from "@/lib/contact";

const link = "text-blue-600 hover:underline break-all";

export function Contact() {
  return (
    <section id="kontak" className="py-24 sm:py-32 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Hubungi Kami"
          badgeIcon={<Mail className="w-4 h-4" />}
          title="Kontak"
          titleHighlight="Fakultas & Alumni"
          description="Informasi resmi Fakultas Ilmu Komputer dan Ikatan Keluarga Alumni Universitas Mercu Buana."
          align="center"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Building2 className="w-5 h-5 text-blue-600" />{c.fakultas.nama}</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3"><MapPin className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" />{c.fakultas.alamat}</li>
              <li className="flex gap-3"><Phone className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" /><a className={link} href={c.fakultas.teleponHref}>{c.fakultas.telepon}</a></li>
              <li className="flex gap-3"><Globe className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" /><a className={link} href={c.fakultas.web} target="_blank" rel="noopener noreferrer">{c.fakultas.web.replace("https://", "")}</a></li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Users className="w-5 h-5 text-blue-600" />{c.ika.nama}</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3"><MapPin className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" />{c.ika.alamat}</li>
              <li className="flex gap-3"><Mail className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" /><a className={link} href={`mailto:${c.ika.email}`}>{c.ika.email}</a></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
