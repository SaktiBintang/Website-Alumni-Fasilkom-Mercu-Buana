"use client";

import React from "react";
import { Navbar, OPEN_JOIN_MODAL_EVENT } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Stats } from "@/components/sections/Stats";
import { About } from "@/components/sections/About";
import { AlumniDirectory } from "@/components/sections/AlumniDirectory";
import { NewsEvents } from "@/components/sections/NewsEvents";
import { Gallery } from "@/components/sections/Gallery";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";
import { InsightSummary } from "@/components/sections/InsightSummary";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  // Modal Gabung dimiliki Navbar (satu instance untuk semua halaman)
  const handleOpenJoinModal = () => window.dispatchEvent(new Event(OPEN_JOIN_MODAL_EVENT));

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Dynamic Navbar */}
      <Navbar />

      {/* Main Single Page Sections */}
      <main className="flex-grow">
        <Hero onOpenJoinModal={handleOpenJoinModal} />
        <Stats />
        <About />
        <AlumniDirectory />
        <InsightSummary />
        <NewsEvents />
        <Gallery />
        <FAQ />
        <Contact />
        <CTA onOpenJoinModal={handleOpenJoinModal} />
      </main>

      {/* Footer */}
      <Footer />
`n    </div>
  );
}
