"use client";

import { useEffect, useState } from "react";
import type { HomeStat } from "@/lib/stats";

// Satu request bersama untuk Hero dan Stats supaya angkanya selalu identik.
let pending: Promise<HomeStat[]> | null = null;
function loadStats() {
  pending ??= fetch("/api/stats")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => d.stats as HomeStat[])
    .catch((e) => {
      pending = null; // izinkan retry pada render berikutnya
      throw e;
    });
  return pending;
}

export function useHomeStats() {
  const [stats, setStats] = useState<HomeStat[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadStats()
      .then((s) => !cancelled && setStats(s))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);
  return { stats, failed };
}
