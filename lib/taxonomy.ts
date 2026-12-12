// Taksonomi baku untuk analitik Alumni Insight.
// Ubah daftar di sini saja; form profil, validasi API, dan grafik semuanya membaca file ini.

export const DOMAIN_PEKERJAAN = [
  'Teknologi & IT',
  'Perbankan & Keuangan',
  'Kesehatan',
  'Pertanian & Agribisnis',
  'E-Commerce & Ritel',
  'Pemerintahan & BUMN',
  'Pendidikan & Riset',
  'Konsultan',
  'Manufaktur',
  'Lainnya',
] as const

export const PROFESI = [
  'Data Scientist',
  'Data Analyst',
  'AI Engineer',
  'Business Intelligence Analyst',
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'System Analyst',
  'IT Project Manager',
  'Product Manager',
  'Lainnya',
] as const

export const BELUM_DIISI = 'Belum diisi'

export type DomainPekerjaan = (typeof DOMAIN_PEKERJAAN)[number]
export type Profesi = (typeof PROFESI)[number]

export const isDomain = (v: string): v is DomainPekerjaan => (DOMAIN_PEKERJAAN as readonly string[]).includes(v)
export const isProfesi = (v: string): v is Profesi => (PROFESI as readonly string[]).includes(v)

// Normalisasi nilai bebas (mis. data lama) ke taksonomi baku; null/kosong → null (belum diisi).
export function normalizeProfesi(v: string | null | undefined): Profesi | null {
  const s = v?.trim()
  if (!s) return null
  const hit = PROFESI.find((p) => p.toLowerCase() === s.toLowerCase())
  return hit ?? 'Lainnya'
}

export function normalizeDomain(v: string | null | undefined): DomainPekerjaan | null {
  const s = v?.trim()
  if (!s) return null
  const hit = DOMAIN_PEKERJAAN.find((d) => d.toLowerCase() === s.toLowerCase())
  return hit ?? 'Lainnya'
}

export const BIDANG_DATASET = ['AI', 'BI', 'Data Science'] as const
export type BidangDataset = (typeof BIDANG_DATASET)[number]
