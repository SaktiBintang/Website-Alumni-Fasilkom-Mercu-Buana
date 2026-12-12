import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { InsightCharts } from "@/components/sections/InsightCharts";
import { getInsight } from "@/lib/insight";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Alumni Insight | Fasilkom Mercu Buana" };

export default async function InsightPage() {
  const data = await getInsight();
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Alumni Insight</h1>
            <p className="text-slate-500 mt-1">Gambaran sebaran alumni Fasilkom Universitas Mercu Buana berdasarkan data terkini.</p>
          </div>
          <InsightCharts data={data} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
