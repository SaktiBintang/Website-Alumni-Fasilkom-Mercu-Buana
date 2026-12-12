import { prisma } from '@/lib/prisma'
import { BELUM_DIISI, DOMAIN_PEKERJAAN, PROFESI, normalizeDomain, normalizeProfesi } from '@/lib/taxonomy'

export type CountItem = { label: string; value: number }
export type InsightData = {
  totalAlumni: number
  prodiTahun: { years: number[]; prodi: string[]; matrix: Record<string, Record<number, number>> }
  domain: { items: CountItem[]; terisi: number; belum: number }
  profesi: { items: CountItem[]; terisi: number; belum: number }
}

function tally<T extends string>(order: readonly T[], values: (T | null)[]) {
  const map = new Map<string, number>(order.map((o) => [o, 0]))
  let belum = 0
  for (const v of values) {
    if (v === null) belum++
    else map.set(v, (map.get(v) ?? 0) + 1)
  }
  const items = Array.from(map.entries())
    .map(([label, value]) => ({ label, value }))
    .filter((i) => i.value > 0)
    .sort((a, b) => b.value - a.value)
  return { items, terisi: values.length - belum, belum }
}

export async function getInsight(): Promise<InsightData> {
  const [totalAlumni, edu, profiles] = await Promise.all([
    prisma.alumniProfile.count(),
    prisma.alumniEducation.groupBy({ by: ['prodi', 'tahunLulus'], _count: { _all: true } }),
    prisma.alumniProfile.findMany({ select: { domainPekerjaan: true, profesi: true } }),
  ])

  const years = Array.from(new Set(edu.map((e) => e.tahunLulus))).sort((a, b) => a - b)
  const prodi = Array.from(new Set(edu.map((e) => e.prodi))).sort()
  const matrix: Record<string, Record<number, number>> = {}
  for (const e of edu) (matrix[e.prodi] ??= {})[e.tahunLulus] = e._count._all

  return {
    totalAlumni,
    prodiTahun: { years, prodi, matrix },
    domain: tally(DOMAIN_PEKERJAAN, profiles.map((p) => normalizeDomain(p.domainPekerjaan))),
    profesi: tally(PROFESI, profiles.map((p) => normalizeProfesi(p.profesi))),
  }
}

export { BELUM_DIISI }
